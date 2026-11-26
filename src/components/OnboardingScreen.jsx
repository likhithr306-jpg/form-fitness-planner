import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Leaf,
  ShieldCheck,
  Sparkles,
  Target,
  Utensils,
} from "lucide-react";
import { authRequest } from "../auth";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const goals = [
  { title: "Build strength", detail: "Get stronger at a steady pace", icon: Dumbbell },
  { title: "Improve fitness", detail: "Feel fitter in everyday life", icon: Sparkles },
  { title: "Weight management", detail: "Build sustainable habits", icon: Target },
  { title: "Build consistency", detail: "Make movement a routine", icon: ShieldCheck },
];
const experienceLevels = [
  { name: "Beginner", detail: "New to training or getting back into it" },
  { name: "Intermediate", detail: "Comfortable with the basics" },
  { name: "Advanced", detail: "Training consistently for a few years" },
  { name: "Expert", detail: "Experienced and ready for structured programming" },
];
const gymEquipment = ["Dumbbells", "Barbell", "Machines", "Resistance bands", "Kettlebell"];
const homeEquipment = ["Dumbbells", "Resistance bands", "Kettlebell", "Bodyweight"];
const preferences = ["No preference", "Vegetarian", "Vegan", "Pescatarian", "Halal"];

function getInitialProfile(profile) {
  return profile || {
    goal: "Build strength",
    experience: "Beginner",
    training_days: ["Mon", "Wed", "Fri"],
    location: "Gym",
    session_minutes: 45,
    equipment: ["Dumbbells", "Machines"],
    dietary_preference: "No preference",
    food_avoidances: "",
    limitations: "",
  };
}

export default function OnboardingScreen({ user, initialProfile, onComplete, onCancel }) {
  const [profile, setProfile] = useState(() => getInitialProfile(initialProfile));
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));

  const toggleDay = (day) => {
    setError("");
    const selected = profile.training_days.includes(day);
    if (selected && profile.training_days.length <= 2) {
      setError("Choose at least two training days so your week has room to recover.");
      return;
    }
    if (!selected && profile.training_days.length >= 6) {
      setError("Keep at least one full rest day in your week.");
      return;
    }
    update("training_days", selected
      ? profile.training_days.filter((item) => item !== day)
      : [...profile.training_days, day]);
  };

  const setLocation = (location) => {
    update("location", location);
    update("equipment", location === "Gym" ? ["Dumbbells", "Machines"] : ["Bodyweight"]);
  };

  const toggleEquipment = (item) => {
    const selected = profile.equipment.includes(item);
    update("equipment", selected
      ? profile.equipment.filter((equipment) => equipment !== item)
      : [...profile.equipment, item]);
  };

  const saveProfile = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await authRequest("/auth/profile", { method: "PUT", body: profile });
      onComplete(result);
    } catch (requestError) {
      setError(requestError.message || "We couldn’t save your plan. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const stepTitles = ["Your goal", "Your routine", "Food & wellbeing"];

  return (
    <main className="setup-screen">
      <header className="setup-topbar">
        <a className="auth-brand setup-brand" href="/" aria-label="form. home">
          <span className="brand-mark"><Dumbbell size={19} /></span><span>form<span className="brand-period">.</span></span>
        </a>
        <div className="setup-user"><span>{user?.name?.slice(0, 1).toUpperCase() || "Y"}</span><strong>{user?.name}</strong></div>
      </header>

      <div className="setup-layout">
        <aside className="setup-intro">
          <p className="auth-kicker"><Sparkles size={14} /> A PLAN THAT FITS YOUR LIFE</p>
          <h1>{initialProfile ? "Make your plan feel more like you." : "A few details. A plan that feels like yours."}</h1>
          <p>Tell us what fits you. We’ll use your goals, schedule, equipment, and food preferences to set up your plan. Health notes stay visible as reminders, not medical screening.</p>
          <div className="setup-benefit"><span><Dumbbell size={16} /></span><div><strong>Training that fits your week</strong><small>Choose the days, place, and equipment you have.</small></div></div>
          <div className="setup-benefit"><span><Utensils size={16} /></span><div><strong>Food ideas that fit your table</strong><small>Choose an eating style and note foods to avoid.</small></div></div>
          <div className="setup-benefit"><span><ShieldCheck size={16} /></span><div><strong>Your body, your boundaries</strong><small>Share movement limitations only if you want to.</small></div></div>
          <div className="setup-disclaimer"><ShieldCheck size={14} /> The planner offers general wellness guidance, not medical or dietetic care.</div>
        </aside>

        <section className="setup-card" aria-label="Personal plan setup">
          <div className="setup-progress">
            {stepTitles.map((title, index) => (
              <div className={`setup-step ${step === index ? "active" : ""} ${step > index ? "done" : ""}`} key={title}>
                <span>{step > index ? <Check size={13} /> : index + 1}</span><small>{title}</small>
              </div>
            ))}
          </div>

          {step === 0 && (
            <div className="setup-step-content">
              <p className="setup-overline">FIRST THINGS FIRST</p>
              <h2>What would you like to work on?</h2>
              <p className="setup-help">There’s no wrong answer. You can change this anytime.</p>
              <div className="goal-options">
                {goals.map(({ title, detail, icon: Icon }) => (
                  <button type="button" className={`goal-option ${profile.goal === title ? "selected" : ""}`} key={title} onClick={() => update("goal", title)}>
                    <span className="goal-option-icon"><Icon size={17} /></span>
                    <span><strong>{title}</strong><small>{detail}</small></span>
                    <i>{profile.goal === title && <Check size={13} />}</i>
                  </button>
                ))}
              </div>
              <div className="form-divider" />
              <label className="setup-label">Where are you with training right now?</label>
              <div className="experience-grid">
                {experienceLevels.map(({ name, detail }) => (
                  <button type="button" key={name} onClick={() => update("experience", name)} className={`experience-option ${profile.experience === name ? "selected" : ""}`}>
                    <span className="experience-radio" /><strong>{name}</strong><small>{detail}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="setup-step-content">
              <p className="setup-overline">MAKE IT WORK FOR YOU</p>
              <h2>What does your week look like?</h2>
              <p className="setup-help">Choose 2–6 training days. We’ll leave room for recovery.</p>
              <div className="day-choice-grid">
                {days.map((day) => (
                  <button type="button" className={profile.training_days.includes(day) ? "selected" : ""} key={day} onClick={() => toggleDay(day)}>
                    <span>{day}</span>{profile.training_days.includes(day) && <Check size={12} />}
                  </button>
                ))}
              </div>
              <div className="setup-field-row">
                <fieldset className="setup-fieldset">
                  <legend>Where will you train?</legend>
                  <div className="segmented-options">
                    {["Gym", "Home"].map((item) => <button type="button" className={profile.location === item ? "selected" : ""} key={item} onClick={() => setLocation(item)}>{item}</button>)}
                  </div>
                </fieldset>
                <label className="setup-fieldset">
                  <span>Time you have</span>
                  <select value={profile.session_minutes} onChange={(event) => update("session_minutes", Number(event.target.value))}>
                    {[30, 45, 60, 75].map((minutes) => <option value={minutes} key={minutes}>{minutes} minutes</option>)}
                  </select>
                </label>
              </div>
              <fieldset className="equipment-fieldset">
                <legend>What equipment can you use?</legend>
                <p>{profile.location === "Gym" ? "Select what you like to train with." : "Select what you have at home. Bodyweight is always an option."}</p>
                <div className="equipment-options">
                  {(profile.location === "Gym" ? gymEquipment : homeEquipment).map((item) => (
                    <button type="button" className={profile.equipment.includes(item) ? "selected" : ""} key={item} onClick={() => toggleEquipment(item)}>
                      {profile.equipment.includes(item) && <Check size={12} />}{item}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {step === 2 && (
            <div className="setup-step-content">
              <p className="setup-overline">FUEL & FEEL GOOD</p>
              <h2>Let’s make food feel familiar.</h2>
              <p className="setup-help">These preferences shape meal ideas, not rules about what you can eat.</p>
              <fieldset className="preference-fieldset">
                <legend><Leaf size={15} /> How do you prefer to eat?</legend>
                <div className="preference-options">
                  {preferences.map((item) => (
                    <button type="button" className={profile.dietary_preference === item ? "selected" : ""} key={item} onClick={() => update("dietary_preference", item)}>
                      {profile.dietary_preference === item && <Check size={13} />}{item}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="setup-textarea-label">
                Foods or ingredients to avoid <span>OPTIONAL</span>
                <textarea maxLength={300} onChange={(event) => update("food_avoidances", event.target.value)} placeholder="Allergies, dislikes, or ingredients that don't work for you" value={profile.food_avoidances} />
              </label>
              <label className="setup-textarea-label">
                Injuries or movements to adapt <span>OPTIONAL</span>
                <textarea maxLength={300} onChange={(event) => update("limitations", event.target.value)} placeholder="Anything you’d like your plan to be mindful of" value={profile.limitations} />
              </label>
              <div className="setup-safety-note"><ShieldCheck size={16} /><span>If you have an injury or health condition, check with a qualified professional before starting a new exercise plan.</span></div>
            </div>
          )}

          {error && <p className="setup-error" role="alert">{error}</p>}
          <div className="setup-actions">
            {step > 0
              ? <button type="button" className="setup-back" onClick={() => { setError(""); setStep((current) => current - 1); }}><ArrowLeft size={15} /> Back</button>
              : onCancel
                ? <button type="button" className="setup-back" onClick={onCancel}><ArrowLeft size={15} /> Cancel</button>
                : <span className="setup-account-note"><ShieldCheck size={14} /> Account created securely</span>}
            {step < 2
              ? <button type="button" className="setup-continue" onClick={() => { setError(""); setStep((current) => current + 1); }}>Continue <ArrowRight size={15} /></button>
              : <button type="button" className="setup-continue" disabled={busy} onClick={saveProfile}>{busy ? "Saving your plan…" : initialProfile ? "Save my changes" : "Build my plan"} {!busy && <ArrowRight size={15} />}</button>}
          </div>
        </section>
      </div>
    </main>
  );
}
