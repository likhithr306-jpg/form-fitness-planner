import os
import sqlite3
import json
import time
import uuid
from pathlib import Path
from typing import List, Dict, Any, Optional

DB_FILE = os.getenv(
    "SKYGUARD_DB_PATH",
    str(Path(__file__).resolve().parent.parent / "skyguard.db"),
)


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_FILE, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    conn = _connect()
    cursor = conn.cursor()
    
    # Telemetry table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS telemetry (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            station_id TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            temperature REAL,
            humidity REAL,
            trust INTEGER,
            anomaly_type TEXT
        )
    """)
    
    # Incidents table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS incidents (
            id TEXT PRIMARY KEY,
            station_id TEXT,
            anomaly_type TEXT,
            severity TEXT,
            trust INTEGER,
            status TEXT,
            detection_time TEXT,
            resolution_time TEXT,
            resolution_details TEXT,
            evidence_snapshot TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE COLLATE NOCASE,
            password_salt TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            created_at REAL NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS fitness_profiles (
            user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            profile_json TEXT NOT NULL,
            updated_at REAL NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS auth_sessions (
            token_hash TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at REAL NOT NULL,
            created_at REAL NOT NULL
        )
    """)
    
    conn.commit()
    conn.close()

def save_incident(incident: Dict[str, Any]):
    conn = _connect()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO incidents 
        (id, station_id, anomaly_type, severity, trust, status, detection_time, resolution_time, resolution_details, evidence_snapshot)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        incident["id"],
        incident["stationId"],
        incident["anomalyType"],
        incident["severity"],
        incident["dataTrust"],
        incident["status"],
        incident["detectionTime"],
        incident.get("resolutionTime"),
        incident.get("resolutionDetails"),
        json.dumps(incident.get("evidenceSnapshot", {}))
    ))
    conn.commit()
    conn.close()

def get_all_incidents() -> List[Dict[str, Any]]:
    conn = _connect()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM incidents ORDER BY detection_time DESC")
    rows = cursor.fetchall()
    conn.close()
    
    incidents = []
    for r in rows:
        item = dict(r)
        item["evidenceSnapshot"] = json.loads(item["evidence_snapshot"]) if item["evidence_snapshot"] else {}
        incidents.append(item)
    return incidents


def create_user(name: str, email: str, password_salt: str, password_hash: str) -> Optional[Dict[str, str]]:
    user_id = uuid.uuid4().hex
    conn = _connect()
    try:
        conn.execute(
            """
            INSERT INTO users (id, name, email, password_salt, password_hash, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (user_id, name, email, password_salt, password_hash, time.time()),
        )
        conn.commit()
        return {"id": user_id, "name": name, "email": email}
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()


def get_user_auth_by_email(email: str) -> Optional[Dict[str, str]]:
    conn = _connect()
    try:
        row = conn.execute(
            "SELECT id, name, email, password_salt, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def get_account_for_session(token_hash: str) -> Optional[Dict[str, Any]]:
    conn = _connect()
    try:
        row = conn.execute(
            """
            SELECT users.id, users.name, users.email
            FROM auth_sessions
            JOIN users ON users.id = auth_sessions.user_id
            WHERE auth_sessions.token_hash = ? AND auth_sessions.expires_at > ?
            """,
            (token_hash, time.time()),
        ).fetchone()
        if not row:
            return None

        profile_row = conn.execute(
            "SELECT profile_json FROM fitness_profiles WHERE user_id = ?",
            (row["id"],),
        ).fetchone()
        return {
            "user": {"id": row["id"], "name": row["name"], "email": row["email"]},
            "profile": json.loads(profile_row["profile_json"]) if profile_row else None,
        }
    finally:
        conn.close()


def create_session(user_id: str, token_hash: str, expires_at: float) -> None:
    conn = _connect()
    try:
        conn.execute(
            """
            INSERT INTO auth_sessions (token_hash, user_id, expires_at, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (token_hash, user_id, expires_at, time.time()),
        )
        conn.commit()
    finally:
        conn.close()


def delete_session(token_hash: str) -> None:
    conn = _connect()
    try:
        conn.execute("DELETE FROM auth_sessions WHERE token_hash = ?", (token_hash,))
        conn.commit()
    finally:
        conn.close()


def save_fitness_profile(user_id: str, profile: Dict[str, Any]) -> None:
    conn = _connect()
    try:
        conn.execute(
            """
            INSERT INTO fitness_profiles (user_id, profile_json, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                profile_json = excluded.profile_json,
                updated_at = excluded.updated_at
            """,
            (user_id, json.dumps(profile), time.time()),
        )
        conn.commit()
    finally:
        conn.close()