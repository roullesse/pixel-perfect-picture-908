// A full discount can result in a zero total. Never substitute a catalogue price.
export function orderTotal(raw: unknown) {
  if (typeof raw !== "number" && (typeof raw !== "string" || !/^\d+(\.\d+)?$/.test(raw)))
    return null;
  const amount = Number(raw);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}
