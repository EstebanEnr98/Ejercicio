"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createEmptyProfile,
  EQUIPMENT_OPTIONS,
  EXERCISES,
  formatProfileHeight,
  formatProfileWeight,
  formatShortDate,
  generateRoutine,
  getBmi,
  getBmiCategory,
  getHeightCm,
  getSafetyStatus,
  getWeightKg,
  isProfileComplete,
  normalizeProfile,
  type EquipmentId,
  type EquipmentItem,
  type Exercise,
  type Goal,
  type PlannedExercise,
  type Profile,
} from "@/lib/fitness";

const BMI_NOTICE =
  "El IMC es una herramienta de cribado poblacional, no un diagnóstico; no distingue grasa de músculo y puede no ser adecuado para deportistas, personas muy mayores, embarazadas, menores en crecimiento o personas con mucha masa muscular. No se usa como único criterio para decidir tu rutina.";
const SAFETY_NOTICE =
  "Esta app es informativa y no sustituye el consejo de un profesional sanitario o entrenador cualificado. Detén el ejercicio ante dolor agudo, mareo, falta de aire anormal o síntomas preocupantes y busca atención profesional.";

type SectionId = "overview" | "plan" | "library" | "record" | "progress" | "profile" | "session";
type IconName =
  | "overview"
  | "plan"
  | "library"
  | "record"
  | "progress"
  | "profile"
  | "search"
  | "arrow"
  | "chevron"
  | "clock"
  | "shield"
  | "check"
  | "plus"
  | "minus"
  | "play"
  | "pause"
  | "skip"
  | "repeat"
  | "volume"
  | "captions"
  | "close"
  | "external"
  | "spark"
  | "target"
  | "calendar"
  | "dumbbell"
  | "info"
  | "trash"
  | "edit"
  | "heart"
  | "menu"
  | "user"
  | "checkCircle";

type SavedEntry = {
  exercise: string;
  equipmentType: string;
  weightKg: number | null;
  reps: number;
  sets: number;
  rpe: number | null;
  note?: string | null;
};

type SavedSession = {
  id: string;
  title: string;
  durationMinutes: number;
  perceivedEffort: number | null;
  note: string | null;
  entries: SavedEntry[];
  completedAt: string;
};

type SessionProgress = {
  plan: PlannedExercise[];
  index: number;
  setIndex: number;
  repCount: number;
  repsInExercise: number;
  paused: boolean;
  resting: boolean;
  restRemaining: number;
  elapsedSeconds: number;
  entries: SavedEntry[];
  currentLoad: string;
  currentEquipment: string;
  currentRpe: string;
  saving: boolean;
};

type ManualLogForm = {
  title: string;
  exercise: string;
  equipmentType: string;
  weight: string;
  reps: string;
  sets: string;
  rpe: string;
  duration: string;
  note: string;
};

const NAV_ITEMS: Array<{ id: Exclude<SectionId, "session">; label: string; icon: IconName }> = [
  { id: "overview", label: "Inicio", icon: "overview" },
  { id: "plan", label: "Mi rutina", icon: "plan" },
  { id: "library", label: "Ejercicios", icon: "library" },
  { id: "record", label: "Registrar", icon: "record" },
  { id: "progress", label: "Progreso", icon: "progress" },
  { id: "profile", label: "Mi perfil", icon: "profile" },
];

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  let drawing: ReactNode;
  switch (name) {
    case "overview":
      drawing = <><rect x="3.5" y="3.5" width="7" height="7" rx="1.7" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.7" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.7" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.7" /></>;
      break;
    case "plan":
      drawing = <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16M8 14h3M8 17h6" /></>;
      break;
    case "library":
      drawing = <><path d="M4 6.5 12 3l8 3.5v11L12 21l-8-3.5z" /><path d="M4 6.5 12 10l8-3.5M12 10v11M8 4.7l8 3.6" /></>;
      break;
    case "record":
      drawing = <><path d="M4 7h16M4 12h10M4 17h7" /><circle cx="18" cy="16.5" r="3" /><path d="M18 15v3M16.5 16.5h3" /></>;
      break;
    case "progress":
      drawing = <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /><circle cx="7" cy="15" r=".8" fill="currentColor" /><circle cx="11" cy="11" r=".8" fill="currentColor" /><circle cx="14" cy="13" r=".8" fill="currentColor" /><circle cx="20" cy="6" r=".8" fill="currentColor" /></>;
      break;
    case "profile":
      drawing = <><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.5-3.1 3.1-5.1 7-5.1s6.5 2 7 5.1" /></>;
      break;
    case "search":
      drawing = <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m16 16 4.5 4.5" /></>;
      break;
    case "arrow":
      drawing = <><path d="M4.5 12h14" /><path d="m13 6.5 5.5 5.5-5.5 5.5" /></>;
      break;
    case "chevron":
      drawing = <path d="m9 18 6-6-6-6" />;
      break;
    case "clock":
      drawing = <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.2 2" /></>;
      break;
    case "shield":
      drawing = <><path d="M12 3 19 6v5.2c0 4.4-2.8 7.9-7 9.8-4.2-1.9-7-5.4-7-9.8V6z" /><path d="m9 12 2 2 4-4" /></>;
      break;
    case "check":
      drawing = <path d="m5 12.5 4.2 4.2L19 7" />;
      break;
    case "plus":
      drawing = <><path d="M12 5v14M5 12h14" /></>;
      break;
    case "minus":
      drawing = <path d="M5 12h14" />;
      break;
    case "play":
      drawing = <path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none" />;
      break;
    case "pause":
      drawing = <><path d="M8.5 5v14M15.5 5v14" strokeWidth="2.8" /></>;
      break;
    case "skip":
      drawing = <><path d="m5 6 8 6-8 6z" /><path d="M19 5v14" /></>;
      break;
    case "repeat":
      drawing = <><path d="M17 2.8 20 6l-3 3.2" /><path d="M4.5 10V8.2A2.2 2.2 0 0 1 6.7 6H20" /><path d="m7 21.2-3-3.2 3-3.2" /><path d="M19.5 14v1.8a2.2 2.2 0 0 1-2.2 2.2H4" /></>;
      break;
    case "volume":
      drawing = <><path d="M4 10v4h3l4 3V7l-4 3z" /><path d="M15 9a4.2 4.2 0 0 1 0 6M17.5 6.5a7.7 7.7 0 0 1 0 11" /></>;
      break;
    case "captions":
      drawing = <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M8.5 10h-1a2 2 0 0 0 0 4h1M16.5 10h-1a2 2 0 0 0 0 4h1" /></>;
      break;
    case "close":
      drawing = <><path d="m6 6 12 12M18 6 6 18" /></>;
      break;
    case "external":
      drawing = <><path d="M13 5h6v6M19 5l-8 8" /><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>;
      break;
    case "spark":
      drawing = <><path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4z" /><path d="m19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6z" /></>;
      break;
    case "target":
      drawing = <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.8" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /></>;
      break;
    case "calendar":
      drawing = <><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M4 10h16M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>;
      break;
    case "dumbbell":
      drawing = <><path d="M6 9v6M3.5 10v4M18 9v6M20.5 10v4M6 12h12" /></>;
      break;
    case "info":
      drawing = <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>;
      break;
    case "trash":
      drawing = <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>;
      break;
    case "edit":
      drawing = <><path d="m14 5 5 5M4 20l4.4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5.4 16z" /><path d="M4 20h16" /></>;
      break;
    case "heart":
      drawing = <path d="M20.4 8.5c0 5.2-8.4 10.2-8.4 10.2S3.6 13.7 3.6 8.5a4.4 4.4 0 0 1 8.4-1.7 4.4 4.4 0 0 1 8.4 1.7Z" />;
      break;
    case "menu":
      drawing = <><path d="M4 7h16M4 12h16M4 17h16" /></>;
      break;
    case "user":
      drawing = <><circle cx="12" cy="8" r="3" /><path d="M5 20a7 7 0 0 1 14 0" /></>;
      break;
    case "checkCircle":
      drawing = <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16.5 9" /></>;
      break;
    default:
      drawing = <circle cx="12" cy="12" r="8" />;
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...common}>{drawing}</svg>;
}

function Field({ label, hint, children, wide = false }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return <label className={`form-field${wide ? " form-field-wide" : ""}`}><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>;
}

function CheckRow({
  label,
  description,
  checked,
  onChange,
  compact = false,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  compact?: boolean;
}) {
  return (
    <label className={`check-row${checked ? " is-checked" : ""}${compact ? " compact" : ""}`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="check-box"><Icon name="check" size={14} /></span>
      <span className="check-copy"><b>{label}</b>{description && <small>{description}</small>}</span>
    </label>
  );
}

function CoachIllustration({ angle = "front", compact = false, speed = 1 }: { angle?: "front" | "side"; compact?: boolean; speed?: number }) {
  return (
    <div className={`coach-stage${compact ? " compact-stage" : ""}`} role="img" aria-label="Demostración visual de una figura en movimiento, prototipo no validado profesionalmente">
      <div className="coach-stage-glow" />
      <svg className={`coach-svg angle-${angle}`} viewBox="0 0 260 250" aria-hidden="true">
        <ellipse className="coach-ground-shadow" cx="131" cy="216" rx="67" ry="10" />
        <path className="coach-floor-line" d="M43 216h174" />
        <g className="coach-figure" style={{ animationDuration: `${2.8 / speed}s` }}>
          <circle className="coach-head" cx="130" cy="49" r="18" />
          <path className="coach-neck" d="M130 67v12" />
          <path className="coach-body" d="M130 79c-18 0-28 12-29 30l-3 38c9 8 20 12 32 12s23-4 32-12l-3-38c-1-18-11-30-29-30Z" />
          <path className="coach-arm coach-arm-left" d="M101 94 78 124l8 31" />
          <path className="coach-arm coach-arm-right" d="m159 94 23 30-8 31" />
          <path className="coach-leg coach-leg-left" d="m108 156-4 30-11 27" />
          <path className="coach-leg coach-leg-right" d="m152 156 4 30 12 27" />
          <path className="coach-shoe" d="m91 213 15 1M160 214l16 1" />
          <path className="coach-hip-line" d="M105 148c15 8 35 8 50 0" />
        </g>
        <circle className="coach-accent-dot dot-one" cx="54" cy="77" r="5" />
        <circle className="coach-accent-dot dot-two" cx="211" cy="118" r="4" />
        <path className="coach-orbit" d="M40 140c14-49 61-75 103-72" />
      </svg>
      {!compact && <div className="coach-caption"><span className="live-dot" /> PROTOTIPO · demostración visual</div>}
    </div>
  );
}

function BmiCard({ profile, compact = false }: { profile: Profile; compact?: boolean }) {
  const bmi = getBmi(profile);
  const age = Number(profile.basics.age || 0);
  return (
    <section className={`bmi-card${compact ? " bmi-card-compact" : ""}`}>
      <div className="bmi-card-top">
        <div className="bmi-icon"><Icon name="info" size={18} /></div>
        <div><span className="eyebrow">DATO ORIENTATIVO</span><h3>Índice de masa corporal</h3></div>
        {profile.basics.hideBmi && <span className="hidden-label">Oculto por ti</span>}
      </div>
      {profile.basics.hideBmi ? (
        <div className="bmi-hidden">Has elegido no ver tu IMC. Tu elección no cambia la rutina.</div>
      ) : bmi === null ? (
        <div className="bmi-hidden">Completa altura y peso para ver este dato, si lo deseas.</div>
      ) : (
        <div className="bmi-result-row"><strong>{bmi.toFixed(1)}</strong><span>{getBmiCategory(bmi, age)}</span></div>
      )}
      <p className="bmi-notice">{BMI_NOTICE}</p>
    </section>
  );
}

function SafetyBanner({ blocking, cautions }: { blocking: string[]; cautions: string[] }) {
  if (blocking.length === 0 && cautions.length === 0) return null;
  const blocked = blocking.length > 0;
  return (
    <div className={`safety-banner${blocked ? " safety-blocked" : ""}`} role={blocked ? "alert" : "status"}>
      <span className="safety-icon"><Icon name={blocked ? "shield" : "heart"} size={20} /></span>
      <div>
        <strong>{blocked ? "Pausa de seguridad" : "Una nota para tu bienestar"}</strong>
        <ul>{(blocked ? blocking : cautions).map((message) => <li key={message}>{message}</li>)}</ul>
        {blocked && <p>No generamos una rutina automática con cargas. Consulta con un profesional sanitario o entrenador cualificado antes de empezar. Si tienes autorización profesional, usa solo información general y movimientos suaves acordados con esa persona.</p>}
      </div>
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="page-heading">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

function StatCard({ label, value, caption, icon, accent = false }: { label: string; value: string; caption: string; icon: IconName; accent?: boolean }) {
  return (
    <article className={`stat-card${accent ? " stat-accent" : ""}`}>
      <div className="stat-card-top"><span>{label}</span><span className="stat-icon"><Icon name={icon} size={17} /></span></div>
      <strong>{value}</strong>
      <small>{caption}</small>
    </article>
  );
}

function weekCount(sessions: SavedSession[]): number {
  const now = new Date();
  const start = new Date(now);
  const day = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - day);
  start.setHours(0, 0, 0, 0);
  return sessions.filter((session) => new Date(session.completedAt) >= start).length;
}

function OverviewPage({
  profile,
  hasProfile,
  safety,
  plan,
  sessions,
  onGenerate,
  onStart,
  onOnboard,
  onNavigate,
  onLog,
}: {
  profile: Profile;
  hasProfile: boolean;
  safety: { blocking: string[]; cautions: string[] };
  plan: PlannedExercise[];
  sessions: SavedSession[];
  onGenerate: () => void;
  onStart: (plan: PlannedExercise[]) => void;
  onOnboard: () => void;
  onNavigate: (section: SectionId) => void;
  onLog: () => void;
}) {
  const weekly = weekCount(sessions);
  const minutesThisWeek = sessions.filter((session) => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    start.setHours(0, 0, 0, 0);
    return new Date(session.completedAt) >= start;
  }).reduce((sum, session) => sum + session.durationMinutes, 0);
  const safeToTrain = safety.blocking.length === 0;

  return (
    <>
      <div className="welcome-row">
        <div><span className="eyebrow">TU ESPACIO DE ENTRENAMIENTO</span><h1>Hola, atleta<span className="welcome-period">.</span></h1><p>Un paso cada vez. Tu progreso empieza con una buena base.</p></div>
        <button className="button button-outline" type="button" onClick={onOnboard}><Icon name="edit" size={16} />{hasProfile ? "Editar perfil" : "Crear mi perfil"}</button>
      </div>
      <section className={`dashboard-hero${hasProfile && safeToTrain ? " hero-ready" : ""}`}>
        <div className="dashboard-hero-copy">
          <div className="hero-kicker"><span className="hero-kicker-dot" /> {hasProfile && safeToTrain ? "TU PLAN, A TU RITMO" : "BIENVENIDA A CASA"}</div>
          <h2>{!hasProfile ? "La fuerza se aprende. Empecemos por ti." : !safeToTrain ? "Primero, cuidamos de ti." : "Entrena con calma. Avanza con intención."}</h2>
          <p>{!hasProfile ? "Cuéntanos qué equipo tienes, cuánto tiempo dispones y qué necesitas. Tu perfil guiará cada sugerencia." : !safeToTrain ? "Has señalado algo que requiere orientación individual. No generaremos cargas ni una rutina automática." : "Tu rutina se adapta a tu equipo real, a tu nivel y al tiempo que tienes hoy."}</p>
          <div className="hero-actions">
            {!hasProfile ? <button className="button button-lime" type="button" onClick={onOnboard}>Personalizar mi espacio <Icon name="arrow" size={16} /></button> : !safeToTrain ? <button className="button button-lime" type="button" onClick={() => onNavigate("plan")}>Ver aviso de seguridad <Icon name="arrow" size={16} /></button> : <button className="button button-lime" type="button" onClick={onGenerate}>{plan.length ? "Ver mi rutina" : "Generar mi rutina"} <Icon name="arrow" size={16} /></button>}
            {hasProfile && safeToTrain && plan.length > 0 && <button className="button button-quiet-light" type="button" onClick={() => onStart(plan)}><Icon name="play" size={15} /> Empezar sesión</button>}
            {!hasProfile && <button className="button button-quiet-light" type="button" onClick={() => onNavigate("library")}>Explorar ejercicios</button>}
          </div>
          <div className="hero-trust"><Icon name="shield" size={15} /> Sin pesos asignados automáticamente · técnica primero</div>
        </div>
        <div className="hero-art-wrap"><CoachIllustration /><div className="hero-art-note"><span className="art-note-dot" /><div><b>Un comienzo amable</b><small>Sin prisa, sin comparaciones</small></div></div></div>
        <div className="hero-ring hero-ring-one" /><div className="hero-ring hero-ring-two" />
      </section>

      {safety.blocking.length > 0 && <SafetyBanner blocking={safety.blocking} cautions={safety.cautions} />}
      {safety.blocking.length === 0 && safety.cautions.length > 0 && <SafetyBanner blocking={[]} cautions={safety.cautions} />}

      <div className="section-title-row"><div><span className="eyebrow">TU SEMANA, SIN PRESIONES</span><h2>Un vistazo a tu avance</h2></div><button className="text-link" type="button" onClick={() => onNavigate("progress")}>Ver progreso <Icon name="arrow" size={15} /></button></div>
      <div className="stats-grid">
        <StatCard label="Sesiones esta semana" value={hasProfile ? String(weekly) : "—"} caption={hasProfile ? `${weekly === 1 ? "sesión registrada" : "sesiones registradas"} · tu propio ritmo` : "Se completa con tu historial"} icon="calendar" accent />
        <StatCard label="Minutos de movimiento" value={hasProfile ? String(minutesThisWeek) : "—"} caption={hasProfile ? "Tiempo total registrado" : "Sin objetivos rígidos"} icon="clock" />
        <StatCard label="Tu objetivo semanal" value={hasProfile ? `${profile.availability.days} días` : "—"} caption={hasProfile ? "Según tu disponibilidad" : "Lo definirás en tu perfil"} icon="target" />
      </div>

      <div className="dashboard-lower-grid">
        <section className="surface-card next-session-card">
          <div className="card-heading"><div><span className="eyebrow">SIGUIENTE PASO</span><h3>{hasProfile && plan.length ? "Tu sesión de hoy" : "Tu plan empieza aquí"}</h3></div><span className="card-heading-icon"><Icon name="spark" size={18} /></span></div>
          {hasProfile && plan.length > 0 ? (
            <>
              <div className="session-meta-line"><span><Icon name="clock" size={15} /> {profile.availability.duration} min</span><span><Icon name="dumbbell" size={15} /> {plan.length} ejercicios</span><span><Icon name="target" size={15} /> {goalLabel(profile.training.goals[0])}</span></div>
              <div className="exercise-mini-list">{plan.slice(0, 3).map((exercise, index) => <div className="exercise-mini-row" key={exercise.id}><span className="mini-index">0{index + 1}</span><span className="mini-exercise-name">{exercise.name}</span><span className="mini-exercise-tag">{exercise.sets} × {exercise.reps}</span></div>)}</div>
              <button className="button button-dark full-button" type="button" onClick={() => onStart(plan)}><Icon name="play" size={15} /> Empezar sesión guiada</button>
            </>
          ) : (
            <div className="empty-plan-inline"><div className="empty-illustration"><Icon name="dumbbell" size={23} /></div><p>{hasProfile && !safeToTrain ? "La rutina está en pausa hasta que recibas orientación profesional." : "Primero cuéntanos qué tienes a mano. Después verás una propuesta que puedes ajustar."}</p><button className="text-link" type="button" onClick={hasProfile ? () => onNavigate("plan") : onOnboard}>{hasProfile ? "Ver detalles" : "Completar perfil"} <Icon name="arrow" size={15} /></button></div>
          )}
        </section>
        <section className="surface-card body-data-card">
          <div className="card-heading"><div><span className="eyebrow">REFERENCIAS PERSONALES</span><h3>Datos que te acompañan</h3></div><span className="card-heading-icon soft"><Icon name="heart" size={18} /></span></div>
          {hasProfile ? (
            <>
              <div className="profile-measures"><div><span>Altura</span><b>{formatProfileHeight(profile)}</b></div><div><span>Peso</span><b>{formatProfileWeight(profile)}</b></div></div>
              <div className="bmi-inline-value">{profile.basics.hideBmi ? <><span className="inline-label">IMC</span><b>Oculto por ti</b></> : <><span className="inline-label">IMC orientativo</span><b>{getBmi(profile) ? getBmi(profile)!.toFixed(1) : "—"}</b></>}</div>
              <p className="tiny-muted">No usamos el IMC para decidir tu rutina.</p>
              <button className="text-link" type="button" onClick={() => onNavigate("profile")}>Ver mi perfil <Icon name="arrow" size={15} /></button>
            </>
          ) : (
            <div className="empty-plan-inline"><div className="empty-illustration pastel"><Icon name="user" size={22} /></div><p>Tu altura, peso, objetivos y equipo quedan en un único lugar privado.</p><button className="text-link" type="button" onClick={onOnboard}>Crear perfil <Icon name="arrow" size={15} /></button></div>
          )}
        </section>
      </div>

      <div className="dashboard-bottom-grid">
        <section className="surface-card recent-card">
          <div className="card-heading"><div><span className="eyebrow">HISTORIAL</span><h3>Actividad reciente</h3></div><button className="text-link" type="button" onClick={() => onNavigate("progress")}>Todo <Icon name="arrow" size={15} /></button></div>
          {sessions.length === 0 ? <div className="empty-history"><span className="empty-history-icon"><Icon name="calendar" size={19} /></span><p>Aún no hay sesiones registradas.</p><button className="text-link" type="button" onClick={onLog}>Registrar una sesión <Icon name="arrow" size={15} /></button></div> : <div className="activity-list">{sessions.slice(0, 3).map((session) => <ActivityRow key={session.id} session={session} />)}</div>}
        </section>
        <section className="gentle-tip-card"><div className="tip-top"><span className="tip-spark"><Icon name="spark" size={18} /></span><span className="eyebrow">RECUERDA</span></div><h3>La técnica marca el ritmo.</h3><p>Deja 2–3 repeticiones en reserva. Si la forma se degrada, baja el ritmo o para; no hace falta forzar.</p><span className="tip-decoration">01</span></section>
      </div>
      <p className="content-safety-note"><Icon name="shield" size={15} /> {SAFETY_NOTICE}</p>
    </>
  );
}

function goalLabel(goal?: Goal): string {
  const labels: Record<Goal, string> = {
    technique: "técnica",
    strength: "fuerza",
    muscle: "masa muscular",
    endurance: "resistencia",
    weight: "bienestar",
    health: "salud general",
    sport: "deporte",
  };
  return goal ? labels[goal] : "bienestar";
}

function ActivityRow({ session }: { session: SavedSession }) {
  return (
    <div className="activity-row">
      <div className="activity-mark"><Icon name="check" size={16} /></div>
      <div className="activity-copy"><b>{session.title}</b><span>{session.entries.length} {session.entries.length === 1 ? "ejercicio" : "ejercicios"} · {session.durationMinutes} min</span></div>
      <time>{formatShortDate(session.completedAt)}</time>
    </div>
  );
}

function PlanPage({
  profile,
  complete,
  safety,
  plan,
  onGenerate,
  onStart,
  onOnboard,
  onOpenExercise,
}: {
  profile: Profile;
  complete: boolean;
  safety: { blocking: string[]; cautions: string[] };
  plan: PlannedExercise[];
  onGenerate: () => void;
  onStart: (plan: PlannedExercise[]) => void;
  onOnboard: () => void;
  onOpenExercise: (exercise: Exercise) => void;
}) {
  const strength = profile.training.goals.includes("strength");
  const endurance = profile.training.goals.includes("endurance");
  const equipment = profile.equipment.filter((item) => item.enabled).map((item) => equipmentLabel(item.id));

  return (
    <>
      <PageHeading eyebrow="TU RUTINA" title="Hecha para tu realidad." subtitle="Una propuesta orientativa que respeta tu equipo, nivel y tiempo." action={complete && safety.blocking.length === 0 ? <button className="button button-dark" type="button" onClick={onGenerate}><Icon name="spark" size={16} /> Actualizar rutina</button> : undefined} />
      <SafetyBanner blocking={safety.blocking} cautions={safety.cautions} />
      {!complete ? (
        <div className="empty-state-card"><div className="empty-state-art"><Icon name="target" size={26} /></div><span className="eyebrow">PRIMERO, TU CONTEXTO</span><h2>Una buena rutina empieza con buenas preguntas.</h2><p>Completa el perfil obligatorio: edad, altura, peso, inventario, experiencia, objetivo, tiempo y revisión de seguridad. Sin esos datos no generamos cargas ni sesiones.</p><button className="button button-dark" type="button" onClick={onOnboard}>Completar cuestionario <Icon name="arrow" size={16} /></button></div>
      ) : safety.blocking.length > 0 ? (
        <div className="pause-card"><div className="pause-icon"><Icon name="shield" size={24} /></div><div><span className="eyebrow">RECOMENDACIÓN EN PAUSA</span><h2>Ahora no generamos rutinas automáticas.</h2><p>La biblioteca sigue disponible como información general, pero no propone ejercicios cargados para tu caso. Consulta con un profesional sanitario o entrenador cualificado antes de empezar.</p><button className="button button-outline" type="button" onClick={onOnboard}>Revisar mis respuestas <Icon name="arrow" size={15} /></button></div></div>
      ) : (
        <>
          <section className="plan-overview-card">
            <div className="plan-overview-copy"><span className="plan-status"><span className="live-dot" /> PROPUESTA EDUCATIVA · AJUSTABLE</span><h2>{profile.preferences.style === "circuit" ? "Circuito de inicio" : profile.preferences.style === "strengthMobility" ? "Fuerza + movilidad" : "Cuerpo completo, paso a paso"}</h2><p>Diseñada desde tu disponibilidad, nivel y equipo. No es una prescripción médica y no asigna cargas automáticamente.</p><div className="plan-stat-row"><div><span><Icon name="clock" size={15} /> Duración</span><b>{profile.availability.duration} min</b></div><div><span><Icon name="calendar" size={15} /> Días elegidos</span><b>{profile.availability.days} / semana</b></div><div><span><Icon name="target" size={15} /> Enfoque</span><b>{profile.training.goals.map(goalLabel).join(" · ")}</b></div></div><button className="button button-lime" type="button" disabled={plan.length === 0} onClick={() => onStart(plan)}><Icon name="play" size={15} /> Empezar sesión guiada <Icon name="arrow" size={15} /></button></div>
            <div className="plan-overview-visual"><CoachIllustration compact /><span className="prototype-tag">ANIMACIÓN · PROTOTIPO</span></div>
          </section>
          <div className="plan-columns">
            <section className="surface-card plan-list-card">
              <div className="card-heading"><div><span className="eyebrow">SECUENCIA DE HOY</span><h3>{plan.length} ejercicios elegidos</h3></div><span className="plan-total-pill">{profile.availability.duration} min</span></div>
              {plan.length === 0 ? <div className="inline-empty">No hay ejercicios compatibles con el equipo y las respuestas actuales. Revisa tu inventario.</div> : <div className="plan-exercise-list">{plan.map((exercise, index) => <article className="plan-exercise-row" key={exercise.id}><span className="routine-number">{String(index + 1).padStart(2, "0")}</span><div className="routine-main"><button className="routine-name-button" type="button" onClick={() => onOpenExercise(exercise)}>{exercise.name} <Icon name="chevron" size={14} /></button><span>{exercise.variant}</span><div className="routine-pills"><i>{exercise.sets} series</i><i>{exercise.reps} rep.</i><i>{exercise.restSeconds} s descanso</i></div><small className="load-guidance">{exercise.loadGuidance}</small></div><button className="round-link-button" type="button" aria-label={`Ver técnica de ${exercise.name}`} onClick={() => onOpenExercise(exercise)}><Icon name="arrow" size={16} /></button></article>)}</div>}
            </section>
            <aside className="plan-side-column">
              <section className="surface-card adjustment-card"><div className="card-heading"><div><span className="eyebrow">CÓMO SE ADAPTA</span><h3>Las reglas detrás del plan</h3></div><span className="card-heading-icon soft"><Icon name="spark" size={17} /></span></div><div className="adjustment-list"><AdaptationRow title="Nivel" value={profile.training.level === "absolute" ? "Inicio absoluto · menos ejercicios y 2 series" : profile.training.level === "beginner" ? "Principiante · técnica y control primero" : "Intermedio · hasta 3 series, si la técnica acompaña"} /><AdaptationRow title="Objetivo" value={strength ? "Fuerza · 6–10 repeticiones, esfuerzo moderado" : endurance ? "Resistencia · 12–15 repeticiones, ritmo controlado" : "Salud y técnica · 8–12 repeticiones"} /><AdaptationRow title="Equipo" value={equipment.length ? equipment.join(", ") : "Peso corporal"} /><AdaptationRow title="Carga" value="No se prescribe. Confirma el peso real y deja repeticiones en reserva." /><AdaptationRow title="Recuperación" value={profile.preferences.sleep === "poor" || profile.preferences.stress === "high" ? "Volumen reducido por sueño/estrés indicados" : `${exerciseRestLabel(profile.preferences.style)} · pausa entre series`} /></div></section>
              <div className="rpe-note"><span className="rpe-circle">RPE</span><div><b>Esfuerzo percibido</b><p>Apunta a 5–7/10 y deja 2–3 repeticiones en reserva. Si la técnica se degrada, no aumentes carga.</p></div></div>
            </aside>
          </div>
          <div className="plan-footer-note"><Icon name="shield" size={16} /><span>{SAFETY_NOTICE}</span></div>
        </>
      )}
    </>
  );
}

function exerciseRestLabel(style: Profile["preferences"]["style"]): string {
  if (style === "circuit") return "Circuito suave";
  if (style === "strengthMobility") return "Fuerza + movilidad";
  if (style === "split") return "Rutina dividida";
  return "Cuerpo completo";
}

function AdaptationRow({ title, value }: { title: string; value: string }) {
  return <div className="adaptation-row"><span>{title}</span><b>{value}</b></div>;
}

function equipmentLabel(id: EquipmentId): string {
  const item = EQUIPMENT_OPTIONS.find((option) => option.id === id);
  return item?.title ?? id;
}

function ExerciseLibraryPage({
  profile,
  query,
  setQuery,
  onOpen,
}: {
  profile: Profile;
  query: string;
  setQuery: (query: string) => void;
  onOpen: (exercise: Exercise) => void;
}) {
  const [filter, setFilter] = useState("Todos");
  const categories = ["Todos", ...Array.from(new Set(EXERCISES.map((exercise) => exercise.category)))];
  const visible = EXERCISES.filter((exercise) => {
    const matchesCategory = filter === "Todos" || exercise.category === filter;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || `${exercise.name} ${exercise.muscles} ${exercise.category} ${exercise.summary}`.toLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  });

  return (
    <>
      <PageHeading eyebrow="BIBLIOTECA" title="Aprende el movimiento." subtitle="Instrucciones breves, variantes y referencias públicas. Las demostraciones visuales son prototipos, no animaciones profesionales validadas." action={<span className="library-count"><Icon name="library" size={15} /> {EXERCISES.length} movimientos</span>} />
      <div className="library-toolbar"><div className="library-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Busca por nombre o zona del cuerpo" aria-label="Buscar ejercicios" /></div><div className="filter-chips">{categories.map((category) => <button key={category} className={`filter-chip${filter === category ? " active" : ""}`} type="button" onClick={() => setFilter(category)}>{category}</button>)}</div></div>
      <div className="library-grid">{visible.map((exercise, index) => <ExerciseCard key={exercise.id} exercise={exercise} index={index} profile={profile} onOpen={() => onOpen(exercise)} />)}</div>
      {visible.length === 0 && <div className="inline-empty">No encontramos ejercicios para esa búsqueda.</div>}
      <div className="library-rights-note"><Icon name="info" size={17} /><p><b>Uso responsable.</b> No se incluyen vídeos de terceros. La figura animada es una ilustración SVG original de demostración, pendiente de revisión profesional. Cada ficha identifica su fuente de técnica; consulta sus indicaciones y adapta el movimiento con una persona cualificada.</p></div>
      <section className="content-pending-panel"><div className="content-pending-heading"><div><span className="eyebrow">ANTES DE PUBLICAR</span><h3>Revisión profesional y licencias</h3></div><span className="review-status">PROTOTIPO · PENDIENTE</span></div><div className="pending-grid"><div><span>01</span><b>Técnica y contraindicaciones</b><p>Revisión individual por entrenador/a cualificado/a o fisioterapeuta aún pendiente. Ningún contenido se presenta como validado.</p></div><div><span>02</span><b>Animación y conteo</b><p>Figura SVG genérica. No representa con precisión cada ejercicio ni corrige técnica de forma automática.</p></div><div><span>03</span><b>Medios de terceros</b><p>Este MVP no usa fotos ni vídeos de terceros. Cualquier incorporación futura requiere permiso o licencia compatible.</p></div><div><span>04</span><b>Fuentes y reutilización</b><p>Las fichas registran entidad, enlace y fecha disponible. Revisar atribución y términos de reutilización antes de publicar comercialmente.</p></div></div></section>
    </>
  );
}

function ExerciseCard({ exercise, index, profile, onOpen }: { exercise: Exercise; index: number; profile: Profile; onOpen: () => void }) {
  const hasGear = exercise.equipmentAny.some((id) => id === "bodyweight" || profile.noEquipment || profile.equipment.some((item) => item.id === id && item.enabled));
  return (
    <article className="exercise-card">
      <div className={`exercise-card-art art-tone-${index % 4}`}><div className="exercise-card-number">{String(index + 1).padStart(2, "0")}</div><div className="exercise-art-figure"><CoachIllustration compact /></div><span className="exercise-card-category">{exercise.category}</span></div>
      <div className="exercise-card-content"><div className="exercise-card-title-row"><h3>{exercise.name}</h3><span className={`availability-dot${hasGear ? " available" : ""}`} title={hasGear ? "Compatible con peso corporal o equipo guardado" : "Revisa el equipo necesario"} /></div><p>{exercise.summary}</p><div className="exercise-card-meta"><span><Icon name="target" size={13} /> {exercise.muscles}</span><span><Icon name="dumbbell" size={13} /> {exercise.equipmentAny.map((id) => id === "bodyweight" ? "Peso corporal" : equipmentLabel(id)).join(" / ")}</span></div><button className="text-link exercise-learn-link" type="button" onClick={onOpen}>Ver técnica y fuentes <Icon name="arrow" size={14} /></button></div>
    </article>
  );
}

function RecordPage({ sessions, onLog, onStart, plan }: { sessions: SavedSession[]; onLog: () => void; onStart: () => void; plan: PlannedExercise[] }) {
  const recentEntries = sessions.slice(0, 4).flatMap((session) => session.entries.map((entry) => ({ ...entry, date: session.completedAt, title: session.title }))).slice(0, 8);
  return (
    <>
      <PageHeading eyebrow="REGISTRO DE ENTRENAMIENTO" title="Tus cargas, a tu manera." subtitle="Anota el equipo real, el peso confirmado, las series, las repeticiones y tu RPE." action={<button className="button button-dark" type="button" onClick={onLog}><Icon name="plus" size={16} /> Registrar ejercicio</button>} />
      <div className="record-highlight"><div className="record-highlight-icon"><Icon name="record" size={22} /></div><div><span className="eyebrow">SIN ADIVINAR PESOS</span><h2>Registra lo que realmente usaste.</h2><p>El plan nunca asigna una carga de forma automática. Confirma cada peso y detente si la técnica pierde calidad.</p></div><div className="record-actions"><button className="button button-dark" type="button" onClick={onLog}>Nuevo registro <Icon name="arrow" size={15} /></button><button className="button button-outline" type="button" disabled={plan.length === 0} onClick={onStart}><Icon name="play" size={14} /> Sesión guiada</button></div></div>
      <div className="record-columns"><section className="surface-card record-table-card"><div className="card-heading"><div><span className="eyebrow">ÚLTIMAS ENTRADAS</span><h3>Registro de ejercicios</h3></div><span className="card-heading-icon"><Icon name="dumbbell" size={17} /></span></div>{recentEntries.length === 0 ? <EmptyHistory onLog={onLog} label="Todavía no has añadido ejercicios." /> : <div className="record-table-wrap"><table className="record-table"><thead><tr><th>Ejercicio</th><th>Equipo / carga</th><th>Series × reps</th><th>RPE</th><th>Fecha</th></tr></thead><tbody>{recentEntries.map((entry, index) => <tr key={`${entry.date}-${entry.exercise}-${index}`}><td><b>{entry.exercise}</b><small>{entry.title}</small></td><td>{entry.equipmentType}<small>{entry.weightKg === null ? "Sin carga externa" : `${formatKg(entry.weightKg)} kg`}</small></td><td>{entry.sets} × {entry.reps}</td><td>{entry.rpe ? `${entry.rpe}/10` : "—"}</td><td>{formatShortDate(entry.date)}</td></tr>)}</tbody></table></div>}</section><section className="record-tip"><span className="tip-spark"><Icon name="shield" size={18} /></span><span className="eyebrow">RPE + RIR</span><h3>Una escala para conocerte.</h3><div className="rpe-scale"><span>1</span><div className="rpe-scale-bar"><i /></div><span>10</span></div><p><b>RPE 5–7:</b> esfuerzo moderado. Intenta acabar con unas 2–3 repeticiones en reserva. La técnica siempre tiene prioridad.</p><button className="text-link" type="button" onClick={onLog}>Añadir una nota de sesión <Icon name="arrow" size={14} /></button></section></div>
      <p className="content-safety-note"><Icon name="shield" size={15} /> {SAFETY_NOTICE}</p>
    </>
  );
}

function EmptyHistory({ onLog, label }: { onLog: () => void; label: string }) {
  return <div className="empty-history large-empty"><span className="empty-history-icon"><Icon name="record" size={19} /></span><p>{label}</p><button className="text-link" type="button" onClick={onLog}>Hacer primer registro <Icon name="arrow" size={14} /></button></div>;
}

function ProgressPage({ sessions, onLog }: { sessions: SavedSession[]; onLog: () => void }) {
  const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const entries = sessions.flatMap((session) => session.entries);
  const weightedEntries = entries.filter((entry) => entry.weightKg !== null && entry.weightKg > 0);
  const avgRpe = entries.filter((entry) => entry.rpe !== null).length
    ? (entries.reduce((sum, entry) => sum + (entry.rpe ?? 0), 0) / entries.filter((entry) => entry.rpe !== null).length).toFixed(1)
    : "—";
  const fourWeekData = weeklyCounts(sessions);
  return (
    <>
      <PageHeading eyebrow="TU HISTORIAL" title="El progreso también se registra." subtitle="Mira tus sesiones y cargas reales. Sin comparaciones ni promesas de resultados." action={<button className="button button-dark" type="button" onClick={onLog}><Icon name="plus" size={16} /> Añadir registro</button>} />
      <div className="progress-stats-grid"><StatCard label="Sesiones guardadas" value={String(sessions.length)} caption="Desde que empezaste a registrar" icon="calendar" accent /><StatCard label="Minutos registrados" value={String(totalMinutes)} caption="Tiempo total en tus sesiones" icon="clock" /><StatCard label="Ejercicios con carga" value={String(weightedEntries.length)} caption="Peso anotado por ti" icon="dumbbell" /><StatCard label="RPE medio" value={avgRpe} caption="Solo entradas con RPE indicado" icon="target" /></div>
      <div className="progress-main-grid"><section className="surface-card chart-card"><div className="card-heading"><div><span className="eyebrow">FRECUENCIA</span><h3>Sesiones por semana</h3></div><span className="chart-legend"><i /> Sesiones registradas</span></div><div className="weekly-chart">{fourWeekData.map((week, index) => <div className="chart-column" key={`${week.label}-${index}`}><div className="chart-bar-slot"><div className="chart-bar" style={{ height: `${Math.max(week.count === 0 ? 5 : 15, (week.count / Math.max(1, ...fourWeekData.map((item) => item.count))) * 100)}%` }}><span>{week.count || ""}</span></div></div><span className="chart-week-label">{week.label}</span></div>)}</div><p className="chart-caption">El gráfico refleja solo sesiones guardadas. No indica si una rutina es suficiente ni sustituye una valoración profesional.</p></section><section className="surface-card progress-note-card"><div className="card-heading"><div><span className="eyebrow">UNA MIRADA HONESTA</span><h3>Lo importante es lo repetible.</h3></div><span className="card-heading-icon soft"><Icon name="heart" size={18} /></span></div><p>Los registros te ayudan a recordar qué hiciste y cómo se sintió. Aumenta repeticiones o carga solo de forma gradual y nunca cuando la técnica se degrada.</p><div className="progress-note-rule"><Icon name="checkCircle" size={17} /><span>Registra también los días de descanso y las notas que te ayuden a ajustar la próxima sesión.</span></div><button className="button button-outline full-button" type="button" onClick={onLog}><Icon name="plus" size={15} /> Añadir una sesión</button></section></div>
      <section className="surface-card history-card"><div className="card-heading"><div><span className="eyebrow">SESIONES</span><h3>Tu recorrido</h3></div><span className="history-count">{sessions.length} total</span></div>{sessions.length === 0 ? <EmptyHistory onLog={onLog} label="Aquí aparecerán tus sesiones y notas." /> : <div className="session-history-list">{sessions.map((session) => <article className="session-history-item" key={session.id}><div className="history-date"><b>{formatShortDate(session.completedAt)}</b><span>{new Date(session.completedAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</span></div><div className="history-session-main"><b>{session.title}</b><span>{session.entries.map((entry) => entry.exercise).join(" · ")}</span>{session.note && <small>Nota: {session.note}</small>}</div><div className="history-session-stats"><span><Icon name="clock" size={14} /> {session.durationMinutes} min</span><span><Icon name="dumbbell" size={14} /> {session.entries.length} ejercicios</span></div></article>)}</div>}</section>
      <div className="measurement-note"><Icon name="shield" size={16} /><span>Las medidas corporales históricas no se recopilan en este MVP. Tu peso actual se guarda solo como dato de perfil y no se usa para juzgar tu avance.</span></div>
    </>
  );
}

function weeklyCounts(sessions: SavedSession[]): Array<{ label: string; count: number }> {
  const now = new Date();
  return [3, 2, 1, 0].map((weeksAgo) => {
    const start = new Date(now);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - weeksAgo * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const count = sessions.filter((session) => {
      const date = new Date(session.completedAt);
      return date >= start && date < end;
    }).length;
    return { label: weeksAgo === 0 ? "Esta sem." : `${weeksAgo} sem.`, count };
  });
}

function ProfilePage({ profile, hasProfile, safety, onEdit, onDelete }: { profile: Profile; hasProfile: boolean; safety: { blocking: string[]; cautions: string[] }; onEdit: () => void; onDelete: () => void }) {
  const equipment = profile.equipment.filter((item) => item.enabled);
  return (
    <>
      <PageHeading eyebrow="TU ESPACIO PERSONAL" title="Un perfil que cambia contigo." subtitle="Revisa tus datos, equipo y preferencias. Puedes editar o borrar todo cuando quieras." action={hasProfile ? <button className="button button-outline" type="button" onClick={onEdit}><Icon name="edit" size={15} /> Editar respuestas</button> : <button className="button button-dark" type="button" onClick={onEdit}>Completar perfil <Icon name="arrow" size={15} /></button>} />
      {!hasProfile ? <div className="empty-state-card"><div className="empty-state-art"><Icon name="user" size={25} /></div><span className="eyebrow">TU PERFIL</span><h2>Tus datos solo sirven para personalizar.</h2><p>Altura, peso, equipo, disponibilidad, preferencias y limitaciones se guardan en la base de datos local del proyecto.</p><button className="button button-dark" type="button" onClick={onEdit}>Crear perfil <Icon name="arrow" size={15} /></button></div> : <>
        <SafetyBanner blocking={safety.blocking} cautions={safety.cautions} />
        <div className="profile-top-grid"><section className="surface-card profile-card"><div className="profile-avatar-large"><Icon name="user" size={28} /></div><div className="profile-card-name"><span className="eyebrow">PERFIL ACTIVO</span><h2>Tu punto de partida</h2><p>{profile.training.level === "absolute" ? "Principiante absoluto" : profile.training.level === "beginner" ? "Principiante" : "Intermedio"} · {profile.basics.age || "—"} años · {profile.basics.language === "en" ? "English" : "Español"}</p></div><div className="profile-tags">{profile.training.goals.map((goal) => <span key={goal}>{goalLabel(goal)}</span>)}</div><div className="profile-divider" /><div className="profile-measure-grid"><div><small>Altura</small><b>{formatProfileHeight(profile)}</b></div><div><small>Peso corporal</small><b>{formatProfileWeight(profile)}</b></div><div><small>Días disponibles</small><b>{profile.availability.days} días / semana</b></div><div><small>Sesión máxima</small><b>{profile.availability.duration} min</b></div></div><div className="profile-info-strip"><Icon name="info" size={15} /><span>El género es opcional y no determina los ejercicios sugeridos.</span></div></section><BmiCard profile={profile} compact /></div>
        <div className="profile-detail-grid"><section className="surface-card equipment-profile-card"><div className="card-heading"><div><span className="eyebrow">INVENTARIO</span><h3>Equipo disponible</h3></div><button className="text-link" type="button" onClick={onEdit}>Editar <Icon name="arrow" size={14} /></button></div>{profile.noEquipment && <div className="no-equipment-tag"><Icon name="check" size={14} /> Sin material externo · peso corporal</div>}{equipment.length === 0 ? <p className="tiny-muted">No hay material seleccionado.</p> : <div className="equipment-profile-list">{equipment.map((item) => <EquipmentSummary key={item.id} item={item} units={profile.basics.units} />)}</div>}</section><section className="surface-card profile-preferences-card"><div className="card-heading"><div><span className="eyebrow">PREFERENCIAS</span><h3>Cómo te gusta entrenar</h3></div><span className="card-heading-icon soft"><Icon name="spark" size={17} /></span></div><div className="preference-summary"><div><span>Estilo</span><b>{styleLabel(profile.preferences.style)}</b></div><div><span>Feedback</span><b>{profile.preferences.feedback === "visual" ? "Visual" : profile.preferences.feedback === "audio" ? "Auditivo" : "Visual + auditivo"}</b></div><div><span>Entorno</span><b>{locationLabel(profile.availability.location)}</b></div><div><span>Recordatorio</span><b>{profile.preferences.reminders ? `Activado · ${profile.preferences.reminderTime}` : "Desactivado"}</b></div></div><p className="small-note">El recordatorio queda guardado como preferencia; las notificaciones push no están integradas en este prototipo.</p></section></div>
        <div className="privacy-panel"><div className="privacy-panel-icon"><Icon name="shield" size={19} /></div><div><span className="eyebrow">PRIVACIDAD</span><h3>Los datos de salud son opcionales.</h3><p>{profile.consentHealth ? "Has consentido guardar información de salud para adaptar la rutina. Puedes retirar el consentimiento borrando el perfil." : "No guardamos los datos de salud porque no diste consentimiento. Los campos de salud solo se conservan en esta sesión del navegador."} Los datos se almacenan en la base de datos de esta instalación.</p><div className="privacy-actions"><button className="button button-outline" type="button" onClick={onEdit}><Icon name="edit" size={15} /> Revisar consentimiento</button><button className="button button-danger-outline" type="button" onClick={onDelete}><Icon name="trash" size={15} /> Borrar perfil e historial</button></div></div></div>
      </>}
      <p className="content-safety-note"><Icon name="shield" size={15} /> {SAFETY_NOTICE}</p>
    </>
  );
}

function EquipmentSummary({ item, units }: { item: EquipmentItem; units: "metric" | "imperial" }) {
  const weights = [...item.weights, item.customWeight].filter(Boolean);
  return <div className="equipment-summary-row"><span className="equipment-summary-icon"><Icon name="dumbbell" size={16} /></span><div><b>{equipmentLabel(item.id)}</b><span>{item.id === "other" ? item.details || "Otro material" : item.kind || item.resistance || item.details || `${item.quantity || "1"} unidad(es)`}</span></div><div className="equipment-summary-weight">{item.unknownWeight ? "Peso por confirmar" : weights.length ? `${weights.join(" · ")} ${units === "imperial" ? "lb" : "kg"}` : item.id === "bodyweight" ? "Sin carga" : "—"}</div></div>;
}

function styleLabel(style: Profile["preferences"]["style"]): string {
  const labels: Record<Profile["preferences"]["style"], string> = { fullBody: "Cuerpo completo", split: "Dividido", circuit: "Circuito", strengthMobility: "Fuerza + movilidad" };
  return labels[style];
}
function locationLabel(location: string): string {
  if (location === "gym") return "Gimnasio";
  if (location === "outdoor") return "Exterior";
  return "Casa";
}
function formatKg(weight: number): string {
  return Math.round(weight * 10) / 10 + "";
}
function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remaining = Math.max(0, seconds % 60).toString().padStart(2, "0");
  return `${mins}:${remaining}`;
}

function SessionPage({
  session,
  setSession,
  profile,
  onCompleteSet,
  onSkip,
  onRepeat,
  onExit,
  audioEnabled,
  setAudioEnabled,
  captionsEnabled,
  setCaptionsEnabled,
  speed,
  setSpeed,
}: {
  session: SessionProgress | null;
  setSession: (session: SessionProgress | null) => void;
  profile: Profile;
  onCompleteSet: () => void;
  onSkip: () => void;
  onRepeat: () => void;
  onExit: () => void;
  audioEnabled: boolean;
  setAudioEnabled: (enabled: boolean) => void;
  captionsEnabled: boolean;
  setCaptionsEnabled: (enabled: boolean) => void;
  speed: number;
  setSpeed: (speed: number) => void;
}) {
  if (!session) return <div className="empty-state-card session-empty"><div className="empty-state-art"><Icon name="play" size={24} /></div><span className="eyebrow">SESIÓN GUIADA</span><h2>No hay una sesión activa.</h2><p>Genera una rutina desde tu perfil antes de iniciar una sesión personalizada.</p><button className="button button-dark" type="button" onClick={onExit}>Volver a mi rutina <Icon name="arrow" size={15} /></button></div>;
  const exercise = session.plan[session.index];
  if (!exercise) return null;
  const progressPercent = ((session.index + session.setIndex / exercise.sets) / session.plan.length) * 100;
  const unit = profile.basics.units === "imperial" ? "lb" : "kg";
  const voiceText = session.resting ? `Descanso. Quedan ${session.restRemaining} segundos.` : `${exercise.name}. ${exercise.variant}. Serie ${session.setIndex + 1} de ${exercise.sets}.`;

  return (
    <>
      <div className="session-topbar"><button className="session-back" type="button" onClick={onExit}><Icon name="chevron" size={16} /> Salir de la sesión</button><div className="session-live"><span className="live-dot" /> SESIÓN EN CURSO</div><div className="session-clock"><Icon name="clock" size={15} /> {formatClock(session.elapsedSeconds)}</div></div>
      <div className="session-progress-track"><div style={{ width: `${Math.min(100, progressPercent)}%` }} /></div>
      <div className="session-layout"><section className="session-coach-panel"><div className="session-coach-header"><div><span className="eyebrow">EJERCICIO {String(session.index + 1).padStart(2, "0")} / {String(session.plan.length).padStart(2, "0")}</span><h1>{session.resting ? "Tómate tu pausa." : exercise.name}</h1><p>{session.resting ? "Respira, suelta los hombros y reanuda solo cuando te sientas listo." : exercise.variant}</p></div><span className="session-category">{exercise.category}</span></div>
          <div className={`session-motion${session.resting ? " resting-motion" : ""}`}><CoachIllustration angle="front" speed={speed} /><div className="motion-overlay-chip">{session.resting ? <><Icon name="clock" size={14} /> Descanso</> : <><span className="live-dot" /> Figura animada · prototipo</>}</div>{session.resting && <div className="rest-countdown">{formatClock(session.restRemaining)}</div>}</div>
          {captionsEnabled && <div className="session-caption" aria-live="polite"><Icon name="captions" size={15} /><span>{voiceText}</span></div>}
          <div className="session-controls"><button className={`session-tool${audioEnabled ? " active" : ""}`} type="button" onClick={() => setAudioEnabled(!audioEnabled)} aria-pressed={audioEnabled}><Icon name="volume" size={16} /> Audio {audioEnabled ? "activo" : "inactivo"}</button><button className={`session-tool${captionsEnabled ? " active" : ""}`} type="button" onClick={() => setCaptionsEnabled(!captionsEnabled)} aria-pressed={captionsEnabled}><Icon name="captions" size={16} /> Subtítulos</button><label className="speed-control">Velocidad <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={0.75}>0,75×</option><option value={1}>1×</option><option value={1.25}>1,25×</option><option value={1.5}>1,5×</option></select></label></div>
        </section>
        <aside className="session-instructions"><div className="session-set-head"><div><span className="eyebrow">TU SERIE</span><h2>{session.resting ? "Descanso" : `Serie ${session.setIndex + 1} de ${exercise.sets}`}</h2></div><div className="set-count-badge">{session.resting ? `${session.restRemaining}s` : `${exercise.reps} reps`}</div></div>
          {!session.resting ? <>
            <div className="rep-counter"><span>Repeticiones realizadas</span><div><button type="button" aria-label="Restar repetición" onClick={() => setSession({ ...session, repCount: Math.max(0, session.repCount - 1) })}><Icon name="minus" size={17} /></button><strong>{session.repCount}</strong><button type="button" aria-label="Sumar repetición" onClick={() => setSession({ ...session, repCount: Math.min(99, session.repCount + 1) })}><Icon name="plus" size={17} /></button></div><small>Cuenta cada repetición solo si mantienes el control.</small></div>
            <div className="session-load-fields"><label className="form-field"><span className="field-label">Equipo utilizado</span><select value={session.currentEquipment} onChange={(event) => setSession({ ...session, currentEquipment: event.target.value })}><option>Peso corporal</option><option>Mancuernas</option><option>Barra</option><option>Kettlebell</option><option>Banda elástica</option><option>Máquina</option><option>Otro</option></select></label><label className="form-field"><span className="field-label">Carga real usada ({unit})</span><input type="number" min="0" step="0.5" value={session.currentLoad} onChange={(event) => setSession({ ...session, currentLoad: event.target.value })} placeholder="Déjalo vacío si no aplica" /></label><label className="form-field"><span className="field-label">Esfuerzo percibido · RPE</span><select value={session.currentRpe} onChange={(event) => setSession({ ...session, currentRpe: event.target.value })}><option value="">Aún no lo sé</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} / 10</option>)}</select></label></div>
            <div className="session-load-note"><Icon name="info" size={15} /> {exercise.loadGuidance}</div>
            <div className="session-instruction-steps"><span className="eyebrow">CLAVES DE TÉCNICA</span>{exercise.steps.slice(0, 3).map((step, index) => <div className="session-step" key={step}><span>{index + 1}</span><p>{step}</p></div>)}</div>
          </> : <div className="rest-panel"><div className="rest-ring"><strong>{session.restRemaining}</strong><small>seg</small></div><p>El descanso se puede saltar cuando estés listo. No intentes recuperar el tiempo a costa de la técnica.</p><button className="button button-outline full-button" type="button" onClick={() => setSession({ ...session, resting: false, restRemaining: 0 })}>Terminar descanso</button></div>}
          <div className="session-main-controls"><button className="button button-outline" type="button" onClick={() => setSession({ ...session, paused: !session.paused })}><Icon name={session.paused ? "play" : "pause"} size={15} /> {session.paused ? "Reanudar" : "Pausar"}</button><button className="button button-lime" type="button" disabled={session.saving} onClick={onCompleteSet}>{session.resting ? "Continuar" : session.setIndex + 1 >= exercise.sets && session.index + 1 >= session.plan.length ? "Finalizar sesión" : "Completar serie"} <Icon name="arrow" size={15} /></button></div>
          <div className="session-secondary-controls"><button type="button" onClick={onRepeat}><Icon name="repeat" size={14} /> Repetir ejercicio</button><button type="button" onClick={onSkip}><Icon name="skip" size={14} /> Saltar</button></div>
        </aside></div>
      <p className="session-disclaimer"><Icon name="shield" size={15} /> {SAFETY_NOTICE}</p>
    </>
  );
}

function ExerciseDetailModal({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const [angle, setAngle] = useState<"front" | "side">("front");
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="exercise-modal-title"><div className="modal-topline"><div><span className="eyebrow">{exercise.category} · {exercise.muscles}</span><h2 id="exercise-modal-title">{exercise.name}</h2></div><button className="icon-button" type="button" aria-label="Cerrar" onClick={onClose}><Icon name="close" size={18} /></button></div><div className="detail-modal-layout"><div className="detail-visual"><CoachIllustration angle={angle} /><div className="angle-switch"><button type="button" className={angle === "front" ? "active" : ""} onClick={() => setAngle("front")}>Vista frontal</button><button type="button" className={angle === "side" ? "active" : ""} onClick={() => setAngle("side")}>Vista lateral</button></div><span className="prototype-caption">Prototipo visual original · no revisado profesionalmente</span></div><div className="detail-copy"><p className="exercise-summary-large">{exercise.summary}</p><div className="detail-subsection"><h3>Posición inicial</h3><p>{exercise.start}</p></div><div className="detail-subsection"><h3>Pasos</h3><ol>{exercise.steps.map((step) => <li key={step}>{step}</li>)}</ol></div><div className="detail-breathing"><span className="breath-icon">↗</span><div><b>Respiración</b><p>{exercise.breathing}</p></div></div></div></div><div className="detail-tip-grid"><div><h3>Errores frecuentes</h3><ul>{exercise.commonErrors.map((error) => <li key={error}>{error}</li>)}</ul></div><div><h3>Hazlo más fácil</h3><p>{exercise.easier}</p><h3>Progresión</h3><p>{exercise.harder}</p></div><div className="detail-warning"><h3><Icon name="shield" size={15} /> Avisos</h3><p>{exercise.warning}</p></div></div><div className="source-list"><span className="eyebrow">FUENTES Y LICENCIAS</span>{exercise.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><span><b>{source.entity}</b><small>{source.title} · {source.date}</small></span><Icon name="external" size={15} /></a>)}<p>Instrucciones resumidas para uso educativo. No se reproduce vídeo ni material visual de las fuentes.</p></div></section>
    </div>
  );
}

function LogModal({ profile, onClose, onSave }: { profile: Profile; onClose: () => void; onSave: (form: ManualLogForm) => void }) {
  const [form, setForm] = useState<ManualLogForm>({ title: "Entrenamiento libre", exercise: "", equipmentType: "Peso corporal", weight: "", reps: "10", sets: "2", rpe: "", duration: "20", note: "" });
  const update = (key: keyof ManualLogForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="log-modal" role="dialog" aria-modal="true" aria-labelledby="log-modal-title"><div className="modal-topline"><div><span className="eyebrow">REGISTRO MANUAL</span><h2 id="log-modal-title">¿Qué hiciste hoy?</h2></div><button className="icon-button" type="button" aria-label="Cerrar" onClick={onClose}><Icon name="close" size={18} /></button></div><p className="modal-intro">Anota lo que realmente usaste. El peso no se completa automáticamente.</p><div className="form-grid"><Field label="Nombre de la sesión"><input value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={120} /></Field><Field label="Duración (min)"><input type="number" min="0" max="360" value={form.duration} onChange={(event) => update("duration", event.target.value)} /></Field><Field label="Ejercicio" wide><select value={form.exercise} onChange={(event) => update("exercise", event.target.value)}><option value="">Selecciona un ejercicio</option>{EXERCISES.map((exercise) => <option key={exercise.id} value={exercise.name}>{exercise.name}</option>)}</select><input className="other-exercise-input" value={form.exercise && EXERCISES.some((exercise) => exercise.name === form.exercise) ? "" : form.exercise} onChange={(event) => update("exercise", event.target.value)} placeholder="O escribe un ejercicio no listado" /></Field><Field label="Tipo de equipo"><select value={form.equipmentType} onChange={(event) => update("equipmentType", event.target.value)}><option>Peso corporal</option><option>Mancuernas</option><option>Barra</option><option>Kettlebell</option><option>Banda elástica</option><option>Máquina</option><option>Otro</option></select></Field><Field label={`Peso real (${profile.basics.units === "imperial" ? "lb" : "kg"})`} hint="Vacío si no hubo carga externa"><input type="number" min="0" max="500" step="0.5" value={form.weight} onChange={(event) => update("weight", event.target.value)} placeholder="—" /></Field><Field label="Repeticiones por serie"><input type="number" min="0" max="1000" value={form.reps} onChange={(event) => update("reps", event.target.value)} /></Field><Field label="Series"><input type="number" min="1" max="50" value={form.sets} onChange={(event) => update("sets", event.target.value)} /></Field><Field label="RPE · opcional"><select value={form.rpe} onChange={(event) => update("rpe", event.target.value)}><option value="">No registrado</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} / 10</option>)}</select></Field><Field label="Nota personal · opcional" wide><textarea rows={3} maxLength={500} value={form.note} onChange={(event) => update("note", event.target.value)} placeholder="¿Cómo se sintió la sesión?" /></Field></div><div className="modal-footer"><span><Icon name="shield" size={14} /> Datos guardados en esta instalación</span><div><button className="button button-outline" type="button" onClick={onClose}>Cancelar</button><button className="button button-dark" type="button" onClick={() => onSave(form)}>Guardar registro <Icon name="check" size={15} /></button></div></div></section></div>
  );
}

function EquipmentDetails({
  item,
  units,
  onChange,
}: {
  item: EquipmentItem;
  units: "metric" | "imperial";
  onChange: (patch: Partial<EquipmentItem>) => void;
}) {
  const option = EQUIPMENT_OPTIONS.find((equipment) => equipment.id === item.id);
  const imperialOptions = ["2.5", "5", "10", "15", "20", "25", "30", "35", "40", "50"];
  const baseWeightOptions = units === "imperial" ? imperialOptions : option?.weightOptions ?? [];
  const weightOptions = Array.from(new Set([...baseWeightOptions, ...item.weights])).sort((left, right) => Number(left) - Number(right));
  const unitLabel = units === "imperial" ? "lb" : "kg";
  const toggleWeight = (weight: string) => {
    const next = item.weights.includes(weight) ? item.weights.filter((value) => value !== weight) : [...item.weights, weight];
    onChange({ weights: next });
  };
  if (["dumbbells", "bar", "kettlebells"].includes(item.id)) {
    return <div className="equipment-details"><div className="equipment-detail-fields"><label className="equipment-small-field"><span>{item.id === "dumbbells" ? "Pares / unidades" : item.id === "kettlebells" ? "Unidades" : "Unidades"}</span><input type="number" min="1" max="30" value={item.quantity} onChange={(event) => onChange({ quantity: event.target.value })} /></label>{item.id === "bar" && <label className="equipment-small-field"><span>Tipo de barra</span><select value={item.kind} onChange={(event) => onChange({ kind: event.target.value })}><option value="">Elige tipo</option><option>Recta</option><option>Z</option><option>Olímpica</option></select></label>}</div><><span className="field-label weight-select-title">{item.id === "bar" ? `Pesos de discos disponibles (${unitLabel})` : `Pesos disponibles (${unitLabel})`}</span><div className="weight-chips">{weightOptions.map((weight) => <button key={weight} className={`weight-chip${item.weights.includes(weight) ? " selected" : ""}`} type="button" onClick={() => toggleWeight(weight)}>{weight}</button>)}</div></><div className="equipment-detail-fields"><label className="equipment-small-field"><span>{item.id === "bar" ? `Discos adicionales (${unitLabel})` : `Otro peso (${unitLabel})`}</span><input type="number" min="0" step="0.5" value={item.customWeight} onChange={(event) => onChange({ customWeight: event.target.value })} placeholder="Añadir" /></label><label className="unknown-weight-toggle"><input type="checkbox" checked={item.unknownWeight} onChange={(event) => onChange({ unknownWeight: event.target.checked })} /><span>No sé qué peso tengo</span></label></div></div>;
  }
  if (item.id === "bands") {
    return <div className="equipment-details equipment-detail-fields"><label className="equipment-small-field"><span>Tipo de banda</span><select value={item.kind} onChange={(event) => onChange({ kind: event.target.value })}><option value="">Elige tipo</option><option>Mini band</option><option>Banda larga</option><option>Con asas</option><option>Otro tipo</option></select></label><label className="equipment-small-field"><span>Resistencia</span><select value={item.resistance} onChange={(event) => onChange({ resistance: event.target.value })}><option value="">No lo sé</option><option>Muy ligera</option><option>Ligera</option><option>Media</option><option>Fuerte</option><option>Extra fuerte</option></select></label><label className="equipment-small-field"><span>Cantidad</span><input type="number" min="1" max="50" value={item.quantity} onChange={(event) => onChange({ quantity: event.target.value })} /></label></div>;
  }
  if (["machines", "other"].includes(item.id)) {
    return <div className="equipment-details equipment-detail-fields"><label className="equipment-small-field equipment-wide-field"><span>{item.id === "other" ? "Describe el material" : "Tipo de máquina / estación"}</span><input value={item.details} onChange={(event) => onChange({ details: event.target.value })} placeholder={item.id === "other" ? "Ej.: saco de arena" : "Ej.: polea, multipower, estación"} /></label><label className="equipment-small-field"><span>Cantidad</span><input type="number" min="1" max="50" value={item.quantity} onChange={(event) => onChange({ quantity: event.target.value })} /></label><label className="equipment-small-field"><span>Peso / resistencia ({unitLabel})</span><input type="number" min="0" step="0.5" value={item.customWeight} onChange={(event) => onChange({ customWeight: event.target.value })} placeholder="Si aplica" /></label><label className="unknown-weight-toggle"><input type="checkbox" checked={item.unknownWeight} onChange={(event) => onChange({ unknownWeight: event.target.checked })} /><span>No sé el peso</span></label></div>;
  }
  if (item.id === "pullup" || item.id === "trx" || item.id === "ball" || item.id === "mat" || item.id === "step" || item.id === "bench") {
    return <div className="equipment-details equipment-detail-fields"><label className="equipment-small-field"><span>Cantidad</span><input type="number" min="1" max="50" value={item.quantity} onChange={(event) => onChange({ quantity: event.target.value })} /></label><label className="equipment-small-field equipment-wide-field"><span>Detalle opcional</span><input value={item.details} onChange={(event) => onChange({ details: event.target.value })} placeholder={item.id === "bench" ? "Ej.: plano, ajustable" : item.id === "pullup" ? "Ej.: pared, puerta" : "Añade detalles"} /></label></div>;
  }
  return <div className="equipment-details"><p className="field-hint">{option?.note}</p></div>;
}

function OnboardingWizard({
  profile,
  setProfile,
  step,
  setStep,
  error,
  setError,
  saving,
  onClose,
  onSave,
}: {
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
  step: number;
  setStep: (step: number) => void;
  error: string;
  setError: (error: string) => void;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  const patchBasics = (key: keyof Profile["basics"], value: string | boolean) => setProfile((current) => ({ ...current, basics: { ...current.basics, [key]: value } as Profile["basics"] }));
  const patchTraining = (key: keyof Profile["training"], value: string | boolean | Goal[] | Profile["training"]["skills"]) => setProfile((current) => ({ ...current, training: { ...current.training, [key]: value } as Profile["training"] }));
  const patchAvailability = (key: keyof Profile["availability"], value: string | boolean) => setProfile((current) => ({ ...current, availability: { ...current.availability, [key]: value } as Profile["availability"] }));
  const patchHealth = (key: keyof Profile["health"], value: string | boolean | string[]) => setProfile((current) => ({ ...current, health: { ...current.health, [key]: value } as Profile["health"] }));
  const patchPreferences = (key: keyof Profile["preferences"], value: string | boolean | string[]) => setProfile((current) => ({ ...current, preferences: { ...current.preferences, [key]: value } as Profile["preferences"] }));
  const patchEquipment = (id: EquipmentId, patch: Partial<EquipmentItem>) => setProfile((current) => ({ ...current, equipmentAnswered: true, noEquipment: false, equipment: current.equipment.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  const toggleEquipment = (id: EquipmentId) => setProfile((current) => ({ ...current, equipmentAnswered: true, noEquipment: false, equipment: current.equipment.map((item) => item.id === id ? { ...item, enabled: !item.enabled } : item) }));
  const toggleGoal = (goal: Goal) => patchTraining("goals", profile.training.goals.includes(goal) ? profile.training.goals.filter((item) => item !== goal) : [...profile.training.goals, goal]);
  const togglePain = (area: string) => patchHealth("painAreas", profile.health.painAreas.includes(area) ? profile.health.painAreas.filter((item) => item !== area) : [...profile.health.painAreas, area]);
  const toggleAccessibility = (value: string) => patchPreferences("accessibility", profile.preferences.accessibility.includes(value) ? profile.preferences.accessibility.filter((item) => item !== value) : [...profile.preferences.accessibility, value]);
  const chooseNoEquipment = (checked: boolean) => setProfile((current) => ({ ...current, equipmentAnswered: true, noEquipment: checked, equipment: current.equipment.map((item) => ({ ...item, enabled: checked ? item.id === "bodyweight" : item.id === "bodyweight" ? false : item.enabled })) }));
  const changeUnits = (units: "metric" | "imperial") => {
    if (profile.basics.units === units) return;
    const factor = units === "imperial" ? 2.20462262 : 0.45359237;
    const convert = (value: string) => {
      const numeric = Number(value);
      return value && Number.isFinite(numeric) ? String(Math.round(numeric * factor * 10) / 10) : value;
    };
    const convertedEquipment = profile.equipment.map((item) => ({
      ...item,
      weights: item.weights.map(convert),
      customWeight: convert(item.customWeight),
    }));
    if (units === "imperial") {
      const cm = Number(profile.basics.heightCm);
      const kg = Number(profile.basics.weightKg);
      const totalInches = Number.isFinite(cm) && cm > 0 ? cm / 2.54 : 0;
      let feet = totalInches ? Math.floor(totalInches / 12) : 0;
      let inches = totalInches ? Math.round((totalInches - feet * 12) * 10) / 10 : 0;
      if (inches >= 12) { feet += 1; inches = 0; }
      setProfile((current) => ({ ...current, equipment: convertedEquipment, basics: { ...current.basics, units, heightFeet: totalInches ? String(feet) : "", heightInches: totalInches ? String(inches) : "", weightLb: Number.isFinite(kg) && kg > 0 ? String(Math.round(kg / 0.45359237 * 10) / 10) : current.basics.weightLb } }));
    } else {
      const feet = Number(profile.basics.heightFeet);
      const inches = Number(profile.basics.heightInches || 0);
      const lbs = Number(profile.basics.weightLb);
      const cm = Number.isFinite(feet) && feet > 0 ? (feet * 12 + (Number.isFinite(inches) ? inches : 0)) * 2.54 : 0;
      setProfile((current) => ({ ...current, equipment: convertedEquipment, basics: { ...current.basics, units, heightCm: cm ? String(Math.round(cm)) : "", weightKg: Number.isFinite(lbs) && lbs > 0 ? String(Math.round(lbs * 0.45359237 * 10) / 10) : current.basics.weightKg } }));
    }
  };

  const next = () => {
    setError("");
    if (step === 0) {
      const age = Number(profile.basics.age);
      const height = getHeightCm(profile);
      const weight = getWeightKg(profile);
      if (!Number.isFinite(age) || age < 13 || age > 110) return setError("Indica una edad entre 13 y 110 años.");
      if (!height || height < 90 || height > 240) return setError("Revisa la altura. Debe estar entre 90 y 240 cm (o su equivalente imperial).");
      if (!weight || weight < 25 || weight > 400) return setError("Revisa el peso. Debe estar entre 25 y 400 kg (o su equivalente imperial).");
    }
    if (step === 1 && !profile.equipmentAnswered) return setError("Elige el material que tienes o marca “No tengo material”.");
    if (step === 2) {
      if (profile.training.goals.length === 0) return setError("Selecciona al menos un objetivo.");
      if (!Number.isInteger(Number(profile.availability.days)) || Number(profile.availability.days) < 1 || Number(profile.availability.days) > 7) return setError("Elige entre 1 y 7 días por semana.");
      if (!profile.availability.duration) return setError("Elige una duración máxima por sesión.");
    }
    if (step < 4) setStep(step + 1);
    else onSave();
  };

  const back = () => { setError(""); setStep(Math.max(0, step - 1)); };
  const title = ["Tu punto de partida", "Tu equipo real", "Tu experiencia y tiempo", "Salud y limitaciones", "Tu forma de entrenar"][step];
  const descriptions = ["Unos datos básicos nos ayudan a no adivinar.", "Elige las herramientas que tienes de verdad.", "Tu rutina se ajustará a tu nivel y disponibilidad.", "Cuéntanos lo que quieras; la seguridad va primero.", "Ajusta el feedback, accesibilidad y privacidad."];

  return (
    <div className="modal-backdrop onboarding-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="onboarding-modal" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><header className="onboarding-header"><div className="brand-mark compact-brand"><span className="brand-glyph"><i /><i /><i /></span><span>casa<span className="brand-dot">.</span>fuerte</span></div><button className="icon-button" type="button" aria-label="Cerrar cuestionario" onClick={onClose}><Icon name="close" size={18} /></button></header><div className="wizard-progress-row"><div><span className="eyebrow">PASO {String(step + 1).padStart(2, "0")} DE 05</span><h2 id="onboarding-title">{title}</h2><p>{descriptions[step]}</p></div><div className="wizard-step-dots" aria-label={`Paso ${step + 1} de 5`}>{Array.from({ length: 5 }, (_, index) => <i key={index} className={index <= step ? "complete" : ""} />)}</div></div><div className="wizard-content">
      {step === 0 && <div className="wizard-section"><div className="form-grid"><Field label="Edad · obligatoria" hint="No generamos una rutina hasta tener tu edad."><input type="number" min="13" max="110" value={profile.basics.age} onChange={(event) => patchBasics("age", event.target.value)} placeholder="Ej.: 28" /></Field><Field label="Sexo o género · opcional" hint="No determina ejercicios ni cargas."><select value={profile.basics.gender} onChange={(event) => patchBasics("gender", event.target.value)}><option value="">Prefiero no indicarlo</option><option>Mujer</option><option>Hombre</option><option>No binario</option><option>Prefiero describirlo</option></select></Field><Field label="Unidades"><select value={profile.basics.units} onChange={(event) => changeUnits(event.target.value as "metric" | "imperial")}><option value="metric">Métricas · kg / cm</option><option value="imperial">Imperiales · lb / ft</option></select></Field><Field label="Idioma"><select value={profile.basics.language} onChange={(event) => patchBasics("language", event.target.value)}><option value="es">Español</option><option value="en">English</option></select></Field>{profile.basics.units === "metric" ? <><Field label="Altura · cm"><input type="number" min="90" max="240" value={profile.basics.heightCm} onChange={(event) => patchBasics("heightCm", event.target.value)} placeholder="Ej.: 168" /></Field><Field label="Peso corporal · kg"><input type="number" min="25" max="400" step="0.1" value={profile.basics.weightKg} onChange={(event) => patchBasics("weightKg", event.target.value)} placeholder="Ej.: 68" /></Field></> : <><Field label="Altura · pies"><input type="number" min="3" max="8" value={profile.basics.heightFeet} onChange={(event) => patchBasics("heightFeet", event.target.value)} placeholder="Ej.: 5" /></Field><Field label="Altura · pulgadas"><input type="number" min="0" max="11" value={profile.basics.heightInches} onChange={(event) => patchBasics("heightInches", event.target.value)} placeholder="Ej.: 6" /></Field><Field label="Peso corporal · lb"><input type="number" min="55" max="880" step="0.1" value={profile.basics.weightLb} onChange={(event) => patchBasics("weightLb", event.target.value)} placeholder="Ej.: 150" /></Field></>}</div><div className="bmi-preview-box"><div className="bmi-preview-top"><div><span className="eyebrow">IMC / BMI</span><b>{profile.basics.hideBmi ? "Resultado oculto" : getBmi(profile) ? getBmi(profile)!.toFixed(1) : "Se calcula al completar los datos"}</b></div><CheckRow compact label="Prefiero no ver mi IMC" checked={profile.basics.hideBmi} onChange={(checked) => patchBasics("hideBmi", checked)} /></div>{!profile.basics.hideBmi && getBmi(profile) && <span className="bmi-category-label">{getBmiCategory(getBmi(profile)!, Number(profile.basics.age || 0))}</span>}<p>{BMI_NOTICE}</p></div></div>}
      {step === 1 && <div className="wizard-section equipment-step"><div className="equipment-choice-banner"><div><span className="eyebrow">EMPIEZA CON LO QUE TIENES</span><b>¿No tienes material o no sabes el peso?</b><p>Podemos mostrar movimientos con peso corporal. No se inventarán cargas.</p></div><button className={`no-equipment-button${profile.noEquipment ? " selected" : ""}`} type="button" onClick={() => chooseNoEquipment(!profile.noEquipment)}><span>{profile.noEquipment ? <Icon name="check" size={15} /> : <Icon name="plus" size={15} />}</span>{profile.noEquipment ? "Sin material seleccionado" : "No tengo material"}</button></div><div className="equipment-grid">{EQUIPMENT_OPTIONS.map((option) => { const item = profile.equipment.find((entry) => entry.id === option.id)!; return <article className={`equipment-card${item.enabled ? " enabled" : ""}${profile.noEquipment && item.id !== "bodyweight" ? " disabled-by-none" : ""}`} key={option.id}><label className="equipment-card-head"><input type="checkbox" checked={item.enabled} disabled={profile.noEquipment && item.id !== "bodyweight"} onChange={() => toggleEquipment(item.id)} /><span className="equipment-checkbox"><Icon name="check" size={13} /></span><span className="equipment-card-title"><b>{option.title}</b><small>{option.note}</small></span><span className="equipment-check-dot" /></label>{item.enabled && <EquipmentDetails item={item} units={profile.basics.units} onChange={(patch) => patchEquipment(item.id, patch)} />}</article>; })}</div><p className="equipment-privacy-hint"><Icon name="info" size={15} /> Peso corporal siempre disponible. Si desconoces una carga, selecciónalo en el material correspondiente y usa solo movimientos sin peso hasta confirmarla.</p></div>}
      {step === 2 && <div className="wizard-section"><div className="form-grid"><Field label="Tiempo entrenando · meses"><input type="number" min="0" max="720" value={profile.training.months} onChange={(event) => patchTraining("months", event.target.value)} placeholder="Ej.: 0" /></Field><Field label="Nivel autopercibido"><select value={profile.training.level} onChange={(event) => patchTraining("level", event.target.value)}><option value="absolute">Principiante absoluto</option><option value="beginner">Principiante</option><option value="intermediate">Intermedio</option></select></Field><div className="form-field form-field-wide"><span className="field-label">¿Te resulta familiar la técnica básica?</span><div className="skill-grid">{(["squat", "hinge", "press", "row"] as const).map((skill) => <label className="skill-row" key={skill}><span>{skill === "squat" ? "Sentadilla" : skill === "hinge" ? "Peso muerto / bisagra" : skill === "press" ? "Press" : "Remo"}</span><select value={profile.training.skills[skill]} onChange={(event) => patchTraining("skills", { ...profile.training.skills, [skill]: event.target.value })}><option value="yes">Sí</option><option value="no">No</option><option value="unsure">No estoy seguro/a</option></select></label>)}</div></div><CheckRow label="He tenido entrenador/a o he visto tutoriales" description="Opcional; no damos por validada la técnica por haberlos visto." checked={profile.training.coachedBefore} onChange={(checked) => patchTraining("coachedBefore", checked)} /><div className="form-field form-field-wide"><span className="field-label">Objetivos · puedes elegir varios</span><div className="goal-grid">{([{ id: "technique", title: "Aprender técnica", text: "Practicar los movimientos con calma." }, { id: "strength", title: "Ganar fuerza", text: "Progresar sin sacrificar la forma." }, { id: "muscle", title: "Ganar masa muscular", text: "Construir constancia y volumen." }, { id: "endurance", title: "Mejorar resistencia", text: "Mantener un esfuerzo controlado." }, { id: "weight", title: "Perder grasa o mantener peso", text: "Sin juicios ni metas garantizadas." }, { id: "health", title: "Salud y movilidad", text: "Fuerza básica y movimiento cómodo." }, { id: "sport", title: "Prepararme para otro deporte", text: "Añade el deporte que practicas." }] as Array<{ id: Goal; title: string; text: string }>).map((goal) => <CheckRow key={goal.id} label={goal.title} description={goal.text} checked={profile.training.goals.includes(goal.id)} onChange={() => toggleGoal(goal.id)} />)}</div></div>{profile.training.goals.includes("sport") && <Field label="¿Para qué deporte?" wide><input value={profile.training.sport} onChange={(event) => patchTraining("sport", event.target.value)} placeholder="Ej.: senderismo, tenis" /></Field>}<div className="wizard-divider" /><Field label="Días disponibles por semana"><select value={profile.availability.days} onChange={(event) => patchAvailability("days", event.target.value)}>{Array.from({ length: 7 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? "día" : "días"}</option>)}</select></Field><Field label="Duración máxima por sesión"><select value={profile.availability.duration} onChange={(event) => patchAvailability("duration", event.target.value)}>{[15, 20, 30, 45, 60].map((duration) => <option key={duration} value={duration}>{duration} minutos</option>)}</select></Field><Field label="Hora preferida"><select value={profile.availability.time} onChange={(event) => patchAvailability("time", event.target.value)}><option value="morning">Mañana</option><option value="afternoon">Tarde</option><option value="evening">Noche</option><option value="flexible">Me da igual</option></select></Field><Field label="Lugar habitual"><select value={profile.availability.location} onChange={(event) => patchAvailability("location", event.target.value)}><option value="home">Casa</option><option value="gym">Gimnasio</option><option value="outdoor">Exterior</option></select></Field><Field label="Espacio disponible · opcional"><input value={profile.availability.space} onChange={(event) => patchAvailability("space", event.target.value)} placeholder="Ej.: una esterilla de espacio" /></Field><Field label="Suelo · opcional"><input value={profile.availability.floor} onChange={(event) => patchAvailability("floor", event.target.value)} placeholder="Ej.: baldosa, alfombra" /></Field><CheckRow label="Tengo banco, silla firme o superficie estable" description="Ayuda con ejercicios sentados y apoyados." checked={profile.availability.supportSurface} onChange={(checked) => patchAvailability("supportSurface", checked)} /></div></div>}
      {step === 3 && <div className="wizard-section health-step"><div className="health-intro"><span className="health-intro-icon"><Icon name="shield" size={18} /></span><div><b>Lo que compartas se usa para priorizar seguridad.</b><p>Este cuestionario no diagnostica. Puedes dejar campos opcionales en blanco; las respuestas que indiquen riesgo pausarán las rutinas automáticas.</p></div></div><div className="health-question-grid"><CheckRow label="Tengo una lesión actual o en recuperación" description="Indica zona y antigüedad si quieres." checked={profile.health.currentInjury} onChange={(checked) => patchHealth("currentInjury", checked)} /><CheckRow label="Tengo dolor articular o muscular frecuente" checked={profile.health.painFrequent} onChange={(checked) => patchHealth("painFrequent", checked)} /><CheckRow label="Me han operado recientemente" checked={profile.health.recentSurgery} onChange={(checked) => patchHealth("recentSurgery", checked)} /><CheckRow label="Dolor agudo ahora mismo" description="Si es agudo, no generaremos una rutina." checked={profile.health.acutePain} onChange={(checked) => patchHealth("acutePain", checked)} /><CheckRow label="Mareos o desmayos" checked={profile.health.dizziness} onChange={(checked) => patchHealth("dizziness", checked)} /><CheckRow label="Presión arterial alta no controlada" checked={profile.health.uncontrolledBloodPressure} onChange={(checked) => patchHealth("uncontrolledBloodPressure", checked)} /><CheckRow label="Enfermedad cardiovascular" checked={profile.health.cardiovascular} onChange={(checked) => patchHealth("cardiovascular", checked)} /><CheckRow label="Enfermedad respiratoria" checked={profile.health.respiratory} onChange={(checked) => patchHealth("respiratory", checked)} /><CheckRow label="Enfermedad metabólica" checked={profile.health.metabolic} onChange={(checked) => patchHealth("metabolic", checked)} /><CheckRow label="Enfermedad neurológica" checked={profile.health.neurological} onChange={(checked) => patchHealth("neurological", checked)} /><CheckRow label="Embarazo o sospecha de embarazo" checked={profile.health.pregnancy} onChange={(checked) => patchHealth("pregnancy", checked)} /><CheckRow label="Posparto" checked={profile.health.postpartum} onChange={(checked) => patchHealth("postpartum", checked)} /><CheckRow label="Tomo medicación que puede afectar al ejercicio" checked={profile.health.medication} onChange={(checked) => patchHealth("medication", checked)} /><CheckRow label="Movilidad reducida o dificultad de equilibrio" checked={profile.health.lowMobility} onChange={(checked) => patchHealth("lowMobility", checked)} /><CheckRow label="Tengo problemas de equilibrio o coordinación" checked={profile.health.balanceProblems} onChange={(checked) => patchHealth("balanceProblems", checked)} /></div><Field label="Lesiones actuales o pasadas · zona y antigüedad" wide><textarea rows={3} maxLength={500} value={profile.health.injuryDetails} onChange={(event) => patchHealth("injuryDetails", event.target.value)} placeholder="Opcional. No incluyas información que no quieras compartir." /></Field><div className="form-field form-field-wide"><span className="field-label">Zonas con dolor frecuente · opcional</span><div className="filter-chips pain-area-chips">{["Rodillas", "Zona lumbar", "Hombros", "Muñecas", "Cadera", "Otra"].map((area) => <button key={area} className={`filter-chip${profile.health.painAreas.includes(area) ? " active" : ""}`} type="button" onClick={() => togglePain(area)}>{area}</button>)}</div></div><Field label="Detalle de medicación · opcional" wide><textarea rows={2} maxLength={400} value={profile.health.medicationDetails} onChange={(event) => patchHealth("medicationDetails", event.target.value)} placeholder="Puedes dejarlo en blanco." /></Field><Field label="Indicaciones médicas sobre ejercicio · opcional" wide><textarea rows={3} maxLength={500} value={profile.health.medicalAdvice} onChange={(event) => patchHealth("medicalAdvice", event.target.value)} placeholder="Sigue las indicaciones de tu profesional sanitario." /></Field><div className="health-caution-inline"><Icon name="info" size={16} /><span>Si marcas dolor agudo, lesión actual, cirugía reciente, embarazo/posparto, mareos o alguna condición médica, te recomendaremos no empezar una rutina automática y consultar con un profesional.</span></div></div>}
      {step === 4 && <div className="wizard-section"><div className="form-grid"><Field label="Movilidad y flexibilidad percibidas"><select value={profile.preferences.mobility} onChange={(event) => patchPreferences("mobility", event.target.value)}><option value="normal">Habituales / no lo sé</option><option value="limited">Limitadas</option></select></Field><Field label="Sueño reciente"><select value={profile.preferences.sleep} onChange={(event) => patchPreferences("sleep", event.target.value)}><option value="good">Bueno</option><option value="variable">Variable</option><option value="poor">Malo</option></select></Field><Field label="Estrés reciente"><select value={profile.preferences.stress} onChange={(event) => patchPreferences("stress", event.target.value)}><option value="low">Bajo</option><option value="medium">Medio</option><option value="high">Alto</option></select></Field><Field label="Recuperación percibida"><select value={profile.preferences.recovery} onChange={(event) => patchPreferences("recovery", event.target.value)}><option value="good">Buena</option><option value="normal">Normal</option><option value="low">Baja</option></select></Field><Field label="Estilo preferido"><select value={profile.preferences.style} onChange={(event) => patchPreferences("style", event.target.value)}><option value="fullBody">Cuerpo completo</option><option value="split">Dividido</option><option value="circuit">Circuito</option><option value="strengthMobility">Fuerza + movilidad</option></select></Field><Field label="Feedback durante la sesión"><select value={profile.preferences.feedback} onChange={(event) => patchPreferences("feedback", event.target.value)}><option value="visual">Visual</option><option value="audio">Auditivo</option><option value="both">Visual + auditivo</option></select></Field><div className="form-field form-field-wide"><span className="field-label">Accesibilidad</span><div className="accessibility-options"><CheckRow compact label="Texto grande" checked={profile.preferences.accessibility.includes("largeText")} onChange={() => toggleAccessibility("largeText")} /><CheckRow compact label="Alto contraste" checked={profile.preferences.accessibility.includes("highContrast")} onChange={() => toggleAccessibility("highContrast")} /><CheckRow compact label="Subtítulos" checked={profile.preferences.accessibility.includes("captions")} onChange={() => toggleAccessibility("captions")} /><CheckRow compact label="Audio hablado" checked={profile.preferences.accessibility.includes("audio")} onChange={() => toggleAccessibility("audio")} /><CheckRow compact label="Lengua de signos · pendiente" checked={profile.preferences.accessibility.includes("signLanguage")} onChange={() => toggleAccessibility("signLanguage")} /></div></div><div className="form-field form-field-wide reminder-box"><CheckRow label="Quiero configurar un recordatorio" description="Preferencia guardada en el perfil; las notificaciones push aún no están integradas." checked={profile.preferences.reminders} onChange={(checked) => patchPreferences("reminders", checked)} />{profile.preferences.reminders && <Field label="Hora preferida"><input type="time" value={profile.preferences.reminderTime} onChange={(event) => patchPreferences("reminderTime", event.target.value)} /></Field>}</div><div className="consent-box"><CheckRow label="Consiento guardar mis datos de salud para personalizar el plan" description="Opcional. Si no lo marcas, los campos de salud no se almacenarán en la base de datos. Podrás borrar todo desde Mi perfil." checked={profile.consentHealth} onChange={(checked) => setProfile((current) => ({ ...current, consentHealth: checked }))} /><p>El perfil y el historial de entrenamiento se guardan en la base de datos de esta instalación. No hay inicio de sesión ni sincronización externa en este MVP.</p></div></div></div>}
      </div><div className="wizard-footer">{error && <div className="wizard-error" role="alert"><Icon name="info" size={15} /> {error}</div>}<div className="wizard-footer-buttons"><button className="button button-quiet" type="button" onClick={step === 0 ? onClose : back}>{step === 0 ? "Cerrar por ahora" : "Volver"}</button><button className="button button-dark" type="button" onClick={next} disabled={saving}>{saving ? "Guardando…" : step === 4 ? "Guardar mi perfil" : <>Continuar <Icon name="arrow" size={15} /></>}</button></div></div></section></div>
  );
}

function SessionCompleteModal({ minutes, entries, onClose, onProgress }: { minutes: number; entries: number; onClose: () => void; onProgress: () => void }) {
  return <div className="modal-backdrop"><section className="complete-modal" role="dialog" aria-modal="true" aria-labelledby="session-complete-title"><div className="complete-icon"><Icon name="check" size={28} /></div><span className="eyebrow">SESIÓN REGISTRADA</span><h2 id="session-complete-title">Hecho, a tu ritmo.</h2><p>Tu sesión de {minutes} min y {entries} {entries === 1 ? "ejercicio" : "ejercicios"} ya está en el historial. Descansar también forma parte del plan.</p><div className="complete-actions"><button className="button button-outline" type="button" onClick={onClose}>Volver al inicio</button><button className="button button-dark" type="button" onClick={onProgress}>Ver progreso <Icon name="arrow" size={15} /></button></div></section></div>;
}

export default function FitHome() {
  const [profile, setProfile] = useState<Profile>(createEmptyProfile);
  const [draftProfile, setDraftProfile] = useState<Profile>(createEmptyProfile);
  const [hasProfile, setHasProfile] = useState(false);
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [onboardingError, setOnboardingError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [toast, setToast] = useState("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [session, setSession] = useState<SessionProgress | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [sessionComplete, setSessionComplete] = useState<{ minutes: number; entries: number } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const plan = useMemo(() => generateRoutine(profile), [profile]);
  const profileComplete = hasProfile && isProfileComplete(profile);
  const safety = getSafetyStatus(profile);
  const sessionRunning = Boolean(session && !session.paused && !session.saving);
  const cueExercise = session?.plan[session.index];
  const speechCue = !session || !cueExercise
    ? ""
    : session.resting
      ? "Descanso. Respira y continúa cuando estés listo."
      : `${cueExercise.name}. ${cueExercise.variant}. Serie ${session.setIndex + 1} de ${cueExercise.sets}.`;

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [profileResponse, sessionResponse] = await Promise.all([fetch("/api/profile", { cache: "no-store" }), fetch("/api/sessions", { cache: "no-store" })]);
        if (!profileResponse.ok || !sessionResponse.ok) throw new Error("No se pudieron cargar los datos.");
        const profileData = await profileResponse.json() as { profile: unknown };
        const sessionData = await sessionResponse.json() as { sessions: SavedSession[] };
        if (!alive) return;
        if (profileData.profile) {
          const restored = normalizeProfile(profileData.profile);
          setProfile(restored);
          setHasProfile(true);
        }
        setSessions(Array.isArray(sessionData.sessions) ? sessionData.sessions : []);
      } catch {
        if (alive) setToast("No se pudo conectar con el almacenamiento local. Puedes seguir explorando la biblioteca.");
      } finally {
        if (alive) setLoading(false);
      }
    };
    void load();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    const accessibility = profile.preferences.accessibility;
    root.classList.toggle("app-large-text", accessibility.includes("largeText"));
    root.classList.toggle("app-high-contrast", accessibility.includes("highContrast"));
    return () => {
      root.classList.remove("app-large-text");
      root.classList.remove("app-high-contrast");
    };
  }, [profile.preferences.accessibility]);

  useEffect(() => {
    if (!sessionRunning) return;
    const timer = window.setInterval(() => {
      setSession((current) => {
        if (!current || current.paused || current.saving) return current;
        if (current.resting) {
          const remaining = Math.max(0, current.restRemaining - 1);
          return { ...current, elapsedSeconds: current.elapsedSeconds + 1, restRemaining: remaining, resting: remaining > 0 };
        }
        return { ...current, elapsedSeconds: current.elapsedSeconds + 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionRunning]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!audioEnabled || !speechCue) {
      window.speechSynthesis.cancel();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speechCue);
    utterance.lang = profile.basics.language === "en" ? "en-US" : "es-ES";
    utterance.rate = animationSpeed;
    window.speechSynthesis.speak(utterance);
  }, [speechCue, audioEnabled, profile.basics.language, animationSpeed]);

  const openOnboarding = () => { setDraftProfile(normalizeProfile(profile)); setOnboardingError(""); setOnboardingStep(0); setOnboardingOpen(true); setMobileMenuOpen(false); };
  const navigate = (section: SectionId) => { setActiveSection(section); setMobileMenuOpen(false); if (section !== "session" && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); };
  const notify = (message: string) => setToast(message);

  const saveProfile = async () => {
    setSavingProfile(true);
    setOnboardingError("");
    try {
      if (!isProfileComplete(draftProfile)) throw new Error("Completa los campos obligatorios antes de guardar el perfil.");
      const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: draftProfile }) });
      const data = await response.json() as { profile?: unknown; error?: string };
      if (!response.ok) throw new Error(data.error ?? "No se pudo guardar el perfil.");
      setProfile(draftProfile);
      setHasProfile(true);
      setOnboardingOpen(false);
      setActiveSection("overview");
      if (!draftProfile.consentHealth) notify("Perfil guardado. Los datos de salud no se han almacenado al no dar consentimiento.");
      else notify("Perfil guardado. Ya puedes revisar tu propuesta de rutina.");
    } catch (error) {
      setOnboardingError(error instanceof Error ? error.message : "No se pudo guardar el perfil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const generateAndNavigate = () => {
    if (!profileComplete) {
      setDraftProfile(normalizeProfile(profile));
      setOnboardingError("Completa los campos obligatorios antes de generar una rutina.");
      setOnboardingStep(0);
      setOnboardingOpen(true);
      return;
    }
    if (safety.blocking.length > 0) {
      setActiveSection("plan");
      notify("Rutina en pausa: revisa el aviso de seguridad.");
      return;
    }
    if (plan.length === 0) {
      setActiveSection("plan");
      notify("No encontramos una combinación de ejercicios; revisa tu inventario.");
      return;
    }
    setActiveSection("plan");
    notify("Rutina actualizada con tu equipo, nivel y disponibilidad.");
  };

  const startSession = (sessionPlan: PlannedExercise[]) => {
    if (!profileComplete || safety.blocking.length > 0 || sessionPlan.length === 0) {
      notify("Completa tu perfil y revisa cualquier aviso de seguridad antes de iniciar.");
      return;
    }
    const first = sessionPlan[0];
    setSession({ plan: sessionPlan, index: 0, setIndex: 0, repCount: 0, repsInExercise: 0, paused: false, resting: false, restRemaining: 0, elapsedSeconds: 0, entries: [], currentLoad: "", currentEquipment: first.equipmentType, currentRpe: "", saving: false });
    setAudioEnabled(profile.preferences.feedback === "audio" || profile.preferences.feedback === "both" || profile.preferences.accessibility.includes("audio"));
    setCaptionsEnabled(profile.preferences.feedback !== "audio" || profile.preferences.accessibility.includes("captions"));
    setAnimationSpeed(profile.training.level === "absolute" ? 0.75 : 1);
    setActiveSection("session");
    notify("Sesión iniciada. Cuenta solo las repeticiones con técnica controlada.");
  };

  const saveCompletedSession = async (completed: SessionProgress, entries: SavedEntry[]) => {
    if (entries.length === 0) {
      setSession(null);
      setActiveSection("overview");
      notify("Sesión terminada sin ejercicios completados; no se guardó un registro vacío.");
      return;
    }
    const minutes = Math.max(1, Math.ceil(completed.elapsedSeconds / 60));
    const rpeValues = entries.map((entry) => entry.rpe).filter((value): value is number => value !== null);
    const perceivedEffort = rpeValues.length ? Math.round((rpeValues.reduce((sum, value) => sum + value, 0) / rpeValues.length) * 10) / 10 : null;
    setSession({ ...completed, saving: true, entries });
    try {
      const response = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "Sesión guiada", durationMinutes: minutes, perceivedEffort, note: "Sesión guiada · prototipo de demostración", entries }) });
      const data = await response.json() as { session?: SavedSession; error?: string };
      if (!response.ok || !data.session) throw new Error(data.error ?? "No se pudo guardar la sesión.");
      setSessions((current) => [data.session!, ...current]);
      setSession(null);
      setSessionComplete({ minutes, entries: entries.length });
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (error) {
      setSession({ ...completed, saving: false, entries });
      notify(error instanceof Error ? error.message : "No se pudo guardar la sesión.");
    }
  };

  const completeSet = async () => {
    if (!session) return;
    if (session.resting) {
      setSession({ ...session, resting: false, restRemaining: 0 });
      return;
    }
    if (session.repCount < 1) {
      notify("Registra al menos una repetición o salta el ejercicio.");
      return;
    }
    const exercise = session.plan[session.index];
    if (!exercise) return;
    const newTotalReps = session.repsInExercise + session.repCount;
    if (session.setIndex + 1 < exercise.sets) {
      setSession({ ...session, setIndex: session.setIndex + 1, repCount: 0, repsInExercise: newTotalReps, resting: true, restRemaining: exercise.restSeconds });
      return;
    }
    const rawWeight = session.currentLoad.trim() ? Number(session.currentLoad) : null;
    if (rawWeight !== null && (!Number.isFinite(rawWeight) || rawWeight < 0 || rawWeight > 500)) {
      notify("Revisa el peso real introducido.");
      return;
    }
    const weightKg = rawWeight === null ? null : profile.basics.units === "imperial" ? rawWeight * 0.45359237 : rawWeight;
    const rpe = session.currentRpe ? Number(session.currentRpe) : null;
    const newEntry: SavedEntry = {
      exercise: exercise.name,
      equipmentType: session.currentEquipment,
      weightKg: weightKg === null ? null : Math.round(weightKg * 100) / 100,
      reps: Math.max(1, Math.round(newTotalReps / exercise.sets)),
      sets: exercise.sets,
      rpe,
      note: `Media de repeticiones por serie; total anotado: ${newTotalReps}.`,
    };
    const entries = [...session.entries, newEntry];
    if (session.index + 1 < session.plan.length) {
      const nextExercise = session.plan[session.index + 1];
      setSession({ ...session, index: session.index + 1, setIndex: 0, repCount: 0, repsInExercise: 0, resting: false, restRemaining: 0, entries, currentLoad: "", currentEquipment: nextExercise.equipmentType, currentRpe: "" });
      return;
    }
    await saveCompletedSession(session, entries);
  };

  const skipExercise = async () => {
    if (!session) return;
    const exercise = session.plan[session.index];
    if (!exercise) return;
    let entries = session.entries;
    if (session.setIndex > 0 && session.repsInExercise > 0) {
      const rawWeight = session.currentLoad.trim() ? Number(session.currentLoad) : null;
      const weightKg = rawWeight === null ? null : profile.basics.units === "imperial" ? rawWeight * 0.45359237 : rawWeight;
      entries = [...entries, { exercise: exercise.name, equipmentType: session.currentEquipment, weightKg: weightKg === null ? null : Math.round(weightKg * 100) / 100, reps: Math.max(1, Math.round(session.repsInExercise / session.setIndex)), sets: session.setIndex, rpe: session.currentRpe ? Number(session.currentRpe) : null, note: "Ejercicio saltado tras completar algunas series." }];
    }
    if (session.index + 1 < session.plan.length) {
      const nextExercise = session.plan[session.index + 1];
      setSession({ ...session, index: session.index + 1, setIndex: 0, repCount: 0, repsInExercise: 0, resting: false, restRemaining: 0, entries, currentLoad: "", currentEquipment: nextExercise.equipmentType, currentRpe: "" });
    } else await saveCompletedSession(session, entries);
  };

  const repeatExercise = () => {
    if (!session) return;
    setSession({ ...session, setIndex: 0, repCount: 0, repsInExercise: 0, resting: false, restRemaining: 0, currentRpe: "" });
  };

  const saveManualLog = async (form: ManualLogForm) => {
    const reps = Number(form.reps);
    const sets = Number(form.sets);
    const durationMinutes = Number(form.duration);
    const weightValue = form.weight.trim() ? Number(form.weight) : null;
    const rpe = form.rpe ? Number(form.rpe) : null;
    if (!form.exercise.trim() || !Number.isInteger(reps) || reps < 0 || reps > 1000 || !Number.isInteger(sets) || sets < 1 || sets > 50 || !Number.isInteger(durationMinutes) || durationMinutes < 0 || durationMinutes > 360 || (weightValue !== null && (!Number.isFinite(weightValue) || weightValue < 0 || weightValue > 500))) {
      notify("Revisa el ejercicio, peso, repeticiones, series y duración.");
      return;
    }
    const weightKg = weightValue === null ? null : profile.basics.units === "imperial" ? weightValue * 0.45359237 : weightValue;
    const entry: SavedEntry = { exercise: form.exercise.trim().slice(0, 100), equipmentType: form.equipmentType, weightKg: weightKg === null ? null : Math.round(weightKg * 100) / 100, reps, sets, rpe, note: form.note.trim() || undefined };
    try {
      const response = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: form.title.trim() || "Entrenamiento libre", durationMinutes, perceivedEffort: rpe, note: form.note.trim(), entries: [entry] }) });
      const data = await response.json() as { session?: SavedSession; error?: string };
      if (!response.ok || !data.session) throw new Error(data.error ?? "No se pudo guardar el registro.");
      setSessions((current) => [data.session!, ...current]);
      setLogOpen(false);
      notify("Registro guardado en tu historial.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "No se pudo guardar el registro.");
    }
  };

  const deleteAllData = async () => {
    if (!window.confirm("¿Borrar de forma permanente el perfil y todo el historial de sesiones de esta instalación?")) return;
    try {
      const response = await fetch("/api/profile", { method: "DELETE" });
      if (!response.ok) throw new Error("No se pudieron borrar los datos.");
      setProfile(createEmptyProfile());
      setHasProfile(false);
      setSessions([]);
      setActiveSection("overview");
      notify("Perfil e historial borrados.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "No se pudieron borrar los datos.");
    }
  };

  const currentNavLabel = NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? "Sesión guiada";
  const showSidebar = activeSection !== "session";

  return (
    <div className={`app-shell${activeSection === "session" ? " session-shell" : ""}`}>
      {showSidebar && <aside className={`sidebar${mobileMenuOpen ? " sidebar-open" : ""}`}><div className="sidebar-brand-row"><div className="brand-mark"><span className="brand-glyph"><i /><i /><i /></span><span>casa<span className="brand-dot">.</span>fuerte</span></div><button className="mobile-menu-button" type="button" aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><Icon name="menu" size={19} /></button></div><p className="sidebar-brand-note">FUERZA PARA TU DÍA A DÍA</p><div className="sidebar-nav-label">TU ESPACIO</div><nav className="sidebar-nav">{NAV_ITEMS.map((item) => <button key={item.id} type="button" className={`nav-item${activeSection === item.id ? " active" : ""}`} onClick={() => navigate(item.id)}><span className="nav-icon"><Icon name={item.icon} size={18} /></span><span>{item.label}</span>{activeSection === item.id && <i className="nav-indicator" />}</button>)}</nav><div className="sidebar-bottom"><div className="sidebar-privacy-icon"><Icon name="shield" size={16} /></div><div><b>Seguridad primero</b><p>Sin diagnósticos ni cargas automáticas.</p></div><div className="sidebar-separator" /><div className="sidebar-profile-row"><span className="sidebar-avatar">CF</span><div><b>Tu espacio</b><small>{hasProfile ? "Perfil guardado" : "Perfil pendiente"}</small></div><button type="button" aria-label="Abrir perfil" onClick={() => navigate("profile")}><Icon name="chevron" size={15} /></button></div></div></aside>}
      <div className={`app-main${activeSection === "session" ? " session-main" : ""}`}>
        {showSidebar && <header className="topbar"><div className="topbar-mobile-title"><span className="brand-glyph small-glyph"><i /><i /><i /></span><b>casa<span className="brand-dot">.</span>fuerte</b></div><div className="topbar-search"><Icon name="search" size={17} /><input aria-label="Buscar ejercicios" value={query} onChange={(event) => { setQuery(event.target.value); if (event.target.value) setActiveSection("library"); }} placeholder="Busca un ejercicio o movimiento" /></div><div className="topbar-right"><button className="topbar-log-button" type="button" onClick={() => setLogOpen(true)}><Icon name="plus" size={16} /><span>Nuevo registro</span></button><button className="topbar-user" type="button" aria-label="Ir a mi perfil" onClick={() => navigate("profile")}><span className="topbar-avatar">{hasProfile ? (profile.basics.age || "CF").slice(0, 2) : "CF"}</span><span className="topbar-user-name">Mi perfil</span></button></div></header>}
        <main className={`main-content section-${activeSection}`}>
          {loading && <div className="loading-strip"><span className="loading-spinner" /> Cargando tu espacio…</div>}
          {activeSection === "overview" && <OverviewPage profile={profile} hasProfile={hasProfile} safety={safety} plan={plan} sessions={sessions} onGenerate={generateAndNavigate} onStart={startSession} onOnboard={openOnboarding} onNavigate={navigate} onLog={() => setLogOpen(true)} />}
          {activeSection === "plan" && <PlanPage profile={profile} complete={profileComplete} safety={safety} plan={plan} onGenerate={generateAndNavigate} onStart={startSession} onOnboard={openOnboarding} onOpenExercise={setSelectedExercise} />}
          {activeSection === "library" && <ExerciseLibraryPage profile={profile} query={query} setQuery={setQuery} onOpen={setSelectedExercise} />}
          {activeSection === "record" && <RecordPage sessions={sessions} onLog={() => setLogOpen(true)} onStart={() => startSession(plan)} plan={plan} />}
          {activeSection === "progress" && <ProgressPage sessions={sessions} onLog={() => setLogOpen(true)} />}
          {activeSection === "profile" && <ProfilePage profile={profile} hasProfile={hasProfile} safety={safety} onEdit={openOnboarding} onDelete={deleteAllData} />}
          {activeSection === "session" && <SessionPage session={session} setSession={setSession} profile={profile} onCompleteSet={completeSet} onSkip={skipExercise} onRepeat={repeatExercise} onExit={() => { if (session && session.entries.length > 0) { setSession(null); setActiveSection("overview"); notify("Sesión interrumpida. Los ejercicios completados no se guardaron; registra una sesión para conservarlos."); } else { setSession(null); setActiveSection("plan"); } }} audioEnabled={audioEnabled} setAudioEnabled={setAudioEnabled} captionsEnabled={captionsEnabled} setCaptionsEnabled={setCaptionsEnabled} speed={animationSpeed} setSpeed={setAnimationSpeed} />}
          {activeSection !== "session" && <footer className="site-footer"><span>CASA.FUERTE · MOVIMIENTO A TU RITMO</span><span>Contenido informativo · prototipos visuales no validados</span><span>Privacidad local</span></footer>}
        </main>
      </div>
      {onboardingOpen && <OnboardingWizard profile={draftProfile} setProfile={setDraftProfile} step={onboardingStep} setStep={setOnboardingStep} error={onboardingError} setError={setOnboardingError} saving={savingProfile} onClose={() => setOnboardingOpen(false)} onSave={saveProfile} />}
      {selectedExercise && <ExerciseDetailModal exercise={selectedExercise} onClose={() => setSelectedExercise(null)} />}
      {logOpen && <LogModal profile={profile} onClose={() => setLogOpen(false)} onSave={saveManualLog} />}
      {sessionComplete && <SessionCompleteModal minutes={sessionComplete.minutes} entries={sessionComplete.entries} onClose={() => { setSessionComplete(null); setActiveSection("overview"); }} onProgress={() => { setSessionComplete(null); setActiveSection("progress"); }} />}
      {toast && <div className="toast-message" role="status"><span><Icon name="checkCircle" size={18} /></span>{toast}<button type="button" aria-label="Cerrar aviso" onClick={() => setToast("")}><Icon name="close" size={15} /></button></div>}
      {activeSection !== "session" && <div className="sr-only" aria-live="polite">{currentNavLabel}</div>}
    </div>
  );
}
