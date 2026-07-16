// All dates are stored in the DB as UTC. These helpers convert to/from
// WIB (Western Indonesia Time, UTC+7) for display & input purposes only.

export function formatWIB(dateInput) {
  if (!dateInput) return "Tanpa batas waktu";
  const d = new Date(dateInput);
  return (
    d.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

// Converts a <input type="datetime-local"> value (interpreted as WIB / UTC+7)
// into a UTC ISO string suitable for sending to the API.
export function wibInputToUtcIso(value) {
  if (!value) return null;
  // value looks like "2026-07-20T15:30" and represents WIB local time
  const utcMs = new Date(value + ":00+07:00").getTime();
  return new Date(utcMs).toISOString();
}

// Converts a stored UTC date into the value needed for a datetime-local input,
// shown in WIB.
export function utcToWibInputValue(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 16);
}
