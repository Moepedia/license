import bcrypt from "bcryptjs";
import { prisma } from "../../../../lib/prisma";
import { signSession, COOKIE_NAME } from "../../../../lib/auth";

export async function POST(req) {
  const { username, password } = await req.json();

  if (!username || !password) {
    return Response.json({ error: "Username dan password wajib diisi" }, { status: 400 });
  }

  const admin = await prisma.adminUser.findUnique({ where: { username } });
  if (!admin) {
    return Response.json({ error: "Username atau password salah" }, { status: 401 });
  }

  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) {
    return Response.json({ error: "Username atau password salah" }, { status: 401 });
  }

  const token = signSession({ sub: admin.id, username: admin.username });

  const res = Response.json({ ok: true });
  res.headers.set(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}${
      process.env.NODE_ENV === "production" ? "; Secure" : ""
    }`
  );
  return res;
}
