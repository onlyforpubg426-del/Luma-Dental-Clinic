export function estimate(s, count, extra) {
  const mult = s.unit === "Tooth" ? count : 1,
    fee = extra ? 2500 : 0,
    fmt = (n) => n.toLocaleString("en-US"),
    cost = (n) => fmt(n * mult * 1000 + fee);
  return {
    breakdown:
      s.unit +
      " × " +
      mult +
      " · PKR " +
      fmt(s.lo * 1000) +
      "–" +
      fmt(s.hi * 1000) +
      " each",
    total: mult ? cost(s.lo) + " – " + cost(s.hi) : "Select a tooth",
    mult,
  };
}
