const base = typeof module === "undefined" ? data : require("./data.js");
const { hours: B, productivity: P, days, launches } = base;
const growth = (series, i, j = i - 1) =>
  j < 0 ? null : (series[i] / series[j] - 1) * 100;
function profile(i) {
  const count = base.warm[i],
    evening = count * base.evening,
    rest = count - evening;
  return {
    evening,
    rest,
    high: evening / 4,
    low: rest / 20,
    ratio: evening / 4 / (rest / 20),
  };
}
const totals = ["activity", "calls", "messages"].map(
  (key) => base[key] * base.shift,
);
const minimum = Math.ceil(B / P);
const statusFor = (x) => (x > 100 ? "Дефицит" : x >= 90 ? "Баланс" : "Резерв");
function team(n) {
  if (!Number.isInteger(n) || n < 3 || n > 15) throw RangeError("Размер смены");
  const capacity = n * P,
    load = (B / capacity) * 100;
  const staff = (s, r = 0) => Math.ceil((n * days) / (s * (1 - r)));
  return {
    capacity,
    load,
    each: B / n,
    balance: capacity - B,
    status: statusFor(load),
    roster: [
      ...base.schedules.map((s) => staff(s)),
      staff(5, 0.15),
      staff(5, 0.2),
    ],
  };
}
function forecast(n, index, percent) {
  if (
    !Number.isInteger(index) ||
    !launches[index] ||
    percent < 0 ||
    percent > 100 ||
    !Number.isInteger(percent) ||
    percent % 5
  )
    throw RangeError("Сценарий");
  const k = percent / 100,
    regular = B * (1 - k),
    fresh = B * k,
    scaled = (fresh * launches[index]) / launches[0];
  const need = regular + scaled,
    { capacity } = team(n),
    deficit = Math.max(0, need - capacity);
  return {
    regular,
    fresh,
    scaled,
    need,
    capacity,
    deficit,
    external: Math.ceil(deficit / P),
    extra: deficit * base.duration,
  };
}
if (typeof module !== "undefined")
  module.exports = {
    growth,
    profile,
    totals,
    minimum,
    statusFor,
    team,
    forecast,
  };
