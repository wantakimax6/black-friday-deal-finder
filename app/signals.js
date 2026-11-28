// DealRadar — deal math and the genuine-deal signal.
// The signal is evidence-based: a deal is a NEW LOW only when a source calls it
// a lowest-ever price; otherwise it is ranked by its discount alone.

export function discountPct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return +(d.was - d.price).toFixed(2);
}

// One of: NEW LOW, STRONG DEAL, GOOD DEAL, ROUTINE.
export function signal(d) {
  if (d.low) return { key: "new-low", label: "NEW LOW", cls: "sig-new" };
  const p = discountPct(d);
  if (p >= 45) return { key: "strong", label: "STRONG DEAL", cls: "sig-strong" };
  if (p >= 25) return { key: "good", label: "GOOD DEAL", cls: "sig-good" };
  return { key: "routine", label: "ROUTINE", cls: "sig-routine" };
}

export function verdict(d) {
  const s = signal(d);
  const p = discountPct(d);
  if (s.key === "new-low")
    return "Buy it now. A source calls this the lowest price ever seen for this product.";
  if (s.key === "strong")
    return (
      "A genuinely strong deal: " + p + "% off list, $" + money(saved(d)) + " saved."
    );
  if (s.key === "good")
    return "A solid deal: " + p + "% off list. Worth it if you need one now.";
  return (
    "A modest cut — only " +
    p +
    "% off. Buy it because you need it, not because of the discount."
  );
}

export function money(n) {
  const s = Number(n).toFixed(2);
  return s.endsWith(".00") ? s.slice(0, -3) : s;
}

export function fmtPrice(n) {
  return "$" + money(n);
}

export function fmtChecked(iso) {
  const d = new Date(iso);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const pad = (x) => String(x).padStart(2, "0");
  return (
    d.getUTCDate() + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear() +
    ", " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + " UTC"
  );
}
