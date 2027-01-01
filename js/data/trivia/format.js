// Turns the plain text question lists into question objects.
export const parse = (cat, t) => t.trim().split('\n').map((line) => {
  const [q, rest] = line.slice(2).split(' = ');
  const [a, ...no] = rest.split(' | ').map((x) => x.trim());
  return { q, a, no, l: Number(line[0]), cat };
});
// "level thing = answer": the wrong answers come from the other rows.
export const table = (cat, ask, t) => {
  const rows = t.trim().split(/[|\n]/).map((x) => x.trim()).filter(Boolean).map((x) => { const [k, a] = x.slice(2).split(' = '); return { k, a, l: Number(x[0]) }; });
  const answers = [...new Set(rows.map((r) => r.a))];
  return rows.map((r) => ({ q: ask.replace('{}', r.k), a: r.a, pool: answers, l: r.l, cat }));
};
