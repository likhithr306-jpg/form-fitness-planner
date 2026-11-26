import re
from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

class SensorReading(BaseModel):
    temperature: float
    humidity: float
    wind: float = 12.0
    rainfall: float = 0.0

class StationProfile(BaseModel):
    stationId: str
    parameter: str = "temperature"
    sampleCount: int
    rollingMean: float
    minimum: float
    maximum: float
    standardDeviation: float
    normalVariation: float
    expectedRange: List[float]

class AnomalyScores(BaseModel):
    spike: int
    drift: int
    frozen: int
    noise: int

class AnomalyResult(BaseModel):
    anomalyDetected: bool
    primaryType: str
    classification: str
    severity: str
    confidence: int
    scores: AnomalyScores
    severityScore: int
    description: str

class TrustBreakdown(BaseModel):
    baseline: int
    regional: int
    reference: int
    freshness: int
    communication: int

class RootCauseProbability(BaseModel):
    name: str
    value: int

class RootCauseAnalysis(BaseModel):
    rootCause: str
    recommendation: str
    prediction: str
    probabilities: List[RootCauseProbability]

class AnalysisResponse(BaseModel):
    stationId: str
    name: str
    type: str
    severity: str
    sensorHealth: int
    communication: str
    freshness: int
    risk: str
    riskScore: int
    alert: bool
    alertTitle: str
    alertDescription: str
    sensorData: SensorReading
    history: List[float]
    nearbyTemperature: float
    referenceTemperature: float
    trust: int
    trustBreakdown: TrustBreakdown
    confidence: int
    classification: str
    rootCause: str
    recommendation: str
    prediction: str
    message: str
    rootProbabilities: List[RootCauseProbability]
    stationProfile: Optional[StationProfile] = None

class IncidentRecord(BaseModel):
    id: str
    stationId: str
    anomalyType: str
    severity: str
    dataTrust: int
    status: str
    detectionTime: str
    resolutionTime: Optional[str] = None
    resolutionDetails: Optional[str] = None
    evidenceSnapshot: Dict[str, Any]


class SignUpRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Enter your name.")
        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise ValueError("Enter a valid email address.")
        return value


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise ValueError("Enter a valid email address.")
        return value


class FitnessProfileRequest(BaseModel):
    goal: Literal["Build strength", "Improve fitness", "Weight management", "Build consistency"]
    experience: Literal["Beginner", "Intermediate", "Advanced", "Expert"]
    training_days: List[Literal["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]] = Field(min_length=2, max_length=6)
    location: Literal["Gym", "Home"]
    session_minutes: Literal[30, 45, 60, 75]
    equipment: List[Literal["Dumbbells", "Barbell", "Machines", "Resistance bands", "Kettlebell", "Bodyweight"]] = Field(max_length=6)
    dietary_preference: Literal["No preference", "Vegetarian", "Vegan", "Pescatarian", "Halal"]
    food_avoidances: str = Field(default="", max_length=300)
    limitations: str = Field(default="", max_length=300)

    @field_validator("training_days")
    @classmethod
    def unique_training_days(cls, value: List[str]) -> List[str]:
        if len(set(value)) != len(value):
            raise ValueError("Choose each training day only once.")
        return value

    @field_validator("food_avoidances", "limitations")
    @classmethod
    def trim_optional_notes(cls, value: str) -> str:
        return value.strip()