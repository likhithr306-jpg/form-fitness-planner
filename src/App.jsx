import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clock3,
  Dumbbell,
  Flame,
  Heart,
  LayoutDashboard,
  Leaf,
  LogOut,
  Plus,
  Salad,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Utensils,
  Waves,
  Zap,
} from "lucide-react";
import { authRequest } from "./auth";
import AuthScreen from "./components/AuthScreen";
import OnboardingScreen from "./components/OnboardingScreen";
import "./App.css";

const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
const weekDays = getCurrentWeekDays();
const todayIndex = (new Date().getDay() + 6) % 7;
const todayLabel = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const todayEyebrow = todayLabel.toUpperCase();

const trainingPlans = {
  Beginner: [
    { title: "Full body strength", focus: "Full body", duration: "40 min", exercises: [["Goblet squat", "3 × 10", "Legs"], ["Dumbbell bench press", "3 × 10", "Chest"], ["Lat pulldown", "3 × 12", "Back"], ["Dumbbell Romanian deadlift", "3 × 10", "Hamstrings"], ["Plank", "3 × 30 sec", "Core"]] },
    { title: "Active recovery", focus: "Mobility", duration: "25 min", exercises: [["Easy walk", "15 min", "Cardio"], ["World's greatest stretch", "2 × 6 / side", "Mobility"], ["Cat-cow", "2 × 10", "Mobility"]] },
    { title: "Full body strength", focus: "Full body", duration: "40 min", exercises: [["Leg press", "3 × 10", "Legs"], ["Seated cable row", "3 × 12", "Back"], ["Dumbbell shoulder press", "3 × 10", "Shoulders"], ["Glute bridge", "3 × 12", "Glutes"], ["Dead bug", "3 × 8 / side", "Core"]] },
    { title: "Rest & reset", focus: "Recovery", duration: "15 min", exercises: [["Gentle stretching", "10 min", "Mobility"], ["Breathing practice", "5 min", "Recovery"]] },
    { title: "Full body strength", focus: "Full body", duration: "40 min", exercises: [["Step-ups", "3 × 8 / side", "Legs"], ["Incline dumbbell press", "3 × 10", "Chest"], ["Assisted pull-up", "3 × 8", "Back"], ["Dumbbell hip hinge", "3 × 10", "Glutes"], ["Bird dog", "3 × 8 / side", "Core"]] },
    { title: "Easy cardio", focus: "Cardio", duration: "30 min", exercises: [["Brisk walk or cycling", "25 min", "Cardio"], ["Full body stretch", "5 min", "Mobility"]] },
    { title: "Rest day", focus: "Recovery", duration: "—", exercises: [["Take a proper rest", "You're building strength while you recover", "Recovery"]] },
  ],
  Intermediate: [
    { title: "Lower body strength", focus: "Lower body", duration: "50 min", exercises: [["Barbell back squat", "4 × 8", "Quads"], ["Romanian deadlift", "3 × 10", "Hamstrings"], ["Walking lunge", "3 × 10 / side", "Glutes"], ["Leg curl", "3 × 12", "Hamstrings"], ["Calf raise", "3 × 15", "Calves"]] },
    { title: "Upper body push", focus: "Push", duration: "45 min", exercises: [["Barbell bench press", "4 × 8", "Chest"], ["Overhead press", "3 × 8", "Shoulders"], ["Incline dumbbell press", "3 × 10", "Chest"], ["Cable lateral raise", "3 × 12", "Shoulders"], ["Triceps rope pushdown", "3 × 12", "Arms"]] },
    { title: "Active recovery", focus: "Mobility", duration: "30 min", exercises: [["Zone 2 cycling", "20 min", "Cardio"], ["Hip & shoulder mobility", "10 min", "Mobility"]] },
    { title: "Upper body pull", focus: "Pull", duration: "45 min", exercises: [["Lat pulldown", "4 × 8", "Back"], ["Seated cable row", "3 × 10", "Back"], ["Face pull", "3 × 15", "Shoulders"], ["Dumbbell curl", "3 × 10", "Arms"], ["Back extension", "3 × 12", "Back"]] },
    { title: "Lower body strength", focus: "Lower body", duration: "50 min", exercises: [["Trap bar deadlift", "4 × 6", "Full body"], ["Bulgarian split squat", "3 × 8 / side", "Legs"], ["Hip thrust", "3 × 10", "Glutes"], ["Leg extension", "3 × 12", "Quads"], ["Plank", "3 × 45 sec", "Core"]] },
    { title: "Full body conditioning", focus: "Conditioning", duration: "35 min", exercises: [["Kettlebell swing", "3 × 12", "Full body"], ["Bike intervals", "6 × 1 min", "Cardio"], ["Farmer carry", "3 × 30 m", "Core"]] },
    { title: "Rest day", focus: "Recovery", duration: "—", exercises: [["Take a proper rest", "You're building strength while you recover", "Recovery"]] },
  ],
  Advanced: [
    { title: "Lower body · strength", focus: "Lower body", duration: "60 min", exercises: [["Barbell back squat", "5 × 5", "Quads"], ["Pause Romanian deadlift", "4 × 8", "Hamstrings"], ["Walking lunge", "4 × 10 / side", "Glutes"], ["Nordic curl", "3 × 6", "Hamstrings"], ["Standing calf raise", "4 × 12", "Calves"]] },
    { title: "Upper body · push", focus: "Push", duration: "55 min", exercises: [["Barbell bench press", "5 × 5", "Chest"], ["Seated overhead press", "4 × 8", "Shoulders"], ["Weighted dip", "3 × 8", "Chest"], ["Cable fly", "3 × 12", "Chest"], ["Lateral raise", "4 × 15", "Shoulders"]] },
    { title: "Zone 2 + mobility", focus: "Recovery", duration: "35 min", exercises: [["Zone 2 cardio", "25 min", "Cardio"], ["Thoracic & hip mobility", "10 min", "Mobility"]] },
    { title: "Upper body · pull", focus: "Pull", duration: "55 min", exercises: [["Weighted pull-up", "4 × 6", "Back"], ["Barbell row", "4 × 8", "Back"], ["Chest-supported row", "3 × 10", "Back"], ["Face pull", "3 × 15", "Shoulders"], ["EZ-bar curl", "3 × 10", "Arms"]] },
    { title: "Lower body · volume", focus: "Lower body", duration: "60 min", exercises: [["Front squat", "4 × 8", "Quads"], ["Barbell hip thrust", "4 × 10", "Glutes"], ["Single-leg RDL", "3 × 10 / side", "Hamstrings"], ["Leg extension", "3 × 15", "Quads"], ["Hanging knee raise", "3 × 12", "Core"]] },
    { title: "Full body conditioning", focus: "Conditioning", duration: "40 min", exercises: [["Power clean", "5 × 3", "Full body"], ["Sled push", "5 × 20 m", "Conditioning"], ["Assault bike", "8 × 30 sec", "Cardio"]] },
    { title: "Rest day", focus: "Recovery", duration: "—", exercises: [["Take a proper rest", "You're building strength while you recover", "Recovery"]] },
  ],
  Expert: [
    { title: "Lower · maximal strength", focus: "Lower body", duration: "70 min", exercises: [["Competition back squat", "5 × 3", "Quads"], ["Deficit deadlift", "4 × 5", "Posterior chain"], ["Pause front squat", "3 × 5", "Quads"], ["Nordic curl", "4 × 6", "Hamstrings"], ["Weighted carry", "4 × 30 m", "Core"]] },
    { title: "Upper · maximal strength", focus: "Push", duration: "65 min", exercises: [["Competition bench press", "5 × 3", "Chest"], ["Weighted chin-up", "4 × 5", "Back"], ["Push press", "4 × 5", "Shoulders"], ["Close-grip bench", "3 × 6", "Triceps"], ["Rear delt fly", "4 × 15", "Shoulders"]] },
    { title: "Recovery & aerobic base", focus: "Recovery", duration: "40 min", exercises: [["Zone 2 cardio", "30 min", "Cardio"], ["Individual mobility work", "10 min", "Mobility"]] },
    { title: "Pull · hypertrophy", focus: "Pull", duration: "65 min", exercises: [["Weighted pull-up", "5 × 5", "Back"], ["Pendlay row", "4 × 6", "Back"], ["Single-arm cable row", "3 × 10", "Back"], ["Reverse pec deck", "4 × 15", "Shoulders"], ["Incline dumbbell curl", "4 × 10", "Arms"]] },
    { title: "Lower · hypertrophy", focus: "Lower body", duration: "65 min", exercises: [["Paused front squat", "4 × 6", "Quads"], ["Barbell hip thrust", "4 × 8", "Glutes"], ["Good morning", "3 × 8", "Hamstrings"], ["Leg press", "3 × 12", "Legs"], ["Ab wheel rollout", "4 × 10", "Core"]] },
    { title: "Athletic conditioning", focus: "Conditioning", duration: "45 min", exercises: [["Power clean", "6 × 2", "Full body"], ["Sled push", "6 × 20 m", "Conditioning"], ["Rowing intervals", "6 × 45 sec", "Cardio"]] },
    { title: "Full rest", focus: "Recovery", duration: "—", exercises: [["Take a proper rest", "Adapt your next training block to how you feel", "Recovery"]] },
  ],
};

const defaultMeals = [
  { time: "8:00 AM", name: "Breakfast", description: "Greek yogurt, berries & oats", calories: 420, protein: 28, carbs: 50, fats: 12, icon: "sun" },
  { time: "12:30 PM", name: "Lunch", description: "Chicken, brown rice & greens", calories: 580, protein: 42, carbs: 62, fats: 18, icon: "lunch" },
  { time: "4:00 PM", name: "Pre-workout", description: "Banana & a handful of almonds", calories: 210, protein: 6, carbs: 28, fats: 10, icon: "snack" },
  { time: "7:30 PM", name: "Dinner", description: "Salmon, roasted potato & broccoli", calories: 640, protein: 38, carbs: 48, fats: 24, icon: "dinner" },
];

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Workouts", icon: Dumbbell },
  { label: "Nutrition", icon: Salad },
  { label: "Supplements", icon: Leaf },
  { label: "Progress", icon: TrendingUp },
];

function getCurrentWeekDays() {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return {
      short: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: date.getDate(),
    };
  });
}

function createPersonalizedPlan(profile, level) {
  const templates = trainingPlans[level];
  const sessions = templates.filter((item) => item.focus !== "Recovery");
  let sessionIndex = 0;
  return weekDays.map(({ short }) => {
    if (!profile.training_days.includes(short)) {
      return {
        title: "Rest & reset",
        focus: "Recovery",
        duration: "—",
        exercises: [["Rest day", "Take time to recover", "Recovery"]],
      };
    }

    const template = sessions[sessionIndex % sessions.length];
    sessionIndex += 1;
    return {
      ...template,
      duration: `${profile.session_minutes} min`,
      exercises: template.exercises.map(([name, reps, muscle]) => [
        adaptExerciseForHome(name, profile),
        reps,
        muscle,
      ]),
    };
  });
}

function adaptExerciseForHome(name, profile) {
  if (profile.location !== "Home") return name;
  const equipment = new Set(profile.equipment);
  const hasDumbbells = equipment.has("Dumbbells");
  const hasBands = equipment.has("Resistance bands");
  const lowerName = name.toLowerCase();

  if (/squat|leg press|leg extension|lunge|step-up/.test(lowerName)) {
    return hasDumbbells ? "Dumbbell squat or split squat" : "Bodyweight squat or split squat";
  }
  if (/bench|chest press|weighted dip/.test(lowerName)) {
    return hasDumbbells ? "Dumbbell floor press" : "Incline push-up";
  }
  if (/row|pulldown|pull-up|chin-up/.test(lowerName)) {
    return hasDumbbells ? "One-arm dumbbell row" : hasBands ? "Resistance-band row" : "Prone Y-T-W raise";
  }
  if (/deadlift|romanian|hinge|good morning/.test(lowerName)) {
    return hasDumbbells ? "Dumbbell hip hinge" : "Glute bridge";
  }
  if (/leg curl|nordic/.test(lowerName)) return "Hamstring walkout";
  if (/cable|face pull|pec deck|lateral raise/.test(lowerName)) {
    return hasBands ? "Resistance-band shoulder exercise" : hasDumbbells ? "Dumbbell shoulder exercise" : "Shoulder mobility";
  }
  if (/sled|bike|rowing interval|power clean|kettlebell swing/.test(lowerName)) {
    return "Low-impact conditioning intervals";
  }
  return name;
}

function createMeals(preference, foodAvoidances = "") {
  let mealPlan = defaultMeals;
  if (preference === "Vegan") {
    mealPlan = [
      { ...defaultMeals[0], description: "Soy yogurt, berries & oats", calories: 390, protein: 20, carbs: 55, fats: 11 },
      { ...defaultMeals[1], description: "Chickpeas, quinoa & greens", calories: 560, protein: 22, carbs: 78, fats: 15 },
      { ...defaultMeals[2], description: "Banana & peanut butter", calories: 250, protein: 8, carbs: 35, fats: 11 },
      { ...defaultMeals[3], description: "Tofu, roasted potato & broccoli", calories: 590, protein: 28, carbs: 55, fats: 24 },
    ];
  } else if (preference === "Vegetarian") {
    mealPlan = [
      defaultMeals[0],
      { ...defaultMeals[1], description: "Lentils, brown rice & greens", calories: 550, protein: 24, carbs: 82, fats: 10 },
      { ...defaultMeals[2], description: "Banana & a handful of almonds" },
      { ...defaultMeals[3], description: "Paneer, roasted potato & broccoli", calories: 650, protein: 32, carbs: 55, fats: 28 },
    ];
  } else if (preference === "Pescatarian") {
    mealPlan = [
      defaultMeals[0],
      { ...defaultMeals[1], description: "Egg, brown rice & greens", calories: 540, protein: 24, carbs: 58, fats: 20 },
      defaultMeals[2],
      { ...defaultMeals[3], description: "Salmon, roasted potato & broccoli" },
    ];
  } else if (preference === "Halal") {
    mealPlan = [
      defaultMeals[0],
      { ...defaultMeals[1], description: "Chickpeas, brown rice & greens", calories: 550, protein: 21, carbs: 80, fats: 13 },
      defaultMeals[2],
      { ...defaultMeals[3], description: "Lentils, roasted potato & broccoli", calories: 570, protein: 23, carbs: 86, fats: 12 },
    ];
  }

  const avoidances = foodAvoidances.toLowerCase();
  if (/peanut/.test(avoidances) && mealPlan[2].description.toLowerCase().includes("peanut")) {
    mealPlan = [...mealPlan];
    mealPlan[2] = { ...mealPlan[2], description: "Banana & pumpkin seeds", calories: 230, protein: 7, carbs: 34, fats: 9 };
  }
  if (/tree nuts?|almond|cashew|walnut|hazelnut|pistachio/.test(avoidances) && mealPlan[2].description.toLowerCase().includes("almond")) {
    mealPlan = [...mealPlan];
    mealPlan[2] = { ...mealPlan[2], description: "Banana & pumpkin seeds", calories: 230, protein: 7, carbs: 34, fats: 9 };
  }
  if (/soy/.test(avoidances)) {
    mealPlan = [...mealPlan];
    if (/soy/.test(mealPlan[0].description.toLowerCase())) {
      mealPlan[0] = { ...mealPlan[0], description: "Chia pudding, berries & fruit", calories: 360, protein: 12, carbs: 52, fats: 12 };
    }
    if (/tofu/.test(mealPlan[3].description.toLowerCase())) {
      mealPlan[3] = { ...mealPlan[3], description: "Lentils, roasted potato & broccoli", calories: 570, protein: 23, carbs: 86, fats: 12 };
    }
  }
  if (/egg/.test(avoidances) && /egg/.test(mealPlan[1].description.toLowerCase())) {
    mealPlan = [...mealPlan];
    mealPlan[1] = { ...mealPlan[1], description: "Chickpeas, brown rice & greens", calories: 550, protein: 21, carbs: 80, fats: 13 };
  }
  if (/milk|dairy|lactose/.test(avoidances)) {
    mealPlan = [...mealPlan];
    if (/yogurt|greek yogurt/.test(mealPlan[0].description.toLowerCase())) {
      mealPlan[0] = { ...mealPlan[0], description: "Dairy-free yogurt, berries & oats", calories: 390, protein: 15, carbs: 55, fats: 11 };
    }
    if (/paneer/.test(mealPlan[3].description.toLowerCase())) {
      mealPlan[3] = { ...mealPlan[3], description: "Lentils, roasted potato & broccoli", calories: 570, protein: 23, carbs: 86, fats: 12 };
    }
  }
  if (/fish|salmon/.test(avoidances) && mealPlan[3].description.toLowerCase().includes("salmon")) {
    mealPlan = [...mealPlan];
    mealPlan[3] = { ...mealPlan[3], description: "Lentils, roasted potato & broccoli", calories: 570, protein: 23, carbs: 86, fats: 12 };
  }
  return mealPlan;
}

function App() {
  const [authState, setAuthState] = useState({ loading: true, user: null, profile: null });
  const [connectionError, setConnectionError] = useState("");
  const [retryAuth, setRetryAuth] = useState(0);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [appError, setAppError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const level = authState.profile?.experience || "Beginner";
  const goal = authState.profile?.goal || "Build strength";
  const [selectedDay, setSelectedDay] = useState(todayIndex);
  const [completed, setCompleted] = useState({});
  const [checkedMeals, setCheckedMeals] = useState({});
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [showLevelMenu, setShowLevelMenu] = useState(false);
  const [showGoalMenu, setShowGoalMenu] = useState(false);

  useEffect(() => {
    let active = true;
    authRequest("/auth/me")
      .then((account) => {
        if (active) {
          setAuthState({ ...account, loading: false });
          setConnectionError("");
        }
      })
      .catch((error) => {
        if (!active) return;
        setAuthState({ loading: false, user: null, profile: null });
        if (error.status !== 401) {
          setConnectionError("We couldn’t reach the account service. Make sure the fitness API is running, then retry.");
        }
      });
    return () => { active = false; };
  }, [retryAuth]);

  const profile = authState.profile;
  const plan = useMemo(
    () => profile ? createPersonalizedPlan(profile, level) : trainingPlans[level],
    [profile, level],
  );
  const mealItems = useMemo(
    () => createMeals(profile?.dietary_preference, profile?.food_avoidances),
    [profile?.dietary_preference, profile?.food_avoidances],
  );
  const workout = plan[selectedDay];
  const workoutKey = `${level}-${selectedDay}`;
  const isWorkoutComplete = Boolean(completed[workoutKey]);
  const exercisesDone = isWorkoutComplete ? workout.exercises.length : 0;
  const weeklyTarget = plan.filter((item) => item.focus !== "Recovery").length;
  const weekCompletion = useMemo(
    () => Object.keys(completed).filter((key) => {
      if (!key.startsWith(`${level}-`) || !completed[key]) return false;
      const dayIndex = Number(key.slice(level.length + 1));
      return plan[dayIndex]?.focus !== "Recovery";
    }).length,
    [completed, level, plan],
  );

  const handleAuthenticated = (account) => {
    setAuthState({ ...account, loading: false });
    setConnectionError("");
    setActivePage("Dashboard");
  };

  const handleProfileComplete = (account) => {
    setAuthState({ ...account, loading: false });
    setShowProfileSetup(false);
    setAppError("");
  };

  const updateProfile = async (changes) => {
    try {
      const account = await authRequest("/auth/profile", {
        method: "PUT",
        body: { ...profile, ...changes },
      });
      setAuthState({ ...account, loading: false });
      setAppError("");
    } catch (error) {
      setAppError(error.message || "We couldn’t update your plan. Please try again.");
    }
  };

  const signOut = async () => {
    try {
      await authRequest("/auth/logout", { method: "POST" });
      setAuthState({ loading: false, user: null, profile: null });
      setCompleted({});
      setCheckedMeals({});
      setWaterGlasses(0);
      setConnectionError("");
    } catch (error) {
      setAppError(error.message || "We couldn’t sign you out. Please try again.");
    }
  };

  const toggleWorkout = () => {
    setCompleted((previous) => ({ ...previous, [workoutKey]: !previous[workoutKey] }));
  };

  const pageTitle = {
    Dashboard: "Your space to get stronger",
    Workouts: "Training that meets you where you are",
    Nutrition: "Fuel your progress",
    Supplements: "The support, not the shortcut",
    Progress: "Small wins add up",
  }[activePage];

  if (authState.loading) {
    return <main className="auth-loading"><span className="brand-mark"><Activity size={21} /></span><p>Getting your space ready…</p></main>;
  }
  if (!authState.user) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        connectionError={connectionError}
        onRetry={() => { setConnectionError(""); setAuthState((current) => ({ ...current, loading: true })); setRetryAuth((value) => value + 1); }}
      />
    );
  }
  if (!profile || showProfileSetup) {
    return (
      <OnboardingScreen
        user={authState.user}
        initialProfile={profile}
        onComplete={handleProfileComplete}
        onCancel={profile ? () => setShowProfileSetup(false) : undefined}
      />
    );
  }

  const firstName = authState.user.name.trim().split(/\s+/)[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setActivePage("Dashboard"); }}>
          <span className="brand-mark"><Activity size={21} strokeWidth={2.6} /></span>
          <span>form<span className="brand-period">.</span></span>
        </a>

        <div className="sidebar-section-label">MENU</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              aria-label={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              key={label}
              onClick={() => setActivePage(label)}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {label === "Workouts" && <span className="nav-count">{profile.training_days.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-section-label tools-label">YOUR PLAN</div>
        <div className="goal-picker">
          <button className="sidebar-goal" onClick={() => setShowGoalMenu((value) => !value)} aria-expanded={showGoalMenu}>
            <span className="goal-icon"><Target size={17} /></span>
            <span className="goal-copy"><small>Current goal</small><strong>{goal}</strong></span>
            <ChevronDown size={15} />
          </button>
          {showGoalMenu && (
            <div className="goal-menu">
              {["Build strength", "Improve fitness", "Weight management", "Build consistency"].map((item) => (
                <button key={item} className={goal === item ? "selected" : ""} onClick={() => { updateProfile({ goal: item }); setShowGoalMenu(false); }}>
                  {item}{goal === item && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="coach-card">
            <span className="coach-spark"><Sparkles size={16} /></span>
            <strong>A little help goes a long way.</strong>
            <p>Your plan adapts as you do. Keep showing up.</p>
            <button onClick={() => setActivePage("Progress")}>See your progress <ArrowUpRight size={14} /></button>
            <div className="coach-orb" />
          </div>
          <button className="nav-item settings-button" onClick={() => setShowProfileSetup(true)}>
            <Settings size={18} /><span>Plan settings</span>
          </button>
          <button className="nav-item signout-button" aria-label="Sign out" onClick={signOut}>
            <LogOut size={18} /><span>Sign out</span>
          </button>
          <div className="profile-button">
            <span className="avatar">{authState.user.name.slice(0, 1).toUpperCase()}</span>
            <span className="profile-copy"><strong>{authState.user.name}</strong><small>{authState.user.email}</small></span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>My workspace</span><ChevronRight size={14} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <span className="today-label"><span className="live-dot" /> {todayLabel}</span>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <span className="top-avatar">{authState.user.name.slice(0, 1).toUpperCase()}</span>
          </div>
        </header>

        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{activePage === "Dashboard" ? todayEyebrow : "YOUR PERSONAL PLAN"}</p>
              <h1>{activePage === "Dashboard" ? <>Good to see you, {firstName} <span className="wave">✳</span></> : pageTitle}</h1>
              <p className="heading-subtitle">{activePage === "Dashboard" ? "Your plan is built around your week, your goals, and your pace." : "Built around your goals, your experience, and a pace you can sustain."}</p>
            </div>
            <div className="level-control">
              <span className="level-label">YOUR LEVEL</span>
              <button className="level-select" onClick={() => setShowLevelMenu((value) => !value)} aria-expanded={showLevelMenu}>
                <span className="level-indicator" />{level}<ChevronDown size={15} />
              </button>
              {showLevelMenu && (
                <div className="level-menu">
                  {levels.map((item) => (
                    <button key={item} className={level === item ? "selected" : ""} onClick={() => { updateProfile({ experience: item }); setShowLevelMenu(false); }}>
                      <span>{item}</span>{level === item && <Check size={15} />}
                    </button>
                  ))}
                  <p>Choose the level that best matches your recent training experience.</p>
                </div>
              )}
            </div>
          </div>

          {appError && <p className="app-error-banner" role="alert">{appError}</p>}
          {profile.limitations && (activePage === "Dashboard" || activePage === "Workouts") && (
            <div className="profile-caution"><ShieldCheck size={16} /><span><strong>Your movement note:</strong> {profile.limitations} The planner can’t assess or adapt injuries; check with a qualified professional before exercising.</span></div>
          )}

          {(activePage === "Dashboard" || activePage === "Workouts") && (
            <WorkoutPage
              level={level}
              plan={plan}
              selectedDay={selectedDay}
              setSelectedDay={setSelectedDay}
              workout={workout}
              isWorkoutComplete={isWorkoutComplete}
              exercisesDone={exercisesDone}
              toggleWorkout={toggleWorkout}
              completed={completed}
              weekCompletion={weekCompletion}
              weeklyTarget={weeklyTarget}
              mealsLogged={Object.values(checkedMeals).filter(Boolean).length}
              waterGlasses={waterGlasses}
              showSummary={activePage === "Dashboard"}
            />
          )}
          {activePage === "Nutrition" && (
            <NutritionPage checkedMeals={checkedMeals} setCheckedMeals={setCheckedMeals} mealItems={mealItems} profile={profile} />
          )}
          {activePage === "Supplements" && <SupplementsPage />}
          {activePage === "Progress" && (
            <ProgressPage completed={completed} weekCompletion={weekCompletion} weeklyTarget={weeklyTarget} level={level} />
          )}

          {activePage === "Dashboard" && (
            <div className="bottom-grid">
              <NutritionSummary checkedMeals={checkedMeals} setCheckedMeals={setCheckedMeals} mealItems={mealItems} profile={profile} />
              <HydrationCard waterGlasses={waterGlasses} setWaterGlasses={setWaterGlasses} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function WorkoutPage({ level, plan, selectedDay, setSelectedDay, workout, isWorkoutComplete, exercisesDone, toggleWorkout, completed, weekCompletion, weeklyTarget, mealsLogged, waterGlasses, showSummary }) {
  return (
    <>
      {showSummary && (
        <section className="stats-grid" aria-label="Weekly training summary">
          <StatCard icon={Dumbbell} label="WORKOUTS THIS WEEK" value={`${weekCompletion}`} suffix={`/ ${weeklyTarget}`} trend="Sessions logged" tone="orange" />
          <StatCard icon={Target} label="PLANNED TRAINING" value={`${weeklyTarget}`} suffix="days" trend="Adjusted to your level" tone="coral" />
          <StatCard icon={Utensils} label="MEALS LOGGED TODAY" value={`${mealsLogged}`} suffix="/ 4" trend="A flexible daily guide" tone="blue" />
          <StatCard icon={Waves} label="WATER GLASSES" value={`${waterGlasses}`} suffix="/ 8" trend="Sip to thirst" tone="green" />
        </section>
      )}

      {showSummary && (
        <section className="hero-card">
          <div className="hero-text">
            <span className="hero-kicker"><span className="sparkle-small">✳</span> YOUR WEEKLY RHYTHM</span>
            <h2>Progress isn’t<br />always loud.</h2>
            <p>Showing up for yourself, one session at a time. That’s where the real change happens.</p>
            <button className="hero-button" onClick={() => setSelectedDay(todayIndex)}>See today’s workout <ArrowUpRight size={16} /></button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="sun-shape" />
            <div className="art-ring ring-one" /><div className="art-ring ring-two" />
            <div className="art-figure"><span className="figure-head" /><span className="figure-body" /><span className="figure-arm left" /><span className="figure-arm right" /><span className="figure-leg left" /><span className="figure-leg right" /></div>
            <span className="art-star star-one">✳</span><span className="art-star star-two">✦</span>
            <div className="art-caption">STRONGER, AT YOUR OWN PACE</div>
          </div>
          <div className="hero-pagination"><i className="current" /><i /><i /></div>
        </section>
      )}

      <section className="workout-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR TRAINING PLAN</p>
            <h2>{showSummary ? "This week, at a glance" : `${level} training plan`}</h2>
          </div>
          <button className="text-button" onClick={() => setSelectedDay((selectedDay + 1) % 7)}>View full plan <ArrowUpRight size={15} /></button>
        </div>
        <div className="week-strip">
          {weekDays.map((day, index) => {
            const isComplete = completed[`${level}-${index}`];
            return (
              <button key={day.short} className={`day-button ${selectedDay === index ? "selected" : ""} ${isComplete ? "completed" : ""}`} onClick={() => setSelectedDay(index)}>
                <span>{day.short}</span><strong>{day.date}</strong>
                {isComplete ? <CircleCheck size={14} /> : <i className={index === todayIndex ? "day-dot today" : "day-dot"} />}
              </button>
            );
          })}
        </div>
        <div className="workout-card">
          <div className="workout-card-top">
            <div className="workout-icon"><Dumbbell size={20} /></div>
            <div className="workout-title">
              <div className="workout-tags"><span className="tag-primary">{workout.focus}</span><span className="tag-muted">{level} plan</span></div>
              <h3>{workout.title}</h3>
              <p><Clock3 size={14} /> {workout.duration} <span className="tag-divider">·</span> {workout.exercises.length} exercises</p>
            </div>
            <button className={`complete-button ${isWorkoutComplete ? "done" : ""}`} onClick={toggleWorkout}>
              {isWorkoutComplete ? <><Check size={15} /> Completed</> : workout.focus === "Recovery" ? <><Check size={15} /> Log recovery</> : <><Plus size={15} /> Mark complete</>}
            </button>
          </div>
          <div className="exercise-list">
            {workout.exercises.map(([name, reps, muscle], index) => (
              <div className={`exercise-row ${isWorkoutComplete ? "exercise-done" : ""}`} key={`${name}-${index}`}>
                <span className="exercise-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="exercise-name">{name}</span>
                <span className="exercise-muscle">{muscle}</span>
                <span className="exercise-reps">{reps}</span>
                <span className={`exercise-check ${isWorkoutComplete ? "checked" : ""}`}>{isWorkoutComplete && <Check size={12} />}</span>
              </div>
            ))}
          </div>
          <div className="workout-card-footer">
                <span><ShieldCheck size={15} /> {workout.focus === "Recovery" ? "Recovery is part of progress. Choose gentle movement or rest." : "Start at a weight you can control with good form."}</span>
            <span>{exercisesDone}/{workout.exercises.length} exercises done</span>
          </div>
        </div>
        {showSummary && <WeeklyProgress plan={plan} completed={completed} level={level} weekCompletion={weekCompletion} />}
      </section>
    </>
  );
}

function StatCard({ icon: Icon, label, value, suffix, trend, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={17} /></div>
      <p className="stat-label">{label}</p>
      <div className="stat-value">{value}<span>{suffix}</span></div>
      <div className={`stat-trend ${tone}`}>{trend}</div>
    </article>
  );
}

function WeeklyProgress({ plan, completed, level, weekCompletion, weeklyTarget = plan.filter((item) => item.focus !== "Recovery").length }) {
  return (
    <div className="weekly-progress-card">
      <div className="weekly-progress-heading">
        <div><p className="eyebrow">CONSISTENCY LOOKS GOOD ON YOU</p><h3>Your weekly movement</h3></div>
        <div className="week-total"><strong>{weekCompletion}<span>/{weeklyTarget}</span></strong><small>sessions this week</small></div>
      </div>
      <div className="movement-chart">
        {weekDays.map((day, index) => (
          <div className="chart-day" key={day.short}>
            <div className="chart-track">
              <div className={`chart-bar ${completed[`${level}-${index}`] && plan[index].focus !== "Recovery" ? "bar-done" : ""}`} style={{ height: plan[index].focus === "Recovery" ? "14%" : "78%" }}>
                {completed[`${level}-${index}`] && plan[index].focus !== "Recovery" && <Check size={12} />}
              </div>
            </div>
            <span>{day.short}</span>
          </div>
        ))}
      </div>
      <div className="chart-footer"><span><i className="legend-dot" /> Scheduled</span><span><i className="legend-dot done-dot" /> Completed</span><span className="chart-note">{weeklyTarget} training days planned</span></div>
    </div>
  );
}

function NutritionSummary({ checkedMeals, setCheckedMeals, mealItems = defaultMeals, profile, expanded = false }) {
  const doneCount = Object.values(checkedMeals).filter(Boolean).length;
  const consumed = mealItems.reduce((totals, meal, index) => {
    if (!checkedMeals[index]) return totals;
    return {
      calories: totals.calories + meal.calories,
      protein: totals.protein + meal.protein,
      carbs: totals.carbs + meal.carbs,
      fats: totals.fats + meal.fats,
    };
  }, { calories: 0, protein: 0, carbs: 0, fats: 0 });
  return (
    <section className={`nutrition-card ${expanded ? "nutrition-expanded" : ""}`}>
      <div className="section-heading nutrition-heading">
        <div><p className="eyebrow">EAT WELL, FEEL WELL</p><h2>{expanded ? "Today’s meal plan" : "Today’s nutrition"}</h2></div>
        <span className="meal-count">{doneCount}/{mealItems.length} logged</span>
      </div>
      <div className="macro-summary">
        <div className="calorie-total"><span>EXAMPLE DAILY GUIDE</span><strong>1,850 <small>kcal</small></strong><div className="calorie-progress"><i style={{ width: `${Math.min(100, (consumed.calories / 1850) * 100)}%` }} /></div><small>{Math.max(0, 1850 - consumed.calories)} kcal remaining</small></div>
        <div className="macro-item"><div className="macro-label"><span>Protein</span><strong>{consumed.protein} <small>/ 130g</small></strong></div><div className="macro-track"><i className="protein-fill" style={{ width: `${Math.min(100, (consumed.protein / 130) * 100)}%` }} /></div></div>
        <div className="macro-item"><div className="macro-label"><span>Carbs</span><strong>{consumed.carbs} <small>/ 220g</small></strong></div><div className="macro-track"><i className="carbs-fill" style={{ width: `${Math.min(100, (consumed.carbs / 220) * 100)}%` }} /></div></div>
        <div className="macro-item"><div className="macro-label"><span>Fats</span><strong>{consumed.fats} <small>/ 65g</small></strong></div><div className="macro-track"><i className="fats-fill" style={{ width: `${Math.min(100, (consumed.fats / 65) * 100)}%` }} /></div></div>
      </div>
      <div className="meal-list">
        {mealItems.map((meal, index) => (
          <div className={`meal-row ${checkedMeals[index] ? "meal-logged" : ""}`} key={meal.name}>
            <div className={`meal-icon meal-icon-${meal.icon}`}><Utensils size={15} /></div>
            <div className="meal-copy"><small>{meal.time}</small><strong>{meal.name}</strong><span>{meal.description}</span></div>
            <div className="meal-macros"><strong>{meal.calories}</strong><small>kcal · {meal.protein}g protein</small></div>
            <button className={`meal-check ${checkedMeals[index] ? "checked" : ""}`} onClick={() => setCheckedMeals((previous) => ({ ...previous, [index]: !previous[index] }))} aria-label={`${checkedMeals[index] ? "Unlog" : "Log"} ${meal.name}`}>
              {checkedMeals[index] ? <Check size={14} /> : <Plus size={14} />}
            </button>
          </div>
        ))}
      </div>
      <div className="nutrition-note"><Sparkles size={14} /><span>{profile?.food_avoidances ? `Your food note: ${profile.food_avoidances}. These meal examples are not allergen-verified; check every ingredient label.` : "Focus on regular meals and a protein source at each one. The numbers are examples, not individualized nutrition advice."}</span></div>
    </section>
  );
}

function HydrationCard({ waterGlasses, setWaterGlasses }) {
  const waterPercent = Math.min(100, Math.round((waterGlasses / 8) * 100));
  return (
    <section className="hydration-card">
      <div className="section-heading">
        <div><p className="eyebrow">A GENTLE REMINDER</p><h2>Stay hydrated</h2></div>
        <span className="hydration-icon"><Waves size={18} /></span>
      </div>
      <p className="hydration-copy">A little water break can make a big difference to how you feel.</p>
      <div className="water-visual">
        <div className="water-glass">
          <div className="water-fill" style={{ height: `${waterPercent}%` }} />
          <Waves size={28} className="water-wave" />
        </div>
        <div className="water-amount"><strong>{waterGlasses}<span> / 8</span></strong><small>glasses today</small><span className="water-percent">{waterPercent}% of your daily target</span></div>
      </div>
      <div className="water-controls">
        <button onClick={() => setWaterGlasses((value) => Math.max(0, value - 1))} aria-label="Remove one glass">−</button>
        <div className="water-dots">{Array.from({ length: 8 }, (_, index) => <i key={index} className={index < waterGlasses ? "filled" : ""} />)}</div>
        <button className="water-add" onClick={() => setWaterGlasses((value) => Math.min(8, value + 1))} aria-label="Add one glass"><Plus size={15} /></button>
      </div>
      <p className="hydration-footnote"><ShieldCheck size={13} /> Individual hydration needs vary. Sip to thirst.</p>
    </section>
  );
}

function NutritionPage({ checkedMeals, setCheckedMeals, mealItems, profile }) {
  return (
    <section className="nutrition-intro">
      <div className="nutrition-banner">
        <span className="banner-icon"><Salad size={23} /></span>
        <div><strong>Progress starts with how you fuel.</strong><p>Meal ideas are set to {profile.dietary_preference.toLowerCase()}. Adjust portions to your needs and appetite.</p></div>
        <div className="banner-balance"><span>✳</span><span>GOOD FOOD<br />GOOD MOOD</span></div>
      </div>
      <NutritionSummary checkedMeals={checkedMeals} setCheckedMeals={setCheckedMeals} mealItems={mealItems} profile={profile} expanded />
    </section>
  );
}

function SupplementsPage() {
  const supplementRows = [
    { number: "01", name: "Creatine monohydrate", purpose: "Strength & repeated high-intensity efforts", note: "Optional · well-studied", color: "supplement-purple" },
    { number: "02", name: "Protein powder", purpose: "A convenient way to help meet protein needs", note: "Optional · food comes first", color: "supplement-orange" },
    { number: "03", name: "Vitamin D", purpose: "May be useful if intake or sun exposure is low", note: "Ask a clinician about testing", color: "supplement-yellow" },
    { number: "04", name: "Caffeine", purpose: "Can improve alertness before a workout", note: "Optional · mind your sleep", color: "supplement-blue" },
  ];
  return (
    <div className="supplements-layout">
      <section className="supplement-main">
        <div className="supplement-banner"><span className="supplement-banner-icon"><Leaf size={22} /></span><div><strong>Food, sleep & consistency come first.</strong><p>Supplements are optional. No powder can replace a balanced diet and a good training plan.</p></div></div>
        <div className="section-heading supplement-heading"><div><p className="eyebrow">EVIDENCE-INFORMED, ALWAYS OPTIONAL</p><h2>Know what you’re taking</h2></div></div>
        <div className="supplement-list">
          {supplementRows.map((item) => (
            <article className="supplement-row" key={item.name}>
              <span className="supplement-number">{item.number}</span><span className={`supplement-icon ${item.color}`}><Zap size={18} /></span>
              <div className="supplement-copy"><strong>{item.name}</strong><p>{item.purpose}</p><small>{item.note}</small></div>
              <ChevronRight size={17} className="supplement-arrow" />
            </article>
          ))}
        </div>
      </section>
      <aside className="safety-card"><span className="safety-icon"><ShieldCheck size={20} /></span><p className="eyebrow">SAFETY FIRST</p><h3>Check before you supplement.</h3><p>Supplements can interact with medicines and aren't right for everyone. Talk with a doctor or registered dietitian, especially if you’re pregnant, managing a condition, or taking medication.</p><div className="safety-divider" /><span className="safety-foot"><Heart size={14} /> Your health is the real goal.</span></aside>
    </div>
  );
}

function ProgressPage({ completed, weekCompletion, weeklyTarget, level }) {
  const consistency = weeklyTarget ? Math.round((weekCompletion / weeklyTarget) * 100) : 0;
  const progressStats = [
    { label: "Sessions completed", value: weekCompletion, unit: "this week", icon: Dumbbell, tone: "orange" },
    { label: "Plan completed", value: `${consistency}%`, unit: "of this week's scheduled sessions", icon: Flame, tone: "coral" },
    { label: "Current training level", value: level, unit: "you can change this anytime", icon: Trophy, tone: "blue" },
  ];
  return (
    <div className="progress-page">
      <div className="progress-banner"><span className="progress-banner-icon"><Sparkles size={22} /></span><div><strong>You’re doing better than you think.</strong><p>Progress is more than a number. Notice your energy, confidence, and the habits you’re building.</p></div></div>
      <div className="progress-stats">{progressStats.map(({ label, value, unit, icon: Icon, tone }) => <article className="progress-stat" key={label}><span className={`stat-icon ${tone}`}><Icon size={17} /></span><small>{label}</small><strong>{value}</strong><span>{unit}</span></article>)}</div>
      <WeeklyProgress plan={trainingPlans[level]} completed={completed} level={level} weekCompletion={weekCompletion} weeklyTarget={weeklyTarget} />
      <div className="progress-tip"><span><Target size={17} /></span><div><strong>One useful focus for next week</strong><p>Pick a realistic time for your next workout and put it on your calendar. Small, repeatable plans beat perfect ones.</p></div></div>
    </div>
  );
}

export default App;
