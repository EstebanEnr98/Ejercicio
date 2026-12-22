import { db } from "@/db";
import { memberProfiles, trainingSessions, type StoredProfile } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  try {
    const [row] = await db
      .select({ data: memberProfiles.data })
      .from(memberProfiles)
      .where(eq(memberProfiles.id, "local"))
      .limit(1);

    return Response.json({ profile: row?.data ?? null });
  } catch {
    return Response.json({ error: "No se pudo leer el perfil." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isRecord(body) || !isRecord(body.profile)) {
      return Response.json({ error: "El perfil enviado no es válido." }, { status: 400 });
    }

    const profile = { ...body.profile };
    if (profile.consentHealth !== true) {
      delete profile.health;
    }
    const storedProfile = profile as unknown as StoredProfile;

    const [saved] = await db
      .insert(memberProfiles)
      .values({ id: "local", data: storedProfile })
      .onConflictDoUpdate({
        target: memberProfiles.id,
        set: { data: storedProfile, updatedAt: new Date() },
      })
      .returning({ data: memberProfiles.data });

    return Response.json({ profile: saved.data });
  } catch {
    return Response.json({ error: "No se pudo guardar el perfil." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await db.transaction(async (transaction) => {
      await transaction.delete(trainingSessions);
      await transaction.delete(memberProfiles);
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "No se pudieron borrar los datos." }, { status: 500 });
  }
}
