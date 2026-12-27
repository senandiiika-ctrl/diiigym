import { useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, CalendarDays, Check, ChevronRight,
  CircleHelp, Clock3, Dumbbell, Flame, Footprints, Heart, Home, Menu, MoreHorizontal,
  Plus, Salad, Settings2, Sparkles, Target, TrendingDown, Trophy, UserRound, Utensils,
  Waves, Weight, X, Zap, Droplets
} from 'lucide-react';
import { isSupabaseConfigured } from './lib/supabase';

const initialMeals = [
  { id: 1, name: 'Nasi, ayam panggang & sayur', time: '08:15', kcal: 520, protein: 38, icon: '🍗' },
  { id: 2, name: 'Greek yogurt & pisang', time: '11:30', kcal: 240, protein: 17, icon: '🍌' },
];

const workoutDays = [
  { day: 'MON', title: 'Upper A', focus: 'Chest · Back · Shoulders', duration: '55 min', done: true },
  { day: 'TUE', title: 'Lower A', focus: 'Quads · Hamstrings · Glutes', duration: '60 min', done: false },
  { day: 'WED', title: 'Recovery', focus: 'Mobility · Light walk', duration: '20 min', done: false },
  { day: 'THU', title: 'Upper B', focus: 'Back · Chest · Arms', duration: '55 min', done: false },
  { day: 'FRI', title: 'Recovery', focus: 'Stretching · Rest', duration: '15 min', done: false },
  { day: 'SAT', title: 'Lower B', focus: 'Glutes · Hamstrings · Calves', duration: '60 min', done: false },
  { day: 'SUN', title: 'Rest day', focus: 'Recharge & recover', duration: '—', done: false },
];

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrition', icon: Salad },
  { id: 'progress', label: 'Progress', icon: TrendingDown },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

function Ring({ value, max, color = 'blue', size = 116, stroke = 10 }) {
  const pct = Math.min(value / max, 1);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return <div className="ring" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} strokeLinecap="round"
        stroke={color === 'orange' ? '#f49a38' : color === 'red' ? '#e65353' : '#397bcb'}
        strokeDasharray={circumference} strokeDashoffset={circumference * (1 - pct)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
    <div className="ring-center"><strong>{Math.round(pct * 100)}%</strong><span>of goal</span></div>
  </div>;
}

function Header({ onBell }) {
  return <header className="topbar">
    <a className="brand" href="#" aria-label="diiiGYM home"><span className="brand-mark"><Dumbbell size={19} /></span><span>diii<span>GYM</span></span></a>
    <div className="top-actions">
      <span className="date-chip"><CalendarDays size={14} /> Sunday, Dec 27</span>
      <button className="icon-button notification-button" onClick={onBell} aria-label="Notifications"><Bell size={19}/><i /></button>
      <button className="avatar" aria-label="Profile">S</button>
    </div>
  </header>;
}

function HomePage({ setPage, meals, onAddMeal }) {
  const calories = meals.reduce((sum, meal) => sum + meal.kcal, 0);
  const protein = meals.reduce((sum, meal) => sum + meal.protein, 0);
  const remaining = Math.max(1850 - calories, 0);
  return <div className="page-content">
    <section className="welcome-row">
      <div><p className="eyebrow">SUNDAY, 27 DECEMBER 2026</p><h1>Let’s make today <span>count.</span></h1><p className="muted">Small steps. Stronger you. Keep showing up.</p></div>
      <div className="streak-pill"><Flame size={16} fill="#f49a38" color="#f49a38"/><strong>4 day streak</strong></div>
    </section>

    <section className="hero-card">
      <div className="hero-copy"><span className="hero-tag"><Sparkles size={13}/> YOUR DAILY CHECK-IN</span><h2>Consistency<br/>beats intensity.</h2><p>One good choice at a time. You’re building more than muscle.</p><button className="hero-button" onClick={() => setPage('workout')}>View today’s plan <ArrowRight size={16}/></button></div>
      <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-dumbbell"><Dumbbell size={82} strokeWidth={1.6}/></div><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span><span className="hero-bubble">LET’S<br/>GO!</span></div>
    </section>

    <div className="section-heading"><div><p className="eyebrow">YOUR NUMBERS</p><h2>Today at a glance</h2></div><button className="text-link" onClick={() => setPage('nutrition')}>See details <ChevronRight size={15}/></button></div>
    <section className="stats-grid">
      <article className="stat-card calorie-card"><div className="stat-top"><span className="stat-icon orange"><Flame size={17}/></span><span className="stat-label">Calories left</span><MoreHorizontal size={18} className="more-icon"/></div><div className="calorie-layout"><div><strong className="stat-number">{remaining.toLocaleString('en-US')}</strong><span className="stat-unit">kcal remaining</span><div className="mini-progress"><i style={{width: `${Math.min(calories / 1850 * 100,100)}%`}}/></div><small>{calories.toLocaleString('en-US')} eaten <b>·</b> 1,850 goal</small></div><Ring value={calories} max={1850} color="orange" size={88} stroke={8}/></div></article>
      <article className="stat-card"><div className="stat-top"><span className="stat-icon blue"><Target size={17}/></span><span className="stat-label">Protein</span></div><div className="macro-number">{protein}<small> / 135 g</small></div><div className="mini-progress protein-progress"><i style={{width:`${Math.min(protein/135*100,100)}%`}}/></div><small className="muted">{135-protein} g to reach your goal</small></article>
      <article className="stat-card"><div className="stat-top"><span className="stat-icon red"><Droplets size={17}/></span><span className="stat-label">Water</span></div><div className="macro-number">1.2<small> / 2.5 L</small></div><div className="mini-progress water-progress"><i style={{width:'48%'}}/></div><small className="muted">1.3 L left to go</small></article>
    </section>

    <div className="dashboard-columns">
      <section className="panel workout-panel">
        <div className="panel-heading"><div><p className="eyebrow">TRAINING PLAN</p><h2>Today’s workout</h2></div><span className="soft-badge">REST DAY</span></div>
        <div className="rest-illustration"><div className="rest-icon"><Waves size={30}/></div><div><strong>Recovery day</strong><p>Let your muscles recharge. A little mobility goes a long way.</p></div></div>
        <div className="workout-meta"><span><Clock3 size={14}/> 15–20 min</span><span><Heart size={14}/> Low intensity</span></div>
        <button className="outline-button full-button" onClick={() => setPage('workout')}>Explore weekly plan <ArrowRight size={16}/></button>
      </section>

      <section className="panel meals-panel">
        <div className="panel-heading"><div><p className="eyebrow">FUEL YOUR BODY</p><h2>Food diary</h2></div><button className="round-plus" onClick={onAddMeal} aria-label="Add meal"><Plus size={18}/></button></div>
        <div className="meal-list">{meals.map(meal => <div className="meal-row" key={meal.id}><span className="meal-emoji">{meal.icon}</span><div className="meal-info"><strong>{meal.name}</strong><small>{meal.time} · {meal.protein} g protein</small></div><b>{meal.kcal} <small>kcal</small></b></div>)}</div>
        <button className="text-link meal-link" onClick={() => setPage('nutrition')}>Open food diary <ArrowRight size={15}/></button>
      </section>
    </div>

    <section className="panel week-panel"><div className="panel-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Your weekly rhythm</h2></div><button className="text-link" onClick={() => setPage('workout')}>Full schedule <ChevronRight size={15}/></button></div><div className="week-days">{workoutDays.map((day, i)=><div className={`week-day ${day.done?'day-done':''} ${i===6?'day-today':''}`} key={day.day}><span>{day.day}</span><div>{day.done?<Check size={17}/>:day.title==='Recovery'||day.title==='Rest day'?<Waves size={17}/>:<Dumbbell size={17}/>}</div><small>{day.title}</small></div>)}</div></section>
  </div>;
}

function WorkoutPage() {
  const [selected, setSelected] = useState(1);
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">MOVE WITH PURPOSE</p><h1>Your training <span>week.</span></h1><p className="muted">A balanced Upper / Lower split, built around recovery.</p></div>
    <section className="panel schedule-panel"><div className="panel-heading"><div><p className="eyebrow">4 DAYS / WEEK</p><h2>Weekly schedule</h2></div><span className="soft-badge blue-badge">UPPER / LOWER</span></div>
    <div className="schedule-list">{workoutDays.map((day,i)=><button key={day.day} className={`schedule-row ${selected===i?'selected':''}`} onClick={()=>setSelected(i)}><span className="schedule-day">{day.day}</span><span className={`schedule-icon ${day.title==='Recovery'||day.title==='Rest day'?'recovery':''}">{day.title==='Recovery'||day.title==='Rest day'?<Waves size={19}/>:<Dumbbell size={19}/>}</span><span className="schedule-main"><strong>{day.title}</strong><small>{day.focus}</small></span><span className="schedule-duration"><Clock3 size={13}/>{day.duration}</span><ChevronRight size={17} className="muted-icon"/></button>)}</div>
    <div className="selected-workout"><div><span className="eyebrow">SELECTED SESSION</span><h3>{workoutDays[selected].title}</h3><p>{workoutDays[selected].focus}</p></div><button className="primary-button" onClick={()=>alert('Workout logging will be enabled in the next build step.')}>Start session <ArrowRight size={15}/></button></div>
    </section>
    <section className="panel tip-panel"><span className="tip-icon"><Zap size={20}/></span><div><strong>Progressive overload, not pressure.</strong><p>Focus on good form first. Add reps or a little weight when your current sets feel controlled.</p></div></section>
  </div>;
}

function NutritionPage({ meals, onAddMeal }) {
  const total = meals.reduce((s,m)=>s+m.kcal,0);
  const protein = meals.reduce((s,m)=>s+m.protein,0);
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">EAT WELL, FEEL STRONG</p><h1>Nutrition <span>today.</span></h1><p className="muted">Fuel your training while staying on track with your goal.</p></div>
    <section className="nutrition-summary"><div><p className="eyebrow">CALORIE BUDGET</p><div className="nutrition-kcal">{total.toLocaleString('en-US')} <small>/ 1,850 kcal</small></div><div className="wide-progress"><i style={{width:`${Math.min(total/1850*100,100)}%`}}/></div><p className="summary-foot">{Math.max(1850-total,0).toLocaleString('en-US')} kcal remaining today</p></div><Ring value={total} max={1850} size={106} color="orange"/></section>
    <section className="macro-grid"><div className="macro-tile"><span className="macro-dot protein-dot"/>Protein<strong>{protein}g <small>/ 135g</small></strong></div><div className="macro-tile"><span className="macro-dot carbs-dot"/>Carbs<strong>82g <small>/ 195g</small></strong></div><div className="macro-tile"><span className="macro-dot fat-dot"/>Fat<strong>24g <small>/ 59g</small></strong></div></section>
    <section className="panel"><div className="panel-heading"><div><p className="eyebrow">MEALS & SNACKS</p><h2>Food diary</h2></div><button className="primary-button compact-button" onClick={onAddMeal}><Plus size={15}/> Add food</button></div><div className="meal-list nutrition-meals">{meals.map(meal=><div className="meal-row" key={meal.id}><span className="meal-emoji">{meal.icon}</span><div className="meal-info"><strong>{meal.name}</strong><small>{meal.time} · {meal.protein} g protein</small></div><b>{meal.kcal} <small>kcal</small></b></div>)}</div></section>
    <section className="tip-panel nutrition-tip"><span className="tip-icon"><Sparkles size={20}/></span><div><strong>Protein is your priority.</strong><p>Spread protein across meals to support muscle recovery while losing fat.</p></div></section>
  </div>;
}

function ProgressPage() {
  const weights=[71,70.8,70.6,70.9,70.4,70.2,70.1];
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">EVERY STEP COUNTS</p><h1>Your progress <span>story.</span></h1><p className="muted">Track the trend, not the day-to-day fluctuations.</p></div>
    <section className="progress-hero"><div><p className="eyebrow">CURRENT WEIGHT</p><div className="weight-value">71.0 <small>kg</small></div><span className="weight-change"><ArrowDownRight size={15}/> 0.9 kg this month</span></div><div className="target-weight"><span>TARGET</span><strong>55 <small>kg</small></strong><div className="target-track"><i/></div><small>16 kg to go</small></div></section>
    <section className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">WEIGHT TREND</p><h2>Last 7 check-ins</h2></div><span className="soft-badge">DEMO DATA</span></div><div className="chart-area"><div className="chart-labels"><span>72 kg</span><span>71 kg</span><span>70 kg</span><span>69 kg</span></div><svg viewBox="0 0 600 190" preserveAspectRatio="none" className="weight-chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#397bcb" stopOpacity=".2"/><stop offset="100%" stopColor="#397bcb" stopOpacity="0"/></linearGradient></defs><path d="M0 42 L100 58 L200 76 L300 64 L400 100 L500 122 L600 130 L600 190 L0 190Z" fill="url(#chartFill)"/><path d="M0 42 L100 58 L200 76 L300 64 L400 100 L500 122 L600 130" fill="none" stroke="#397bcb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{weights.map((w,i)=><circle key={i} cx={i*100} cy={[42,58,76,64,100,122,130][i]} r="4.5" fill="#fff" stroke="#397bcb" strokeWidth="3"/>)}</svg></div><div className="chart-dates">{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d=><span key={d}>{d}</span>)}</div></section>
    <section className="progress-stats"><div className="stat-card"><span className="stat-label">Starting weight</span><strong className="progress-stat-num">71.9 <small>kg</small></strong></div><div className="stat-card"><span className="stat-label">Goal weight</span><strong className="progress-stat-num">55.0 <small>kg</small></strong></div><div className="stat-card"><span className="stat-label">Total change</span><strong className="progress-stat-num green-text">−0.9 <small>kg</small></strong></div></section>
  </div>;
}

function ProfilePage() {
  return <div className="page-content"><div className="page-intro"><p className="eyebrow">YOUR BASELINE</p><h1>Built around <span>you.</span></h1><p className="muted">Your starting point and current targets.</p></div>
    <section className="panel profile-card"><div className="profile-avatar">S</div><div><h2>My fitness profile</h2><p className="muted">Personal training dashboard</p></div><button className="icon-button"><Settings2 size={19}/></button></section>
    <section className="panel"><div className="panel-heading"><h2>Body metrics</h2><span className="soft-badge">EDITABLE LATER</span></div><div className="profile-metrics"><div><span>Age</span><strong>23 years</strong></div><div><span>Height</span><strong>164 cm</strong></div><div><span>Current weight</span><strong>71 kg</strong></div><div><span>Target weight</span><strong>55 kg</strong></div><div><span>Activity level</span><strong>Light</strong></div><div><span>Training frequency</span><strong>4 days / week</strong></div></div></section>
    <section className="panel"><div className="panel-heading"><h2>Daily targets</h2></div><div className="profile-metrics"><div><span>Calories</span><strong>1,850 kcal</strong></div><div><span>Protein</span><strong>135 g</strong></div><div><span>Carbs</span><strong>195 g</strong></div><div><span>Fat</span><strong>59 g</strong></div></div></section>
    <p className="profile-note"><CircleHelp size={15}/> Targets are starting estimates. Adjust them based on your weight trend, energy, and workout performance.</p>
  </div>;
}

function AddMealModal({ onClose, onSave }) {
  const [name,setName]=useState('');
  const [kcal,setKcal]=useState('');
  const [protein,setProtein]=useState('');
  const [icon,setIcon]=useState('🥗');
  const save=()=>{if(!name.trim()||!kcal||Number(kcal)<=0)return;onSave({id:Date.now(),name:name.trim(),time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),kcal:Number(kcal),protein:Number(protein)||0,icon});onClose();};
  return <div className="modal-backdrop" onClick={onClose}><div className="meal-modal" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><p className="eyebrow">FOOD DIARY</p><h2>Add a meal</h2></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div><label>Food / meal name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Chicken rice bowl"/></label><div className="modal-fields"><label>Calories (kcal)<input type="number" value={kcal} onChange={e=>setKcal(e.target.value)} placeholder="450"/></label><label>Protein (g)<input type="number" value={protein} onChange={e=>setProtein(e.target.value)} placeholder="30"/></label></div><label>Choose an icon<div className="emoji-options">{['🥗','🍗','🍚','🥚','🥛','🍌','🥑','🥪'].map(e=><button key={e} className={icon===e?'emoji-selected':''} onClick={()=>setIcon(e)}>{e}</button>)}</div></label><button className="primary-button modal-save" onClick={save}>Save meal <Check size={16}/></button></div></div>;
}

export default function App() {
  const [page,setPage]=useState('home');
  const [meals,setMeals]=useState(initialMeals);
  const [showMeal,setShowMeal]=useState(false);
  const [notice,setNotice]=useState(false);
  const pageTitle=useMemo(()=>navItems.find(n=>n.id===page)?.label||'Home',[page]);
  return <div className="app-shell"><Header onBell={()=>setNotice(!notice)}/>{notice&&<div className="notice-popover"><strong>You’re all caught up!</strong><span>No new notifications right now.</span></div>}
    <div className="app-layout"><aside className="sidebar"><div className="side-label">MENU</div>{navItems.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>setPage(item.id)}><Icon size={18}/><span>{item.label}</span>{page===item.id&&<i/>}</button>})}<div className="sidebar-bottom"><div className="sidebar-coach"><div className="coach-icon"><Sparkles size={17}/></div><strong>Keep going!</strong><p>Your future self will thank you for showing up today.</p><span>YOU’VE GOT THIS ✦</span></div><div className="sync-status"><span className={isSupabaseConfigured?'sync-dot connected':'sync-dot'}/>{isSupabaseConfigured?'Cloud connection ready':'Local preview mode'}</div></div></aside>
    <main className="main-area"><div className="mobile-page-label">{pageTitle}</div>{page==='home'?<HomePage setPage={setPage} meals={meals} onAddMeal={()=>setShowMeal(true)}/>:page==='workout'?<WorkoutPage/>:page==='nutrition'?<NutritionPage meals={meals} onAddMeal={()=>setShowMeal(true)}/>:page==='progress'?<ProgressPage/>:<ProfilePage/>}<footer className="footer-note">diiiGYM <span>·</span> Train with purpose, live with balance.</footer></main></div>
    <nav className="mobile-nav">{navItems.map(item=>{const Icon=item.icon;return <button key={item.id} className={page===item.id?'active':''} onClick={()=>setPage(item.id)}><Icon size={19}/><span>{item.label}</span></button>})}</nav>
    {showMeal&&<AddMealModal onClose={()=>setShowMeal(false)} onSave={meal=>setMeals(prev=>[...prev,meal])}/>}
  </div>;
}
