export function eventFor(previous, next) {
  if (!previous || !next) return null;
  if (['eaten','mistakes','missed','completed'].some(k=>next[k]<previous[k])) return 'reset';
  if (next.eaten>previous.eaten) return 'eat';
  if (next.missed>previous.missed) return 'miss';
  if (next.mistakes>previous.mistakes) return 'wrong';
  return null;
}
export function interpolate(from,to,elapsed,reduced=false) {
  const t=reduced?1:Math.min(1,Math.max(0,elapsed/180));
  return from+(to-from)*(1-(1-t)**3);
}
