export type UnitSystem = "metric" | "imperial";
export type TrainingLevel = "absolute" | "beginner" | "intermediate";
export type Goal =
  | "technique"
  | "strength"
  | "muscle"
  | "endurance"
  | "weight"
  | "health"
  | "sport";
export type EquipmentId =
  | "dumbbells"
  | "bar"
  | "kettlebells"
  | "bands"
  | "machines"
  | "pullup"
  | "trx"
  | "ball"
  | "mat"
  | "step"
  | "bench"
  | "bodyweight"
  | "other";

export type EquipmentItem = {
  id: EquipmentId;
  enabled: boolean;
  quantity: string;
  weights: string[];
  customWeight: string;
  kind: string;
  resistance: string;
  details: string;
  unknownWeight: boolean;
};

export type Profile = {
  basics: {
    age: string;
    gender: string;
    heightCm: string;
    weightKg: string;
    heightFeet: string;
    heightInches: string;
    weightLb: string;
    units: UnitSystem;
    language: string;
    hideBmi: boolean;
  };
  equipment: EquipmentItem[];
  equipmentAnswered: boolean;
  noEquipment: boolean;
  training: {
    months: string;
    level: TrainingLevel;
    skills: { squat: string; hinge: string; press: string; row: string };
    coachedBefore: boolean;
    goals: Goal[];
    sport: string;
  };
  availability: {
    days: string;
    duration: string;
    time: string;
    location: string;
    space: string;
    floor: string;
    supportSurface: boolean;
  };
  health: {
    currentInjury: boolean;
    injuryDetails: string;
    painFrequent: boolean;
    painAreas: string[];
    recentSurgery: boolean;
    cardiovascular: boolean;
    respiratory: boolean;
    metabolic: boolean;
    neurological: boolean;
    pregnancy: boolean;
    postpartum: boolean;
    acutePain: boolean;
    dizziness: boolean;
    uncontrolledBloodPressure: boolean;
    medication: boolean;
    medicationDetails: string;
    medicalAdvice: string;
    lowMobility: boolean;
    balanceProblems: boolean;
  };
  preferences: {
    mobility: "normal" | "limited";
    sleep: "good" | "variable" | "poor";
    stress: "low" | "medium" | "high";
    style: "fullBody" | "split" | "circuit" | "strengthMobility";
    recovery: "good" | "normal" | "low";
    feedback: "visual" | "audio" | "both";
    accessibility: string[];
    reminders: boolean;
    reminderTime: string;
  };
  consentHealth: boolean;
};

export type ExerciseSource = {
  entity: string;
  title: string;
  url: string;
  date: string;
};

export type Exercise = {
  id: string;
  name: string;
  category: string;
  muscles: string;
  equipmentAny: EquipmentId[];
  beginner: boolean;
  summary: string;
  start: string;
  steps: string[];
  breathing: string;
  commonErrors: string[];
  easier: string;
  harder: string;
  warning: string;
  sources: ExerciseSource[];
  limitation?: "knee" | "back" | "balance";
};

export type PlannedExercise = Exercise & {
  variant: string;
  sets: number;
  reps: string;
  restSeconds: number;
  equipmentType: string;
  loadGuidance: string;
};

export const EQUIPMENT_OPTIONS: Array<{
  id: EquipmentId;
  title: string;
  note: string;
  kindOptions?: string[];
  weightOptions?: string[];
}> = [
  {
    id: "dumbbells",
    title: "Mancuernas",
    note: "Cantidad, pesos disponibles y si el peso es desconocido.",
    weightOptions: ["1", "2", "3", "4", "5", "6", "8", "10", "12", "15", "20"],
  },
  {
    id: "bar",
    title: "Barra y discos",
    note: "Indica el tipo de barra y los discos que tienes.",
    kindOptions: ["Recta", "Z", "Olímpica"],
    weightOptions: ["1.25", "2.5", "5", "10", "15", "20", "25"],
  },
  {
    id: "kettlebells",
    title: "Kettlebells",
    note: "Número de unidades y peso de cada una.",
    weightOptions: ["4", "6", "8", "10", "12", "16", "20", "24"],
  },
  {
    id: "bands",
    title: "Bandas elásticas",
    note: "Tipo de banda y resistencia indicada por el fabricante.",
    kindOptions: ["Mini band", "Banda larga", "Con asas"],
  },
  {
    id: "machines",
    title: "Máquinas o estación",
    note: "Polea, multipower u otra máquina. Añade el detalle.",
  },
  { id: "pullup", title: "Barra de dominadas", note: "Indica cuántas tienes y el tipo de anclaje." },
  { id: "trx", title: "Anillas o TRX", note: "Anillas, suspensión o correas de entrenamiento." },
  { id: "ball", title: "Fitball", note: "Pelota de estabilidad." },
  { id: "mat", title: "Colchoneta", note: "Superficie acolchada para el suelo." },
  { id: "step", title: "Step o plataforma", note: "Indica la altura si la conoces." },
  { id: "bench", title: "Banco", note: "Banco ajustable, plano u otro." },
  { id: "bodyweight", title: "Peso corporal", note: "Ejercicios sin cargas externas." },
  { id: "other", title: "Otro material", note: "Describe cualquier objeto no listado y su peso/cantidad." },
];

const NHS_STRENGTH: ExerciseSource = {
  entity: "NHS (National Health Service, Reino Unido)",
  title: "Strength exercises",
  url: "https://www.nhs.uk/live-well/exercise/strength-exercises/",
  date: "Última revisión indicada: 28 de febrero de 2024",
};
const ACE_SEATED_ROW: ExerciseSource = {
  entity: "American Council on Exercise (ACE)",
  title: "Seated Row · Exercise Library",
  url: "https://www.acefitness.org/resources/everyone/exercise-library/48/seated-row/",
  date: "Publicación no indicada en la página; consulta 2026",
};
const ACE_SINGLE_ROW: ExerciseSource = {
  entity: "American Council on Exercise (ACE)",
  title: "Single-arm Row · Exercise Library",
  url: "https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/",
  date: "Publicación no indicada en la página; consulta 2026",
};
const ACE_PRESS: ExerciseSource = {
  entity: "American Council on Exercise (ACE)",
  title: "Seated Overhead Press · Exercise Library",
  url: "https://www.acefitness.org/resources/everyone/exercise-library/45/seated-overhead-press/",
  date: "Publicación no indicada en la página; consulta 2026",
};
const ACE_HINGE: ExerciseSource = {
  entity: "American Council on Exercise (ACE)",
  title: "Hip Hinge · Exercise Library",
  url: "https://www.acefitness.org/resources/everyone/exercise-library/33/hip-hinge/",
  date: "Publicación no indicada en la página; consulta 2026",
};

export const EXERCISES: Exercise[] = [
  {
    id: "chair-stand",
    name: "Sentarse y levantarse",
    category: "Piernas",
    muscles: "Cuádriceps · glúteos",
    equipmentAny: ["bodyweight"],
    beginner: true,
    summary: "Una forma controlada de practicar el patrón de sentadilla usando una silla firme.",
    start: "Coloca una silla estable contra la pared. Siéntate con los pies apoyados y separados al ancho de caderas.",
    steps: [
      "Inclina el tronco ligeramente desde las caderas y mira al frente.",
      "Empuja el suelo con los pies para levantarte sin impulso.",
      "Lleva la cadera atrás y vuelve a sentarte despacio, con control.",
    ],
    breathing: "Exhala al levantarte; inspira al bajar. No contengas la respiración.",
    commonErrors: ["Dejar que las rodillas colapsen hacia dentro", "Caer sobre la silla", "Mirar al suelo"],
    easier: "Usa una silla más alta o apóyate suavemente en los reposabrazos.",
    harder: "Baja más despacio; añade carga solo cuando la técnica sea estable y confirmes el peso.",
    warning: "Detente si aparece dolor agudo. La silla debe ser estable y no deslizarse.",
    sources: [NHS_STRENGTH],
    limitation: "knee",
  },
  {
    id: "wall-pushup",
    name: "Flexión en pared",
    category: "Empuje",
    muscles: "Pecho · hombros · brazos",
    equipmentAny: ["bodyweight"],
    beginner: true,
    summary: "Variante de empuje con apoyo en la pared y rango fácil de ajustar.",
    start: "Apoya las manos en una pared a la altura del pecho, algo más abiertas que los hombros. Da un paso atrás.",
    steps: [
      "Mantén el cuerpo alineado y los pies firmes.",
      "Flexiona los codos acercando el pecho a la pared.",
      "Empuja la pared y vuelve al inicio sin bloquear con fuerza los codos.",
    ],
    breathing: "Inspira al acercarte; exhala al empujar.",
    commonErrors: ["Arquear la zona lumbar", "Encoger los hombros", "Separar demasiado los codos"],
    easier: "Acércate a la pared para reducir la inclinación.",
    harder: "Aléjate un poco de la pared; cambia la dificultad gradualmente.",
    warning: "Usa una pared despejada y detente ante dolor de muñeca u hombro.",
    sources: [NHS_STRENGTH],
  },
  {
    id: "biceps-curl",
    name: "Curl de bíceps",
    category: "Brazos",
    muscles: "Bíceps · antebrazo",
    equipmentAny: ["dumbbells", "bar", "kettlebells", "bands", "other"],
    beginner: true,
    summary: "Flexión de codo lenta con una carga ligera que puedas controlar.",
    start: "De pie o sentado, sujeta la carga con las muñecas cómodas y los brazos junto al cuerpo.",
    steps: [
      "Mantén el tronco quieto y los hombros relajados.",
      "Flexiona los codos acercando las manos hacia los hombros.",
      "Baja despacio hasta extender los brazos sin dejar caer la carga.",
    ],
    breathing: "Exhala al subir; inspira al bajar.",
    commonErrors: ["Balancear el cuerpo", "Separar los codos", "Dejar caer la carga al bajar"],
    easier: "Hazlo sentado o usa un objeto muy ligero que puedas identificar con seguridad.",
    harder: "Aumenta primero el control o las repeticiones; no subas el peso si cambia la técnica.",
    warning: "No uses una carga cuyo peso desconozcas. Comprueba el agarre antes de empezar.",
    sources: [NHS_STRENGTH],
  },
  {
    id: "seated-row",
    name: "Remo sentado",
    category: "Tirón",
    muscles: "Espalda · bíceps",
    equipmentAny: ["bands", "machines", "dumbbells"],
    beginner: true,
    summary: "Un tirón horizontal para practicar la posición de espalda y el control escapular.",
    start: "Siéntate con el tronco alto. Con banda, comprueba el estado y la fijación antes de tirar; con máquina, regula una carga ligera.",
    steps: [
      "Alarga los brazos sin redondear la espalda.",
      "Lleva los codos atrás cerca del tronco y acerca las manos a la cintura.",
      "Haz una pausa breve y vuelve despacio al inicio.",
    ],
    breathing: "Exhala al tirar; inspira al volver, sin perder el control.",
    commonErrors: ["Redondear la espalda", "Encoger los hombros", "Dejar que la banda vuelva de golpe"],
    easier: "Usa una banda más ligera o acércate al punto de anclaje.",
    harder: "Aumenta gradualmente la resistencia solo si mantienes el tronco estable.",
    warning: "No uses bandas dañadas ni las sueltes bajo tensión. Si no hay anclaje seguro, elige otra opción.",
    sources: [ACE_SEATED_ROW, ACE_SINGLE_ROW],
  },
  {
    id: "seated-press",
    name: "Press de hombros sentado",
    category: "Empuje",
    muscles: "Hombros · tríceps",
    equipmentAny: ["dumbbells", "kettlebells", "machines"],
    beginner: true,
    summary: "Empuje vertical sentado, con apoyo y rango cómodo.",
    start: "Siéntate en una silla firme con respaldo, pies en el suelo y una carga ligera a la altura de los hombros.",
    steps: [
      "Activa suavemente el tronco sin arquear la espalda.",
      "Empuja las manos hacia arriba dentro de un rango cómodo.",
      "Baja lentamente a la posición inicial manteniendo las muñecas alineadas.",
    ],
    breathing: "Exhala al empujar; inspira al bajar.",
    commonErrors: ["Arquear la zona lumbar", "Forzar un rango doloroso", "Dejar que las muñecas se doblen"],
    easier: "Haz el movimiento sin peso o con un rango menor, sentado y con respaldo.",
    harder: "Aumenta repeticiones antes de considerar otra carga; confirma el peso real.",
    warning: "No se recomienda si causa dolor de hombro. La fuente describe una posición sentada con respaldo.",
    sources: [ACE_PRESS],
  },
  {
    id: "heel-raise",
    name: "Elevación de talones",
    category: "Piernas",
    muscles: "Pantorrillas · tobillos",
    equipmentAny: ["bodyweight"],
    beginner: true,
    summary: "Movimiento lento de tobillo con opción de apoyo para el equilibrio.",
    start: "Colócate junto a una pared o silla estable, con los pies separados al ancho de caderas.",
    steps: [
      "Sujétate con una mano si lo necesitas.",
      "Eleva los talones hasta una altura cómoda.",
      "Baja despacio hasta apoyar toda la planta del pie.",
    ],
    breathing: "Respira de forma natural y continua.",
    commonErrors: ["Rebotar", "Inclinar el tronco", "Perder el equilibrio por soltar el apoyo"],
    easier: "Haz menos recorrido y mantén ambas manos en un apoyo estable.",
    harder: "Aumenta el recorrido solo si el equilibrio y el control son buenos.",
    warning: "Hazlo cerca de un apoyo firme. No intentes una variante a una pierna si tienes problemas de equilibrio.",
    sources: [NHS_STRENGTH],
    limitation: "balance",
  },
  {
    id: "side-leg-raise",
    name: "Elevación lateral de pierna",
    category: "Cadera",
    muscles: "Cadera · glúteo medio",
    equipmentAny: ["bodyweight"],
    beginner: true,
    summary: "Movimiento de cadera de pie con apoyo para practicar control y equilibrio.",
    start: "De pie junto a una silla estable, apoya las manos suavemente y mantén el tronco erguido.",
    steps: [
      "Lleva una pierna hacia el lado sin girar el pie.",
      "Mantén la pelvis nivelada y evita inclinar el tronco.",
      "Vuelve con control y repite al otro lado.",
    ],
    breathing: "Respira con normalidad; evita contener el aire.",
    commonErrors: ["Inclinar el cuerpo", "Girar la punta del pie hacia fuera", "Elevar la pierna con impulso"],
    easier: "Reduce el recorrido y mantén las dos manos sobre el apoyo.",
    harder: "Haz una pausa breve arriba, sin soltar el apoyo si lo necesitas.",
    warning: "Mantén el apoyo cerca y detente si notas dolor o inestabilidad.",
    sources: [NHS_STRENGTH],
    limitation: "balance",
  },
  {
    id: "hip-hinge",
    name: "Bisagra de cadera sin carga",
    category: "Técnica",
    muscles: "Cadera · isquiotibiales · tronco",
    equipmentAny: ["bodyweight"],
    beginner: true,
    summary: "Práctica de la bisagra desde la cadera, sin añadir peso.",
    start: "De pie, con los pies al ancho de hombros. Mantén la espalda cómoda y las rodillas ligeramente flexionadas.",
    steps: [
      "Lleva la cadera hacia atrás como si cerraras una puerta con ella.",
      "Inclina el tronco solo hasta donde puedas mantener una posición cómoda.",
      "Aprieta suavemente los glúteos para volver a ponerte de pie.",
    ],
    breathing: "Inspira al llevar la cadera atrás; exhala al volver.",
    commonErrors: ["Redondear la espalda", "Convertirlo en una sentadilla profunda", "Añadir carga antes de dominar el patrón"],
    easier: "Practica cerca de una pared y toca la pared con la cadera.",
    harder: "No añadas peso en esta demostración; primero consolida la técnica con un profesional si tienes dudas.",
    warning: "Esta es una práctica técnica sin carga, no una indicación para realizar peso muerto. Evítala si tienes dolor lumbar.",
    sources: [ACE_HINGE],
    limitation: "back",
  },
  {
    id: "back-leg-raise",
    name: "Extensión de pierna hacia atrás",
    category: "Cadera",
    muscles: "Glúteos · parte posterior de la pierna",
    equipmentAny: ["bodyweight"],
    beginner: true,
    summary: "Extensión pequeña de cadera con apoyo estable y tronco quieto.",
    start: "Sujétate a una silla firme con ambas manos y ponte erguido.",
    steps: [
      "Lleva una pierna recta suavemente hacia atrás.",
      "Evita arquear la espalda o inclinarte hacia delante.",
      "Vuelve despacio y cambia de lado.",
    ],
    breathing: "Exhala al llevar la pierna atrás; inspira al volver.",
    commonErrors: ["Arquear la zona lumbar", "Balancear la pierna", "Girar la pelvis"],
    easier: "Reduce el recorrido y mantén el apoyo con ambas manos.",
    harder: "Añade una pausa breve arriba solo si mantienes el tronco estable.",
    warning: "Detente ante dolor lumbar o pérdida de equilibrio.",
    sources: [NHS_STRENGTH],
    limitation: "back",
  },
];

export function createEmptyProfile(): Profile {
  const equipment = EQUIPMENT_OPTIONS.map((item) => ({
    id: item.id,
    enabled: false,
    quantity: item.id === "dumbbells" || item.id === "kettlebells" ? "2" : "1",
    weights: [],
    customWeight: "",
    kind: "",
    resistance: "",
    details: "",
    unknownWeight: false,
  }));

  return {
    basics: {
      age: "",
      gender: "",
      heightCm: "",
      weightKg: "",
      heightFeet: "",
      heightInches: "",
      weightLb: "",
      units: "metric",
      language: "es",
      hideBmi: false,
    },
    equipment,
    equipmentAnswered: false,
    noEquipment: false,
    training: {
      months: "0",
      level: "absolute",
      skills: { squat: "unsure", hinge: "unsure", press: "unsure", row: "unsure" },
      coachedBefore: false,
      goals: [],
      sport: "",
    },
    availability: {
      days: "3",
      duration: "30",
      time: "morning",
      location: "home",
      space: "",
      floor: "",
      supportSurface: false,
    },
    health: {
      currentInjury: false,
      injuryDetails: "",
      painFrequent: false,
      painAreas: [],
      recentSurgery: false,
      cardiovascular: false,
      respiratory: false,
      metabolic: false,
      neurological: false,
      pregnancy: false,
      postpartum: false,
      acutePain: false,
      dizziness: false,
      uncontrolledBloodPressure: false,
      medication: false,
      medicationDetails: "",
      medicalAdvice: "",
      lowMobility: false,
      balanceProblems: false,
    },
    preferences: {
      mobility: "normal",
      sleep: "good",
      stress: "low",
      style: "fullBody",
      recovery: "normal",
      feedback: "both",
      accessibility: [],
      reminders: false,
      reminderTime: "18:00",
    },
    consentHealth: false,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeProfile(value: unknown): Profile {
  const base = createEmptyProfile();
  if (!isRecord(value)) return base;
  const basics = isRecord(value.basics) ? value.basics : {};
  const training = isRecord(value.training) ? value.training : {};
  const availability = isRecord(value.availability) ? value.availability : {};
  const health = isRecord(value.health) ? value.health : {};
  const preferences = isRecord(value.preferences) ? value.preferences : {};
  const skills = isRecord(training.skills) ? training.skills : {};
  const equipmentList = Array.isArray(value.equipment) ? value.equipment : [];

  const equipment = base.equipment.map((defaultItem) => {
    const source = equipmentList.find((item) => isRecord(item) && item.id === defaultItem.id);
    if (!isRecord(source)) return defaultItem;
    return {
      ...defaultItem,
      enabled: typeof source.enabled === "boolean" ? source.enabled : defaultItem.enabled,
      quantity: typeof source.quantity === "string" ? source.quantity : defaultItem.quantity,
      weights: Array.isArray(source.weights) ? source.weights.filter((item): item is string => typeof item === "string") : [],
      customWeight: typeof source.customWeight === "string" ? source.customWeight : "",
      kind: typeof source.kind === "string" ? source.kind : "",
      resistance: typeof source.resistance === "string" ? source.resistance : "",
      details: typeof source.details === "string" ? source.details : "",
      unknownWeight: typeof source.unknownWeight === "boolean" ? source.unknownWeight : false,
    };
  });

  const merged = {
    ...base,
    basics: { ...base.basics, ...basics },
    equipment,
    equipmentAnswered: value.equipmentAnswered === true,
    noEquipment: value.noEquipment === true,
    training: {
      ...base.training,
      ...training,
      skills: { ...base.training.skills, ...skills },
      goals: Array.isArray(training.goals) ? training.goals.filter((goal): goal is Goal => ["technique", "strength", "muscle", "endurance", "weight", "health", "sport"].includes(String(goal))) : [],
    },
    availability: { ...base.availability, ...availability },
    health: { ...base.health, ...health },
    preferences: { ...base.preferences, ...preferences },
    consentHealth: value.consentHealth === true,
  } as Profile;

  if (!["metric", "imperial"].includes(String(merged.basics.units))) merged.basics.units = "metric";
  if (!["absolute", "beginner", "intermediate"].includes(String(merged.training.level))) merged.training.level = "absolute";
  if (!["visual", "audio", "both"].includes(String(merged.preferences.feedback))) merged.preferences.feedback = "both";
  if (!Array.isArray(merged.preferences.accessibility)) merged.preferences.accessibility = [];
  if (!Array.isArray(merged.health.painAreas)) merged.health.painAreas = [];
  return merged;
}

export function equipmentItem(profile: Profile, id: EquipmentId): EquipmentItem | undefined {
  return profile.equipment.find((item) => item.id === id);
}

export function getHeightCm(profile: Profile): number | null {
  const basics = profile.basics;
  if (basics.units === "metric") {
    const height = Number(basics.heightCm);
    return Number.isFinite(height) && height > 0 ? height : null;
  }
  const feet = Number(basics.heightFeet);
  const inches = Number(basics.heightInches || 0);
  if (!Number.isFinite(feet) || !Number.isFinite(inches) || feet <= 0 || inches < 0) return null;
  return feet * 30.48 + inches * 2.54;
}

export function getWeightKg(profile: Profile): number | null {
  const value = Number(profile.basics.units === "metric" ? profile.basics.weightKg : profile.basics.weightLb);
  if (!Number.isFinite(value) || value <= 0) return null;
  return profile.basics.units === "imperial" ? value * 0.45359237 : value;
}

export function getBmi(profile: Profile): number | null {
  const heightCm = getHeightCm(profile);
  const weightKg = getWeightKg(profile);
  if (!heightCm || !weightKg) return null;
  const heightM = heightCm / 100;
  const result = weightKg / (heightM * heightM);
  return Number.isFinite(result) ? result : null;
}

export function getBmiCategory(bmi: number, age: number): string {
  if (age < 18) return "En menores se interpreta con percentiles por edad y sexo; no se muestra una categoría adulta.";
  if (bmi < 18.5) return "Por debajo del rango de referencia adulto";
  if (bmi < 25) return "Rango de referencia adulto";
  if (bmi < 30) return "Por encima del rango de referencia adulto";
  return "Rango alto de referencia adulto";
}

export function isProfileComplete(profile: Profile): boolean {
  const age = Number(profile.basics.age);
  const height = getHeightCm(profile);
  const weight = getWeightKg(profile);
  const validBodyData = age >= 13 && age <= 110 && Boolean(height && height >= 90 && height <= 240) && Boolean(weight && weight >= 25 && weight <= 400);
  const equipmentChosen = profile.equipmentAnswered && (profile.noEquipment || profile.equipment.some((item) => item.enabled));
  const trainingReady = profile.training.goals.length > 0 && Number(profile.availability.days) >= 1 && Number(profile.availability.days) <= 7;
  return validBodyData && equipmentChosen && trainingReady && Boolean(profile.availability.duration);
}

export function getSafetyStatus(profile: Profile): { blocking: string[]; cautions: string[] } {
  const blocking: string[] = [];
  const cautions: string[] = [];
  const health = profile.health;
  const age = Number(profile.basics.age);

  if (health.acutePain) blocking.push("Has indicado dolor agudo.");
  if (health.currentInjury) blocking.push("Has indicado una lesión actual.");
  if (health.recentSurgery) blocking.push("Has indicado una cirugía reciente.");
  if (health.pregnancy || health.postpartum) blocking.push("Embarazo o posparto requiere valoración profesional antes de una rutina.");
  if (health.cardiovascular || health.uncontrolledBloodPressure) blocking.push("Has señalado una condición cardiovascular o presión arterial no controlada.");
  if (health.respiratory || health.metabolic || health.neurological) blocking.push("Has señalado una condición médica que necesita orientación individual antes de entrenar.");
  if (health.dizziness) blocking.push("Has indicado mareos o desmayos.");
  if (age > 0 && age < 18) cautions.push("Para menores de 18 años, busca supervisión de una persona adulta y orientación profesional; no se sugieren cargas automáticas.");
  if (age >= 65) cautions.push("Por edad, prioriza técnica, apoyos estables, movilidad y cargas ligeras; consulta si tienes dudas.");
  if (health.painFrequent) cautions.push("El dolor frecuente merece valoración; no entrenes a través del dolor.");
  if (health.medication) cautions.push("Revisa con un profesional si tu medicación cambia cómo respondes al ejercicio.");
  if (health.medicalAdvice.trim()) cautions.push("Sigue primero las indicaciones de tu profesional sanitario.");
  if (health.lowMobility || profile.preferences.mobility === "limited") cautions.push("Se priorizan movimientos apoyados y rangos cómodos.");
  if (health.balanceProblems) cautions.push("Se priorizan ejercicios junto a un apoyo estable.");
  if (profile.preferences.sleep === "poor" || profile.preferences.stress === "high" || profile.preferences.recovery === "low") {
    cautions.push("Por recuperación baja, reduce el esfuerzo y deja margen; hoy puedes elegir una sesión más suave.");
  }

  return { blocking: [...new Set(blocking)], cautions: [...new Set(cautions)] };
}

function hasEquipment(profile: Profile, id: EquipmentId): boolean {
  if (id === "bodyweight") return true;
  if (profile.noEquipment) return false;
  return profile.equipment.some((item) => item.id === id && item.enabled);
}

function selectedEquipmentLabel(profile: Profile, exercise: Exercise): string {
  if (exercise.equipmentAny.includes("bodyweight") && exercise.equipmentAny.length === 1) return "Peso corporal";
  const candidates = exercise.equipmentAny.filter((id) => hasEquipment(profile, id));
  if (candidates.includes("machines")) return "Máquina / polea";
  if (candidates.includes("bands")) return "Banda elástica";
  if (candidates.includes("dumbbells")) return "Mancuernas";
  if (candidates.includes("kettlebells")) return "Kettlebell";
  if (candidates.includes("bar")) return "Barra";
  if (candidates.includes("other")) return "Otro";
  return "Peso corporal";
}

function getExerciseVariant(exercise: Exercise, profile: Profile): string {
  if (exercise.id === "chair-stand") {
    return profile.health.painAreas.includes("Rodillas") || profile.health.painFrequent
      ? "Sentadilla a silla, rango corto y cómodo"
      : "Silla firme como referencia de profundidad";
  }
  if (exercise.id === "seated-row") {
    if (hasEquipment(profile, "machines")) return "Remo sentado en polea o máquina, carga ligera";
    if (hasEquipment(profile, "bands")) return "Remo sentado con banda; anclaje seguro";
    return "Remo con mancuerna y apoyo, un lado cada vez";
  }
  if (exercise.id === "seated-press") return "Sentado con respaldo y carga confirmada por ti";
  if (exercise.id === "wall-pushup") return "Flexión inclinada en pared";
  return exercise.name;
}

function getLoadGuidance(profile: Profile, exercise: Exercise): string {
  if (exercise.equipmentAny.includes("bodyweight") && exercise.equipmentAny.length === 1) {
    return "Sin carga externa. Primero practica un recorrido cómodo y controlado.";
  }
  const ids = exercise.equipmentAny.filter((id) => id !== "bodyweight");
  const available = ids
    .map((id) => equipmentItem(profile, id))
    .filter((item): item is EquipmentItem => Boolean(item?.enabled));
  const weights = available.flatMap((item) => [...item.weights, item.customWeight].map(Number)).filter((weight) => Number.isFinite(weight) && weight > 0).sort((a, b) => a - b);
  const unit = profile.basics.units === "imperial" ? "lb" : "kg";
  if (available.some((item) => item.unknownWeight) || weights.length === 0) {
    return "No se asigna una carga. Empieza sin peso o identifica primero la carga más ligera; confirma el peso real y deja 3+ repeticiones en reserva.";
  }
  const range = weights.length > 1 ? `${weights[0]}–${weights[1]}` : `${weights[0]}`;
  return `Inventario disponible: ${range} ${unit}. No es una prescripción: elige y registra tú la carga más ligera que mantenga técnica y esfuerzo cómodo.`;
}

export function generateRoutine(profile: Profile): PlannedExercise[] {
  if (!isProfileComplete(profile) || getSafetyStatus(profile).blocking.length > 0) return [];

  const selectedGoals = profile.training.goals;
  const strengthGoal = selectedGoals.includes("strength");
  const enduranceGoal = selectedGoals.includes("endurance");
  const recoveryReduced = profile.preferences.sleep === "poor" || profile.preferences.stress === "high" || profile.preferences.recovery === "low";
  const kneePain = profile.health.painAreas.includes("Rodillas");
  const backPain = profile.health.painAreas.includes("Zona lumbar");
  const limitedMobility = profile.health.lowMobility || profile.preferences.mobility === "limited";
  const balanced = profile.health.balanceProblems;

  const age = Number(profile.basics.age);
  const candidates = EXERCISES.filter((exercise) => {
    const available = exercise.equipmentAny.some((id) => hasEquipment(profile, id));
    if (!available) return false;
    if (age > 0 && age < 18 && exercise.equipmentAny.some((id) => id !== "bodyweight")) return false;
    if (exercise.id === "chair-stand" && !profile.availability.supportSurface) return false;
    if ((exercise.id === "side-leg-raise" || exercise.id === "back-leg-raise") && !profile.availability.supportSurface) return false;
    if (exercise.id === "seated-press" && !hasEquipment(profile, "machines") && !profile.availability.supportSurface) return false;
    if (exercise.id === "seated-row" && hasEquipment(profile, "dumbbells") && !hasEquipment(profile, "machines") && !hasEquipment(profile, "bands") && !profile.availability.supportSurface) return false;
    if (backPain && exercise.limitation === "back") return false;
    if (balanced && exercise.limitation === "balance" && !profile.availability.supportSurface) return false;
    if (limitedMobility && exercise.id === "hip-hinge") return false;
    return true;
  });

  const desiredByDuration: Record<string, number> = { "15": 3, "20": 3, "30": 4, "45": 5, "60": 6 };
  const duration = desiredByDuration[profile.availability.duration] ? profile.availability.duration : "30";
  let count = desiredByDuration[duration];
  if (profile.training.level === "absolute") count = Math.min(count, 3);
  else if (profile.training.level === "beginner") count = Math.min(count, 4);
  else count = Math.min(count, 6);
  if (recoveryReduced) count = Math.max(2, count - 1);
  if (ageAtLeast(profile, 65)) count = Math.min(count, 4);

  const priority = ["chair-stand", "wall-pushup", "seated-row", "hip-hinge", "biceps-curl", "seated-press", "heel-raise", "side-leg-raise", "back-leg-raise"];
  const ordered = [...candidates].sort((a, b) => priority.indexOf(a.id) - priority.indexOf(b.id));
  const chosen = ordered.slice(0, count);
  const sets = profile.training.level === "intermediate" ? 3 : 2;
  const safeSets = recoveryReduced || (Number(profile.basics.age) > 0 && Number(profile.basics.age) < 18)
    ? 1
    : ageAtLeast(profile, 65)
      ? Math.min(sets, 2)
      : sets;
  const reps = Number(profile.basics.age) > 0 && Number(profile.basics.age) < 18
    ? "8–10, controladas"
    : strengthGoal
      ? "6–10"
      : enduranceGoal
        ? "12–15"
        : "8–12";
  const restSeconds = profile.preferences.style === "circuit" ? 45 : strengthGoal ? 90 : profile.training.level === "absolute" ? 90 : 60;

  return chosen.map((exercise) => ({
    ...exercise,
    variant: getExerciseVariant(exercise, profile),
    sets: safeSets,
    reps,
    restSeconds,
    equipmentType: selectedEquipmentLabel(profile, exercise),
    loadGuidance: getLoadGuidance(profile, exercise),
  }));
}

function ageAtLeast(profile: Profile, age: number): boolean {
  const value = Number(profile.basics.age);
  return Number.isFinite(value) && value >= age;
}

export function formatProfileWeight(profile: Profile): string {
  const weight = getWeightKg(profile);
  if (!weight) return "—";
  if (profile.basics.units === "imperial") return `${Math.round(weight / 0.45359237)} lb`;
  return `${Math.round(weight * 10) / 10} kg`;
}

export function formatProfileHeight(profile: Profile): string {
  const height = getHeightCm(profile);
  if (!height) return "—";
  if (profile.basics.units === "imperial") {
    const totalInches = height / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches - feet * 12);
    return `${feet}′ ${inches}″`;
  }
  return `${Math.round(height)} cm`;
}

export function formatShortDate(date: string | Date): string {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) return "Fecha pendiente";
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" }).format(value);
}
