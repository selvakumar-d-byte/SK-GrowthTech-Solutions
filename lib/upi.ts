export function upiLink({ pa, pn, am, tn }: { pa: string; pn: string; am: number; tn: string }) {
  const enc = (s: string) => encodeURIComponent(s);
  // Keep "@" readable, some UPI apps do not accept %40 in the payee address
  return `upi://pay?pa=${enc(pa).replace("%40", "@")}&pn=${enc(pn)}&am=${am.toFixed(2)}&cu=INR&tn=${enc(tn)}`;
}

export function paymentRef(applicationId: string) {
  return `SKGT-${applicationId.slice(0, 8).toUpperCase()}`;
}