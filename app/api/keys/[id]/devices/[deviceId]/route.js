import { prisma } from "../../../../../../lib/prisma";
import { requireAdmin } from "../../../../../../lib/requireAdmin";

export async function PATCH(req, { params }) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const device = await prisma.device.update({
    where: { id: params.deviceId },
    data: { blocked: Boolean(body.blocked) },
  });
  return Response.json({ device });
}

export async function DELETE(req, { params }) {
  if (!requireAdmin(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.device.delete({ where: { id: params.deviceId } });
  return Response.json({ ok: true });
}
