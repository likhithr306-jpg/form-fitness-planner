# form. — Fitness planner

A personalized fitness planner with account sign-up/sign-in, saved profile setup, level-based workouts, a weekly schedule, dietary-style meal ideas, hydration check-ins, progress summaries, and optional supplement guidance.

## Run locally

Start the API in one terminal:

```powershell
python -m pip install -r backend\requirements.txt
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Start the frontend in a second terminal:

```powershell
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). Account and fitness-profile data are stored by the FastAPI service in `skyguard.db`. Workout, meal, and hydration check-ins are currently held in browser memory and reset on reload.

The planner uses general wellness guidance, not medical or individualized dietetic advice. Meal examples are not allergen-verified; check ingredients and labels. Consult a qualified professional before changing training or nutrition, especially when managing an injury or health condition.

## Deployment

The root `render.yaml` configures the frontend and API services. The frontend uses `VITE_API_BASE_URL`, and `CORS_ORIGINS` controls which frontend origins can use account endpoints. SQLite data on Render's free service is not durable across redeploys or instance replacement; use a persistent database or disk before relying on hosted accounts for long-term storage.
