const test = require("node:test");
const assert = require("node:assert/strict");
const { warm, hot } = require("../assets/data");
const {
  growth,
  profile,
  totals,
  minimum,
  statusFor,
  team,
  forecast,
} = require("../assets/calculations");
const round = (x) => Number(x.toFixed(1));
test("Помесячный рост и весь период", () => {
  for (const [a, expected] of [
    [warm, [38, 38.6, 91.3]],
    [hot, [55.6, 28.6, 100]],
  ]) {
    assert.equal(growth(a, 0), null);
    assert.deepEqual(
      [growth(a, 1), growth(a, 2), growth(a, 2, 0)].map(round),
      expected,
    );
  }
});
test("Вечерний профиль", () => {
  const { high, low, ratio } = profile(2);
  assert.deepEqual([high, low, ratio].map(round), [28.2, 3.2, 8.9]);
});
test("Подрядчик", () =>
  assert.deepEqual(
    [+totals[0].toFixed(2), ...totals.slice(1).map(Math.round)],
    [57.04, 883, 1086],
  ));
test("Штат и резерв", () => {
  assert.equal(minimum, 7);
  assert.deepEqual(team(7).roster, [9, 10, 12, 13]);
});
test("Границы", () =>
  assert.deepEqual([89.999, 90, 100, 100.001].map(statusFor), [
    "Резерв",
    "Баланс",
    "Баланс",
    "Дефицит",
  ]));
test("Контрольные смены", () => {
  for (const [n, c, l, s] of [
    [3, 21, 228.6, "Дефицит"],
    [6, 42, 114.3, "Дефицит"],
    [7, 49, 98, "Баланс"],
    [8, 56, 85.7, "Резерв"],
    [15, 105, 45.7, "Резерв"],
  ]) {
    const t = team(n);
    assert.deepEqual(
      [t.capacity, round(t.load), t.status, t.balance, t.each],
      [c, l, s, c - 48, 48 / n],
    );
  }
});
test("Три сценария при 50%", () => {
  for (const [i, need, gap, count] of [
    [0, 48, 0, 0],
    [1, 81.3, 32.3, 5],
    [2, 118.1, 69.1, 10],
  ]) {
    const f = forecast(7, i, 50);
    assert.deepEqual(
      [round(f.need), round(f.deficit), f.external, f.capacity],
      [need, gap, count, 49],
    );
  }
});
test("Все 819 комбинаций и крайние доли", () => {
  for (let n = 3; n <= 15; n++)
    for (const [i, v] of [176, 420, 690].entries())
      for (let k = 0; k <= 100; k += 5) {
        const f = forecast(n, i, k);
        assert.ok(Object.values(f).every((x) => Number.isFinite(x) && x >= 0));
        assert.ok(
          Math.abs(f.need - 48 * (1 + (k / 100) * (v / 176 - 1))) < 1e-10,
        );
        assert.equal(f.deficit, Math.max(0, f.need - 7 * n));
        assert.equal(f.extra, 2 * f.deficit);
        assert.equal(f.external, Math.ceil(f.deficit / 7));
      }
});
test("Ошибочные входы", () => {
  for (const a of [
    [NaN, 1, 50],
    [2, 1, 50],
    [16, 1, 50],
    [7, 3, 50],
    [7, 0, 101],
    [7, 0, -5],
    [7, 1, 42],
  ])
    assert.throws(() => forecast(...a), RangeError);
});
