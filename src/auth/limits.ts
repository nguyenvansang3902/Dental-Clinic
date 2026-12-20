// Per-process safeguards for the local single-server deployment.
// Do not retain cookies or client-supplied network headers as keys.
import { digest } from "./crypto";

type Counter = { count: number; until: number };
export function limiter(capacity: number, duration = 60_000) {
  const counters = new Map<string, Counter>();
  return (key: string, limit: number, now = Date.now()) => {
    const id = digest("rate", key);
    let item = counters.get(id);
    if (!item || item.until <= now) {
      if (counters.size >= capacity) {
        for (const [k, v] of counters) if (v.until <= now) counters.delete(k);
        if (counters.size >= capacity) return false;
      }
      item = { count: 0, until: now + duration };
      counters.set(id, item);
    }
    return ++item.count <= limit;
  };
}

export function concurrent(max: number, perClient: number) {
  const active = new Map<string, number>();
  let total = 0;
  return (client: string) => {
    const id = digest("concurrency", client);
    const count = active.get(id) ?? 0;
    if (total >= max || count >= perClient) return null;
    total++;
    active.set(id, count + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      total--;
      const left = active.get(id)! - 1;
      if (left) active.set(id, left);
      else active.delete(id);
    };
  };
}
