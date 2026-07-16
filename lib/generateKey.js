const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no confusing chars (0/O, 1/I)

export function generateKey(prefix = "REXNH-KEY") {
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return `${prefix}-${suffix}`;
}
