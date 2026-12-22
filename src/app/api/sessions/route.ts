import { db } from "@/db";
import { trainingSessions, type SessionEntry } from "@/db/schema";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNumberBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

export async function GET() {
  try {
    const sessions = await db
      .select()
      .from(trainingSessions)
      .orderBy(desc(trainingSessions.completedAt))
      .limit(60);
    return Response.json({ sessions });
  } catch {
    return Response.json({ error: "No se pudo cargar el historial." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return Response.json({ error: "El registro enviado no es válido." }, { status: 400 });
    }

    const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
    const durationMinutes = body.durationMinutes;
    const perceivedEffort = body.perceivedEffort;
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : null;

    if (
      !title ||
      !isNumberBetween(durationMinutes, 0, 360) ||
      !Number.isInteger(durationMinutes) ||
      (perceivedEffort !== null && perceivedEffort !== undefined && !isNumberBetween(perceivedEffort, 1, 10)) ||
      !Array.isArray(body.entries) ||
      body.entries.length < 1 ||
      body.entries.length > 30
    ) {
      return Response.json({ error: "Revisa el nombre, duración y ejercicios del registro." }, { status: 400 });
    }

    const entries: SessionEntry[] = [];
    for (const item of body.entries) {
      if (!isRecord(item)) {
        return Response.json({ error: "Hay un ejercicio con datos no válidos." }, { status: 400 });
      }
      const exercise = typeof item.exercise === "string" ? item.exercise.trim().slice(0, 100) : "";
      const equipmentType = typeof item.equipmentType === "string" ? item.equipmentType.trim().slice(0, 50) : "Peso corporal";
      const weightKg = item.weightKg === null || item.weightKg === undefined ? null : item.weightKg;
      const reps = item.reps;
      const sets = item.sets;
      const rpe = item.rpe === null || item.rpe === undefined ? null : item.rpe;
      const entryNote = typeof item.note === "string" ? item.note.trim().slice(0, 300) : undefined;

      if (
        !exercise ||
        (weightKg !== null && !isNumberBetween(weightKg, 0, 500)) ||
        !isNumberBetween(reps, 0, 1000) ||
        !Number.isInteger(reps) ||
        !isNumberBetween(sets, 1, 50) ||
        !Number.isInteger(sets) ||
        (rpe !== null && !isNumberBetween(rpe, 1, 10))
      ) {
        return Response.json({ error: `Revisa los datos de ${exercise || "un ejercicio"}.` }, { status: 400 });
      }

      entries.push({ exercise, equipmentType, weightKg, reps, sets, rpe, note: entryNote });
    }

    const [saved] = await db
      .insert(trainingSessions)
      .values({
        title,
        durationMinutes,
        perceivedEffort: typeof perceivedEffort === "number" ? perceivedEffort : null,
        note,
        entries,
      })
      .returning();

    return Response.json({ session: saved }, { status: 201 });
  } catch {
    return Response.json({ error: "No se pudo guardar la sesión." }, { status: 500 });
  }
}
