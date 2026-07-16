import { prisma } from "../../../lib/prisma";

function withCors(res) {
  res.headers.set("Access-Control-Allow-Origin", "*");
  return res;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const checkkey = searchParams.get("checkkey");
  const deviceId = searchParams.get("device_id");

  if (!checkkey) {
    return withCors(Response.json({ valid: false, message: "Missing parameter: checkkey" }));
  }
  if (!deviceId) {
    return withCors(Response.json({ valid: false, message: "Missing parameter: device_id" }));
  }

  const key = await prisma.apiKey.findUnique({ where: { value: checkkey } });

  if (!key) {
    return withCors(Response.json({ valid: false, message: "Key not found" }));
  }
  if (!key.enabled) {
    return withCors(Response.json({ valid: false, message: "Key has been disabled" }));
  }
  if (key.expiresAt && key.expiresAt.getTime() < Date.now()) {
    return withCors(Response.json({ valid: false, message: "Key has expired" }));
  }

  let device = await prisma.device.findUnique({
    where: { apiKeyId_deviceId: { apiKeyId: key.id, deviceId } },
  });

  if (device?.blocked) {
    return withCors(Response.json({ valid: false, message: "This device has been blocked" }));
  }

  if (!device) {
    if (key.maxDevices != null) {
      const deviceCount = await prisma.device.count({ where: { apiKeyId: key.id } });
      if (deviceCount >= key.maxDevices) {
        return withCors(
          Response.json({ valid: false, message: "Device limit reached for this key" })
        );
      }
    }
    device = await prisma.device.create({
      data: { apiKeyId: key.id, deviceId },
    });
  } else {
    device = await prisma.device.update({
      where: { id: device.id },
      data: { lastSeen: new Date(), checkCount: { increment: 1 } },
    });
  }

  return withCors(
    Response.json({
      valid: true,
      message: "Key is valid",
      expiresAt: key.expiresAt ? Math.floor(key.expiresAt.getTime() / 1000) : null,
    })
  );
}

export async function OPTIONS() {
  return withCors(new Response(null, { status: 204 }));
}
