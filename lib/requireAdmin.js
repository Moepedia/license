import { getSessionFromRequest } from "./auth";

export function requireAdmin(req) {
  const session = getSessionFromRequest(req);
  if (!session) return null;
  return session;
}
