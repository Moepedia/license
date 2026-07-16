import { prisma } from "../../../lib/prisma";
import { requireAdmin } from "../../../lib/requireAdmin";
import { generateKey } from "../../../lib/generateKey";

export async function GET(req) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const keys = await prisma.apiKey.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { devices: true } } },
  });
  return Response.json({ keys });
}

export async function POST(req) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { note, maxDevices, expiresAt, customKey } = body;

  const value = customKey && customKey.trim() ? customKey.trim() : generateKey();

  const key = await prisma.apiKey.create({
    data: {
      value,
      note: note || null,
      maxDevices: maxDevices === "" || maxDevices == null ? null : Number(maxDevices),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    },
  });

  return Response.json({ key });
}
