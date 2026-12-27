import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, CalendarDays, Check, ChevronRight,
  Clock3, Dumbbell, Flame, Heart, Home, MoreHorizontal, Plus, Salad, Settings2,
  Sparkles, Target, TrendingDown, Trophy, UserRound, Utensils, Waves, X, Zap, Droplets
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import AuthScreen from './AuthScreen.jsx';

const PROFILE = { name: 'Senandika', age: 23, height: 164, weight: 71, target: 55, calories: 1850, protein: 135, carbs: 195, fat: 59 };
const DAYS = [
  { day: 'MON', title: 'Upper Body A', focus: 'Chest · Back · Shoulders', duration: '55 min', exercises: ['Bench Press', 'Lat Pulldown', 'Shoulder Press', 'Biceps Curl'] },
  { day: 'TUE', title: 'Lower Body A', focus: 'Quads · Hamstrings · Glutes', duration: '60 min', exercises: ['Squat', 'Romanian Deadlift', 'Leg Press', 'Calf Raise'] },
  { day: 'WED', title: 'Recovery', focus: 'Mobility · Light walk', duration: '20 min', exercises: ['Hip mobility', 'Shoulder mobility', 'Easy walk'] },
  { day: 'THU', title: 'Upper Body B', focus: 'Back · Chest · Arms', duration: '55 min', exercises: ['Incline Press', 'Seated Row', 'Lateral Raise', 'Triceps Pushdown'] },
  { day: 'FRI', title: 'Recovery', focus: 'Stretching · Rest', duration: '15 min', exercises: ['Full body stretch', 'Breathing'] },
  { day: 'SAT', title: 'Lower Body B', focus: 'Glutes · Hamstrings · Calves', duration: '60 min', exercises: ['Hip Thrust', 'Leg Curl', 'Bulgarian Split Squat', 'Calf Raise'] },
  { day: 'SUN', title: 'Rest day', focus: 'Recharge & recover', duration: '—', exercises: [] },
];
const NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrition', icon: Salad },
  { id: 'progress', label: 'Progress', icon: TrendingDown },
  { id: 'profile', label: 'Profile', icon: UserRound },
];
const initialMeals = [
  { id: 1, name: 'Nasi, ayam panggang & sayur', time: '08:15', kcal: 520, protein: 38, carbs: 58, fat: 14, icon: '🍗' },
  { id: 2, name: 'Greek yogurt & pisang', time: '11:30', kcal: 240, protein: 17, carbs: 32, fat: 5, icon: '🍌' },
];

function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : initialValue; }
    catch { return initialValue; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}

function Ring({ value, max, color = 'blue', size = 112, stroke = 9 }) {
  const pct = Math.min(Math.max(value / max, 0), 1);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeColor = color === 'orange' ? '#f49a38' : color === 'red' ? '#e65353' : '#397bcb';
  return <div className="ring" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size}>
      <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={strokeColor} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circumference} strokeDashoffset={circumference * (1 - pct)} transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
    </svg>
    <div className="ring-center"><strong>{Math.round(pct * 100)}%</strong><span>of goal</span></div>
  </div>;
}

function Header({ onBell, onProfile }) {
  const today = new Date();
  const date = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  return <header className="topbar">
    <a className="brand" href="#home" onClick={e => { e.preventDefault(); onProfile('home'); }} aria-label="diiiGYM home">
      <span className="brand-mark"><Dumbbell size={19} /></span><span>diii<span>GYM</span></span>
    </a>
    <div className="top-actions">
      <span className="date-chip"><CalendarDays size={14} /> {date}</span>
      <button className="icon-button notification-button" onClick={onBell} aria-label="Notifications"><Bell size={19}/><i /></button>
      <button className="avatar" onClick={() => onProfile('profile')} aria-label="Open profile">S</button>
    </div>
  </header>;
}

function HomePage({ setPage, meals, water, onAddWater, completed, onAddMeal, todayWorkout }) {
  const totals = meals.reduce((a, m) => ({ kcal: a.kcal + Number(m.kcal || 0), protein: a.protein + Number(m.protein || 0) }), { kcal: 0, protein: 0 });
  const remaining = Math.max(PROFILE.calories - totals.kcal, 0);
  const doneCount = Object.values(completed).filter(Boolean).length;
  return <div className="page-content">
    <section className="welcome-row">
      <div><p className="eyebrow">{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</p><h1>Good to see you, <span>{PROFILE.name}!</span></h1><p className="muted">Small steps make big changes. Let’s keep moving.</p></div>
      <div className="streak-pill"><Flame size={16} fill="#f49a38" color="#f49a38"/><strong>{doneCount} workouts done</strong></div>
    </section>
    <section className="hero-card">
      <div className="hero-copy"><span className="hero-tag"><Sparkles size={13}/> YOUR DAILY CHECK-IN</span><h2>Train with purpose.<br/>Live with balance.</h2><p>Consistency beats intensity. Show up for the goals you set.</p><button className="hero-button" onClick={() => setPage('workout')}>View workout plan <ArrowRight size={16}/></button></div>
      <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-dumbbell"><Dumbbell size={82} strokeWidth={1.6}/></div><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span><span className="hero-bubble">LET’S<br/>GO!</span></div>
    </section>
    <div className="section-heading"><div><p className="eyebrow">YOUR DAILY TARGETS</p><h2>Today at a glance</h2></div><button className="text-link" onClick={() => setPage('nutrition')}>See details <ChevronRight size={15}/></button></div>
    <section className="stats-grid">
      <article className="stat-card calorie-card"><div className="stat-top"><span className="stat-icon orange"><Flame size={17}/></span><span className="stat-label">Calories remaining</span><MoreHorizontal size={18} className="more-icon"/></div><div className="calorie-layout"><div><strong className="stat-number">{remaining.toLocaleString()}</strong><span className="stat-unit">kcal left today</span><div className="mini-progress"><i style={{width: Math.min(totals.kcal / PROFILE.calories * 100, 100) + '%'}}/></div><small>{totals.kcal.toLocaleString()} consumed · {PROFILE.calories.toLocaleString()} goal</small></div><Ring value={totals.kcal} max={PROFILE.calories} color="orange" size={88} stroke={8}/></div></article>
      <article className="stat-card"><div className="stat-top"><span className="stat-icon blue"><Target size={17}/></span><span className="stat-label">Protein</span></div><div className="macro-number">{totals.protein}<small> / {PROFILE.protein} g</small></div><div className="mini-progress protein-progress"><i style={{width: Math.min(totals.protein / PROFILE.protein * 100, 100) + '%'}}/></div><small className="muted">{Math.max(PROFILE.protein - totals.protein, 0)} g to goal</small></article>
      <article className="stat-card"><div className="stat-top"><span className="stat-icon red"><Droplets size={17}/></span><span className="stat-label">Water intake</span></div><div className="macro-number">{(water / 1000).toFixed(1)}<small> / 2.5 L</small></div><div className="mini-progress water-progress"><i style={{width: Math.min(water / 2500 * 100, 100) + '%'}}/></div><button className="text-link" onClick={onAddWater}>+ Add 250 ml</button></article>
    </section>
    <div className="dashboard-columns">
      <section className="panel workout-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR TRAINING PLAN</p><h2>Today’s workout</h2></div><span className="soft-badge">{todayWorkout.title.toUpperCase()}</span></div>
        <div className="rest-illustration"><div className="rest-icon">{todayWorkout.exercises.length ? <Dumbbell size={28}/> : <Waves size={28}/>}</div><div><strong>{todayWorkout.title}</strong><p>{todayWorkout.exercises.length ? todayWorkout.focus : 'Take a break and let your body recover.'}</p></div></div>
        <div className="workout-meta"><span><Clock3 size={14}/> {todayWorkout.duration}</span><span><Heart size={14}/> {todayWorkout.exercises.length ? 'Strength training' : 'Recovery'}</span></div>
        <button className="outline-button full-button" onClick={() => setPage('workout')}>Explore weekly plan <ArrowRight size={16}/></button>
      </section>
      <section className="panel meals-panel"><div className="panel-heading"><div><p className="eyebrow">FUEL YOUR BODY</p><h2>Food diary</h2></div><button className="round-plus" onClick={onAddMeal} aria-label="Add meal"><Plus size={18}/></button></div>
        <div className="meal-list">{meals.slice(-3).map(meal => <div className="meal-row" key={meal.id}><span className="meal-emoji">{meal.icon}</span><div className="meal-info"><strong>{meal.name}</strong><small>{meal.time} · {meal.protein} g protein</small></div><b>{meal.kcal} <small>kcal</small></b></div>)}</div>
        <button className="text-link meal-link" onClick={() => setPage('nutrition')}>Open food diary <ArrowRight size={15}/></button>
      </section>
    </div>
    <section className="panel week-panel"><div className="panel-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Your weekly rhythm</h2></div><button className="text-link" onClick={() => setPage('workout')}>Full schedule <ChevronRight size={15}/></button></div>
      <div className="week-days">{DAYS.map((day, i) => <div className={'week-day ' + (completed[day.day] ? 'day-done' : '') + (i === new Date().getDay() - 1 ? ' day-today' : '')} key={day.day}><span>{day.day}</span><div>{completed[day.day] ? <Check size={17}/> : day.exercises.length ? <Dumbbell size={17}/> : <Waves size={17}/>}</div><small>{day.title.replace(' Body', '')}</small></div>)}</div>
    </section>
  </div>;
}

function WorkoutPage({ completed, setCompleted, onStart }) {
  const [selected, setSelected] = useState(Math.max(0, (new Date().getDay() + 6) % 7));
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">MOVE WITH PURPOSE</p><h1>Your training <span>week.</span></h1><p className="muted">A balanced Upper / Lower split, built around recovery.</p></div>
    <section className="panel schedule-panel"><div className="panel-heading"><div><p className="eyebrow">4 DAYS / WEEK</p><h2>Weekly schedule</h2></div><span className="soft-badge blue-badge">UPPER / LOWER</span></div>
      <div className="schedule-list">{DAYS.map((day, i) => <button key={day.day} className={'schedule-row ' + (selected === i ? 'selected' : '')} onClick={() => setSelected(i)}><span className="schedule-day">{day.day}</span><span className={'schedule-icon ' + (!day.exercises.length ? 'recovery' : '')}>{day.exercises.length ? <Dumbbell size={19}/> : <Waves size={19}/>}</span><span className="schedule-main"><strong>{day.title}</strong><small>{day.focus}</small></span><span className="schedule-duration"><Clock3 size={13}/>{day.duration}</span>{completed[day.day] ? <Check size={17} color="#36a574"/> : <ChevronRight size={17} className="muted-icon"/>}</button>)}</div>
      <div className="selected-workout"><div><span className="eyebrow">SELECTED SESSION</span><h3>{DAYS[selected].title}</h3><p>{DAYS[selected].focus}</p></div><button className="primary-button" onClick={() => onStart(DAYS[selected])}>{completed[DAYS[selected].day] ? 'Review session' : 'Start workout'} <ArrowRight size={15}/></button></div>
    </section>
    <section className="panel tip-panel"><span className="tip-icon"><Zap size={20}/></span><div><strong>Progressive overload, not pressure.</strong><p>Focus on good form first. Add reps or a little weight when your current sets feel controlled.</p></div></section>
  </div>;
}

function NutritionPage({ meals, onAddMeal }) {
  const totals = meals.reduce((a, m) => ({ kcal: a.kcal + Number(m.kcal || 0), protein: a.protein + Number(m.protein || 0), carbs: a.carbs + Number(m.carbs || 0), fat: a.fat + Number(m.fat || 0) }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">EAT WELL, FEEL STRONG</p><h1>Nutrition <span>today.</span></h1><p className="muted">Fuel your training while staying on track with your goal.</p></div>
    <section className="nutrition-summary"><div><p className="eyebrow">CALORIE BUDGET</p><div className="nutrition-kcal">{totals.kcal.toLocaleString()} <small>/ {PROFILE.calories.toLocaleString()} kcal</small></div><div className="wide-progress"><i style={{width: Math.min(totals.kcal / PROFILE.calories * 100, 100) + '%'}}/></div><p className="summary-foot">{Math.max(PROFILE.calories - totals.kcal, 0).toLocaleString()} kcal remaining today</p></div><Ring value={totals.kcal} max={PROFILE.calories} size={106} color="orange"/></section>
    <section className="macro-grid"><div className="macro-tile"><span className="macro-dot protein-dot"/>Protein<strong>{totals.protein}g <small>/ {PROFILE.protein}g</small></strong></div><div className="macro-tile"><span className="macro-dot carbs-dot"/>Carbs<strong>{totals.carbs}g <small>/ {PROFILE.carbs}g</small></strong></div><div className="macro-tile"><span className="macro-dot fat-dot"/>Fat<strong>{totals.fat}g <small>/ {PROFILE.fat}g</small></strong></div></section>
    <section className="panel"><div className="panel-heading"><div><p className="eyebrow">MEALS & SNACKS</p><h2>Food diary</h2></div><button className="primary-button compact-button" onClick={onAddMeal}><Plus size={15}/> Add food</button></div>
      <div className="meal-list nutrition-meals">{meals.length ? meals.map(meal => <div className="meal-row" key={meal.id}><span className="meal-emoji">{meal.icon}</span><div className="meal-info"><strong>{meal.name}</strong><small>{meal.time} · {meal.protein} g protein</small></div><b>{meal.kcal} <small>kcal</small></b></div>) : <p className="muted">No meals yet. Add your first meal to start tracking.</p>}</div>
    </section>
    <section className="tip-panel nutrition-tip"><span className="tip-icon"><Sparkles size={20}/></span><div><strong>Protein is your priority.</strong><p>Spread protein across meals to support muscle recovery while losing fat.</p></div></section>
  </div>;
}

function ProgressPage({ weightLogs, onSaveWeight }) {
  const [weight, setWeight] = useState('');
  const latest = weightLogs.length ? Number(weightLogs[weightLogs.length - 1].weight) : PROFILE.weight;
  const first = weightLogs.length ? Number(weightLogs[0].weight) : PROFILE.weight;
  const points = weightLogs.slice(-7);
  const min = Math.min(55, ...points.map(p => Number(p.weight))) - 1;
  const max = Math.max(PROFILE.weight + 1, ...points.map(p => Number(p.weight))) + 1;
  const coords = points.map((p, i) => {
    const x = points.length < 2 ? 300 : i * (600 / (points.length - 1));
    const y = 160 - ((Number(p.weight) - min) / (max - min || 1)) * 130;
    return [x, y];
  });
  const path = coords.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const addWeight = () => { const n = Number(weight); if (n > 0 && n < 400) { onSaveWeight(n); setWeight(''); } };
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">EVERY STEP COUNTS</p><h1>Your progress <span>story.</span></h1><p className="muted">Track the trend, not the day-to-day fluctuations.</p></div>
    <section className="progress-hero"><div><p className="eyebrow">CURRENT WEIGHT</p><div className="weight-value">{latest.toFixed(1)} <small>kg</small></div><span className="weight-change"><ArrowDownRight size={15}/> {(first - latest).toFixed(1)} kg change</span></div><div className="target-weight"><span>TARGET</span><strong>{PROFILE.target} <small>kg</small></strong><div className="target-track"><i style={{width: Math.max(0, Math.min(100, (PROFILE.weight - latest) / (PROFILE.weight - PROFILE.target) * 100)) + '%'}}/></div><small>{Math.max(0, latest - PROFILE.target).toFixed(1)} kg to go</small></div></section>
    <section className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">WEIGHT TREND</p><h2>Recent check-ins</h2></div><span className="soft-badge">YOUR DATA</span></div><div className="chart-area"><div className="chart-labels"><span>{max.toFixed(0)} kg</span><span>{((max + min) / 2).toFixed(0)} kg</span><span>{min.toFixed(0)} kg</span></div><svg viewBox="0 0 600 190" preserveAspectRatio="none" className="weight-chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#397bcb" stopOpacity=".2"/><stop offset="100%" stopColor="#397bcb" stopOpacity="0"/></linearGradient></defs>{points.length > 1 && <><path d={path + ' L600 190 L0 190Z'} fill="url(#chartFill)"/><path d={path} fill="none" stroke="#397bcb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></>}{coords.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="5" fill="#fff" stroke="#397bcb" strokeWidth="3"/>)}</svg></div><div className="chart-dates">{points.map((p, i) => <span key={i}>{new Date(p.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span>)}</div></section>
    <section className="panel weight-entry"><div className="panel-heading"><div><p className="eyebrow">NEW CHECK-IN</p><h2>Log your weight</h2></div></div><div className="weight-entry-row"><input type="number" min="1" max="400" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 70.5"/><span>kg</span><button className="primary-button" onClick={addWeight} disabled={!weight || Number(weight) <= 0}>Save weight <Check size={15}/></button></div></section>
  </div>;
}

function ProfilePage({ user, onSignOut }) {
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">YOUR BASELINE</p><h1>Built around <span>you.</span></h1><p className="muted">Your starting point and current targets.</p></div>
    <section className="panel profile-card"><div className="profile-avatar">S</div><div><h2>{PROFILE.name}</h2><p className="muted">Train with purpose. Live with balance.</p></div><button className="outline-button" onClick={onSignOut}>Sign out</button></section>
    <section className="panel"><div className="panel-heading"><h2>Body metrics</h2><span className="soft-badge">CURRENT PROFILE</span></div><div className="profile-metrics"><div><span>Age</span><strong>{PROFILE.age} years</strong></div><div><span>Height</span><strong>{PROFILE.height} cm</strong></div><div><span>Current weight</span><strong>{PROFILE.weight} kg</strong></div><div><span>Target weight</span><strong>{PROFILE.target} kg</strong></div><div><span>Activity level</span><strong>Light</strong></div><div><span>Training frequency</span><strong>4 days / week</strong></div></div></section>
    <section className="panel"><div className="panel-heading"><h2>Daily targets</h2></div><div className="profile-metrics"><div><span>Calories</span><strong>{PROFILE.calories.toLocaleString()} kcal</strong></div><div><span>Protein</span><strong>{PROFILE.protein} g</strong></div><div><span>Carbs</span><strong>{PROFILE.carbs} g</strong></div><div><span>Fat</span><strong>{PROFILE.fat} g</strong></div></div></section>
    <p className="profile-note"><Activity size={15}/> Targets are starting estimates. Adjust them based on your weight trend, energy, and workout performance.</p>
  </div>;
}

function AddMealModal({ onClose, onSave }) {
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [icon, setIcon] = useState('🥗');
  const save = () => {
    if (!name.trim() || !kcal || Number(kcal) <= 0) return;
    onSave({ id: Date.now(), name: name.trim(), time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), kcal: Number(kcal), protein: Number(protein) || 0, carbs: Number(carbs) || 0, fat: Number(fat) || 0, icon });
    onClose();
  };
  return <div className="modal-backdrop" onClick={onClose}><div className="meal-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><div><p className="eyebrow">FOOD DIARY</p><h2>Add a meal</h2></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div>
    <label>Food / meal name<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Chicken rice bowl"/></label>
    <div className="modal-fields"><label>Calories (kcal)<input type="number" min="0" value={kcal} onChange={e => setKcal(e.target.value)} placeholder="450"/></label><label>Protein (g)<input type="number" min="0" value={protein} onChange={e => setProtein(e.target.value)} placeholder="30"/></label><label>Carbs (g)<input type="number" min="0" value={carbs} onChange={e => setCarbs(e.target.value)} placeholder="45"/></label><label>Fat (g)<input type="number" min="0" value={fat} onChange={e => setFat(e.target.value)} placeholder="12"/></label></div>
    <label>Choose an icon<div className="emoji-options">{['🥗','🍗','🍚','🥚','🥛','🍌','🥑','🥪'].map(e => <button type="button" key={e} className={icon === e ? 'emoji-selected' : ''} onClick={() => setIcon(e)}>{e}</button>)}</div></label>
    <button className="primary-button modal-save" onClick={save}>Save meal <Check size={16}/></button></div></div>;
}

function WorkoutModal({ session, onClose, onComplete }) {
  const [checked, setChecked] = useState({});
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setSeconds(s => s + 1), 1000); return () => window.clearInterval(id); }, []);
  const time = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  return <div className="modal-backdrop" onClick={onClose}><div className="meal-modal workout-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><div><p className="eyebrow">WORKOUT IN PROGRESS</p><h2>{session.title}</h2></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div><div className="session-timer"><Clock3 size={18}/>{time}</div><p className="muted">Tick each exercise when you finish it.</p><div className="session-exercises">{session.exercises.map((name, i) => <label key={name} className="session-exercise"><input type="checkbox" checked={!!checked[i]} onChange={e => setChecked(old => ({...old, [i]: e.target.checked}))}/><span><strong>{name}</strong><small>{i === 0 ? '3 sets · 8–10 reps' : '3 sets · 10–12 reps'}</small></span></label>)}</div><button className="primary-button modal-save" onClick={() => { onComplete(session, checked, seconds); onClose(); }}>Complete workout <Check size={16}/></button></div></div>;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState(false);
  const [remindersEnabled, setRemindersEnabled] = useState(() => localStorage.getItem('diiigym-reminders-enabled') === 'true');
  const [reminderMessage, setReminderMessage] = useState('');
  const [authSession, setAuthSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [meals, setMeals] = useState([]);
  const [water, setWater] = useState(0);
  const [completed, setCompleted] = useState({});
  const [weightLogs, setWeightLogs] = useState([]);
  const [showMeal, setShowMeal] = useState(false);
  const pageTitle = useMemo(() => NAV.find(n => n.id === page)?.label || 'Home', [page]);
  const dayIndex = (new Date().getDay() + 6) % 7;
  const todayWorkout = DAYS[dayIndex];
  const user = authSession?.user || null;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

  const enableReminders = async () => {
    if (!('Notification' in window)) {
      setReminderMessage('Browser ini belum mendukung notifikasi. Coba gunakan Chrome atau Safari versi terbaru.');
      return;
    }
    const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (permission === 'granted') {
      localStorage.setItem('diiigym-reminders-enabled', 'true');
      setRemindersEnabled(true);
      setReminderMessage('Pengingat 06.00 dan 16.00 WIB diaktifkan selama diiiGYM terbuka.');
    } else {
      setRemindersEnabled(false);
      localStorage.setItem('diiigym-reminders-enabled', 'false');
      setReminderMessage('Izin notifikasi belum diberikan. Kamu bisa mengaktifkannya melalui pengaturan browser.');
    }
  };

  useEffect(() => {
    if (!remindersEnabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    const checkReminder = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
      if (parts !== '06:00' && parts !== '16:00') return;
      const dateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
      const key = `diiigym-reminder-${dateKey}-${parts}`;
      if (localStorage.getItem(key)) return;
      const isWorkoutDay = todayWorkout.exercises.length > 0;
      const title = parts === '06:00' ? 'Good morning! ☀️' : (isWorkoutDay ? 'Gym time! 💪' : 'Recovery time 🌿');
      const body = parts === '06:00'
        ? (isWorkoutDay ? `Hari ini jadwal ${todayWorkout.title}. Siapkan dirimu dan tetap konsisten!` : 'Mulai hari dengan gerak ringan dan jangan lupa jaga hidrasi.')
        : (isWorkoutDay ? `Saatnya ${todayWorkout.title}. Yuk, luangkan waktu untuk latihan!` : 'Hari ini jadwal pemulihan. Coba stretching ringan dan istirahat cukup.');
      new Notification(title, { body, icon: '/favicon.ico', tag: key });
      localStorage.setItem(key, 'sent');
    };
    checkReminder();
    const timer = window.setInterval(checkReminder, 15000);
    return () => window.clearInterval(timer);
  }, [remindersEnabled, todayWorkout]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setDataError(error.message);
      setAuthSession(data?.session || null);
      setAuthReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setAuthSession(nextSession);
      setAuthReady(true);
      setDataError('');
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!user || !supabase) return;
    let active = true;
    const load = async () => {
      setLoadingData(true);
      setDataError('');
      const profileResult = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle();
      if (profileResult.error) {
        if (active) setDataError(profileResult.error.message);
      } else if (!profileResult.data) {
        const displayName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || PROFILE.name;
        const { error } = await supabase.from('profiles').insert({
          id: user.id, display_name: displayName, sex: 'male', age: 23,
          height_cm: 164, starting_weight_kg: 71, target_weight_kg: 55,
          activity_level: 'light', training_days_per_week: 4,
          daily_calorie_goal: PROFILE.calories, protein_goal_g: PROFILE.protein,
          carbs_goal_g: PROFILE.carbs, fat_goal_g: PROFILE.fat,
        });
        if (error && active) setDataError(error.message);
      }
      const [mealResult, waterResult, weightResult, workoutResult] = await Promise.all([
        supabase.from('meals').select('*').eq('user_id', user.id).eq('meal_date', today).order('eaten_at', { ascending: true }),
        supabase.from('water_logs').select('amount_ml').eq('user_id', user.id).eq('log_date', today),
        supabase.from('weight_logs').select('*').eq('user_id', user.id).order('log_date', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('workout_sessions').select('workout_day').eq('user_id', user.id).eq('workout_date', today).not('completed_at', 'is', null),
      ]);
      if (!active) return;
      const firstError = [mealResult, waterResult, weightResult, workoutResult].find(result => result.error)?.error;
      if (firstError) setDataError(firstError.message);
      if (!mealResult.error) setMeals((mealResult.data || []).map(row => ({
        id: row.id, name: row.name, time: new Date(row.eaten_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }),
        kcal: row.calories_kcal, protein: Number(row.protein_g), carbs: Number(row.carbs_g), fat: Number(row.fat_g), icon: row.icon,
      })));
      if (!waterResult.error) setWater((waterResult.data || []).reduce((sum, row) => sum + Number(row.amount_ml), 0));
      if (!weightResult.error) setWeightLogs((weightResult.data || []).map(row => ({ id: row.id, weight: Number(row.weight_kg), date: row.log_date })));
      if (!workoutResult.error) setCompleted(Object.fromEntries((workoutResult.data || []).map(row => [row.workout_day, true])));
      setLoadingData(false);
    };
    load();
    return () => { active = false; };
  }, [user?.id, today]);

  const addMeal = async meal => {
    if (!user || !supabase) return;
    const { data, error } = await supabase.from('meals').insert({
      user_id: user.id, meal_date: today, name: meal.name, calories_kcal: meal.kcal,
      protein_g: meal.protein, carbs_g: meal.carbs, fat_g: meal.fat, icon: meal.icon,
    }).select().single();
    if (error) { setDataError(error.message); return; }
    setMeals(old => [...old, { id: data.id, name: data.name, time: new Date(data.eaten_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }), kcal: data.calories_kcal, protein: Number(data.protein_g), carbs: Number(data.carbs_g), fat: Number(data.fat_g), icon: data.icon }]);
  };

  const addWater = async () => {
    if (!user || !supabase || water >= 5000) return;
    const { error } = await supabase.from('water_logs').insert({ user_id: user.id, log_date: today, amount_ml: 250 });
    if (error) { setDataError(error.message); return; }
    setWater(value => Math.min(value + 250, 5000));
  };

  const saveWeight = async weight => {
    if (!user || !supabase) return;
    const { data, error } = await supabase.from('weight_logs').insert({ user_id: user.id, log_date: today, weight_kg: weight }).select().single();
    if (error) { setDataError(error.message); return; }
    setWeightLogs(old => [...old, { id: data.id, weight: Number(data.weight_kg), date: data.log_date }]);
  };

  const completeWorkout = async (workout, checks, durationSeconds) => {
    if (!user || !supabase) return;
    const { error } = await supabase.from('workout_sessions').insert({
      user_id: user.id, workout_date: today, workout_day: workout.day,
      title: workout.title, focus: workout.focus, duration_seconds: durationSeconds,
      exercise_checks: workout.exercises.map((name, index) => ({ name, completed: Boolean(checks[index]) })),
      completed_at: new Date().toISOString(),
    });
    if (error) { setDataError(error.message); return; }
    setCompleted(old => ({ ...old, [workout.day]: true }));
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setDataError(error.message);
    else { setMeals([]); setWater(0); setCompleted({}); setWeightLogs([]); setPage('home'); }
  };

  if (!isSupabaseConfigured) return <AuthScreen />;
  if (!authReady || (user && loadingData)) return <div className="auth-loading"><div className="loading-spinner"/><p>Menyiapkan diiiGYM...</p></div>;
  if (!user) return <AuthScreen />;

  return <div className="app-shell">
    <Header onBell={() => setNotice(value => !value)} onProfile={setPage}/>
    {notice && <div className="notice-popover"><strong>Gym reminders</strong><span>06.00 WIB · Morning motivation</span><span>16.00 WIB · Workout time / recovery</span><button className="primary-button" style={{ marginTop: 12, width: '100%', justifyContent: 'center' }} onClick={enableReminders}>{remindersEnabled ? 'Refresh notification permission' : 'Enable reminders'}</button>{reminderMessage && <span role="status" style={{ marginTop: 8, lineHeight: 1.5 }}>{reminderMessage}</span>}<small style={{ display: 'block', marginTop: 8, color: '#8290a3', lineHeight: 1.5 }}>Pengingat terjadwal saat aplikasi tetap terbuka. Push notification saat aplikasi ditutup memerlukan konfigurasi Web Push tambahan.</small></div>}
    {dataError && <div className="data-alert" role="status">{dataError}</div>}
    <div className="app-layout">
      <aside className="sidebar">
        <div className="side-label">MENU</div>
        {NAV.map(item => { const Icon = item.icon; return <button key={item.id} className={'nav-item ' + (page === item.id ? 'active' : '')} onClick={() => setPage(item.id)}><Icon size={18}/><span>{item.label}</span>{page === item.id && <i/>}</button>; })}
        <div className="sidebar-bottom"><div className="sidebar-coach"><div className="coach-icon"><Sparkles size={17}/></div><strong>Keep going!</strong><p>Your future self will thank you for showing up today.</p><span>YOU’VE GOT THIS ✦</span></div><div className="sync-status"><span className="sync-dot connected"/>{loadingData ? 'Syncing...' : 'Synced with your account'}</div></div>
      </aside>
      <main className="main-area">
        <div className="mobile-page-label">{pageTitle}</div>
        {page === 'home' ? <HomePage setPage={setPage} meals={meals} water={water} onAddWater={addWater} completed={completed} onAddMeal={() => setShowMeal(true)} todayWorkout={todayWorkout}/> :
         page === 'workout' ? <WorkoutPage completed={completed} setCompleted={setCompleted} onStart={setSession}/> :
         page === 'nutrition' ? <NutritionPage meals={meals} onAddMeal={() => setShowMeal(true)}/> :
         page === 'progress' ? <ProgressPage weightLogs={weightLogs} onSaveWeight={saveWeight}/> :
         <ProfilePage user={user} onSignOut={signOut}/>}
        <footer className="footer-note">diiiGYM <span>·</span> Train with purpose, live with balance.</footer>
      </main>
    </div>
    <nav className="mobile-nav">{NAV.map(item => { const Icon = item.icon; return <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}><Icon size={19}/><span>{item.label}</span></button>; })}</nav>
    {showMeal && <AddMealModal onClose={() => setShowMeal(false)} onSave={addMeal}/>}
    {session && <WorkoutModal session={session} onClose={() => setSession(null)} onComplete={completeWorkout}/>}
  </div>;
}
