import { prisma } from "../../../../lib/prisma";
import { requireAdmin } from "../../../../lib/requireAdmin";

export async function GET(req, { params }) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const key = await prisma.apiKey.findUnique({
    where: { id: params.id },
    include: { devices: { orderBy: { lastSeen: "desc" } } },
  });
  if (!key) return Response.json({ error: "Key tidak ditemukan" }, { status: 404 });
  return Response.json({ key });
}

export async function PATCH(req, { params }) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = {};

  if ("enabled" in body) data.enabled = Boolean(body.enabled);
  if ("note" in body) data.note = body.note || null;
  if ("maxDevices" in body)
    data.maxDevices = body.maxDevices === "" || body.maxDevices == null ? null : Number(body.maxDevices);
  if ("expiresAt" in body) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  const key = await prisma.apiKey.update({ where: { id: params.id }, data });
  return Response.json({ key });
}

export async function DELETE(req, { params }) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.apiKey.delete({ where: { id: params.id } });
  return Response.json({ ok: true });
}
