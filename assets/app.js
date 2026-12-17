const $ = (id) => document.getElementById(id);
const show = (id, html) => ($(id).innerHTML = html);
const fmt = (x, d = 1) =>
  x.toLocaleString("ru-RU", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
const line = (label, value) =>
  `<div class="row item"><span>${label}</span><b>${value}</b></div>`;
const bar = (v, color = "blue") =>
  `<div class="track"><div class="${color}" style="width:${Math.min(v, 100)}%"></div></div>`;
const sections = [...document.querySelectorAll("section")];
const names = [
  "Сводка",
  "Спрос",
  "Подрядчик",
  "Воронка",
  "Конструктор",
  "Решение",
];
document.querySelector("nav").innerHTML = sections
  .map((s, i) => `<a href="#${s.id}">${names[i]}</a>`)
  .join("");
function highlight() {
  const active =
    sections.findLast((s) => s.getBoundingClientRect().top < 155) ||
    sections[0];
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + active.id));
}
addEventListener("scroll", highlight);
highlight();
function tabs(id, labels, start, render) {
  const buttons = labels.map((label, i) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => {
      buttons.forEach((el, j) => el.setAttribute("aria-pressed", j === i));
      render(i);
    };
    $(id).append(b);
    return b;
  });
  buttons[start].click();
}
const { warm, hot, median, evening, months, speed, funnel } = data;
const icons = [
  "M3 17l7-7 4 4 7-9 M14 5h7v7",
  "M12 3a9 9 0 1 0 .01 0M12 7v5l4 2",
  "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z",
  "M9 4a4 4 0 1 0 .01 0M2 21v-2q0-5 7-5t7 5v2M16 5q6 3 0 6M18 15q4 1 4 6",
];
const icon = (i) =>
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icons[i]}"/></svg>`;
show(
  "metrics",
  [
    [
      "Рост тёплого потока",
      "+" + fmt(growth(warm, 2, 0)) + "%",
      "С июня по август",
    ],
    ["Первое касание", median, "Медиана времени ответа"],
    ["Вечерние контакты", evening * 100 + "%", "С 18:30 до 22:30"],
    [
      "Стартовый штат",
      team(minimum).roster[1] + " + 1",
      "Менеджеры и руководитель",
    ],
  ]
    .map(
      ([title, value, sub], i) =>
        `<article><div class="row">${title}<i>${icon(i)}</i></div><strong>${value}</strong><small>${sub}</small></article>`,
    )
    .join(""),
);
function chart(i) {
  const x = (j) => 10 + j * 40,
    y = (v) => 88 - v * 0.43;
  const points = (a) => a.map((v, j) => x(j) + "," + y(v)).join(" ");
  return `<div class="plot"><svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
 <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#2563eb" stop-opacity=".2"/><stop offset="1" stop-color="#2563eb" stop-opacity=".01"/></linearGradient></defs>
 <rect x="${x(i) - 9}" width="18" height="92" fill="#eff5ff"/>
 ${[20, 42, 64, 88].map((v) => `<path d="M0 ${v}H100" stroke="#dbe3ee" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`).join("")}
 <polygon points="10,88 ${points(warm)} 90,88" fill="url(#fade)"/>
 ${[warm, hot].map((a, k) => `<polyline points="${points(a)}" stroke="${k ? "#ed8a16" : "#2563eb"}" fill="none" stroke-width="3" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
 ${[warm, hot].map((a, k) => a.map((v, j) => `<b class="point ${k ? "amber" : ""}" style="left:${x(j)}%;top:${y(v)}%">${v}</b>`).join("")).join("")}
 ${months.map((m, j) => `<span style="left:${x(j)}%" class="${j === i ? "active" : ""}">${m}</span>`).join("")}</div>`;
}
tabs("months", months, 2, (i) => {
  const p = profile(i);
  show(
    "trend",
    '<div class="pair">' +
      [warm, hot]
        .map(
          (a, k) =>
            `<div><small class="dot ${k ? "orange" : ""}">${k ? "Горячие заявки" : "Тёплые контакты"}</small><b>${a[i]}</b> <em>${i ? "+" + fmt(growth(a, i)) + "% за месяц" : "Базовый месяц"}</em></div>`,
        )
        .join("") +
      "</div>" +
      chart(i) +
      `<p>Июнь → август · Тёплые +${fmt(growth(warm, 2, 0))}% · Горячие +${fmt(growth(hot, 2, 0), 0)}%</p>`,
  );
  show(
    "profile",
    `<div class="split"><div class="ring"><b>64%</b>вечером</div><div><small class="dot">18:30–22:30 · 64%</small><b>${fmt(p.high)} конт./ч</b><small class="dot pale">Остальные 20 ч · 36%</small><b>${fmt(p.low)} конт./ч</b></div></div>
 <aside>Вечером поток в <b>${fmt(p.ratio)} раза</b> интенсивнее</aside>
 <p>${months[i]} · ${fmt(p.evening)} вечером и ${fmt(p.rest)} в остальное время. Тёплых контактов на горячую заявку — ${fmt(warm[i] / hot[i])}.</p>
 <p>Оценка по средней доле за период. Почасовых данных нет. Доля контактов не определяет долю труда или размер смены.</p>`,
  );
});
show(
  "peaks",
  [...launches, data.peak]
    .map(
      (v, i) =>
        `<div><small>${["День августа", "Средний запуск", "Максимальный пик", "Пик горячих заявок"][i]}</small><b>${v} / сутки</b>${bar((v / 690) * 100, i ? "gold" : "blue")}</div>`,
    )
    .join(""),
);
show(
  "activity",
  line("Штат / в смене", data.staff + " / " + fmt(data.shift)) +
    "<p>На менеджера за день · " +
    data.calls +
    " попыток звонка, " +
    data.messages +
    " сообщений, " +
    data.phone +
    " мин на телефоне с гудками, " +
    fmt(data.activity) +
    " ч активности.</p>" +
    line(
      "Команда · звонки (попытки) / сообщения",
      "≈ " + Math.round(totals[1]) + " / " + Math.round(totals[2]),
    ) +
    line("Зафиксировано за сутки", fmt(totals[0], 2) + " чел.-ч") +
    bar((totals[0] / 60) * 100) +
    line("Нужно полезной работы", B + " чел.-ч") +
    bar((B / 60) * 100, "gold") +
    "<p>Активность включает ожидание и другие действия. Её нельзя приравнивать к полезной работе или считать разницу резервом.</p>",
);
show(
  "speed",
  line("Медиана первого касания", median) +
    speed
      .map(
        (v, i) =>
          line(
            [
              "Ответ за 15 минут",
              "Ответ за 3 рабочих часа",
              "Сначала отвечает только автоматика",
            ][i],
            v + "%",
          ) + bar(v, "gold"),
      )
      .join(""),
);
tabs("groups", ["Тёплые контакты", "Горячие заявки"], 0, (i) =>
  show(
    "funnel",
    funnel[i]
      .map(
        (v, j) =>
          line(
            [
              "Входящий поток",
              "Начали диалог",
              "Оформили заказ или внесли деньги",
              "Полностью оплатили за 14 дней",
            ][j],
            v + "%",
          ) + bar(v, i ? "gold" : "blue"),
      )
      .join(""),
  ),
);
const [w, h] = funnel.map((a) => a[3]);
show(
  "conversion",
  `<h3>Приоритет горячих заявок</h3><strong>×${fmt(h / w, 2)}</strong>Во столько раз выше конверсия в полную оплату за 14 дней у горячих заявок (${h}% против ${w}%).<p>Группы могут пересекаться. Складывать результаты для прогноза продаж нельзя.</p>`,
);
show("min", minimum);
let scenario;
function update() {
  const n = +$("size").value,
    k = +$("share").value,
    t = team(n),
    f = forecast(n, scenario, k);
  show("num", n);
  show("pct", k + "%");
  show(
    "team",
    `<strong class="${t.load > 100 ? "red" : t.load < 90 ? "green" : ""}">${fmt(t.load)}% · ${t.status}</strong>` +
      bar(t.load, t.load > 100 ? "danger" : t.load < 90 ? "ok" : "blue") +
      line("Ресурс смены", t.capacity + " чел.-ч") +
      line("На менеджера", fmt(t.each, 2) + " ч") +
      line(
        "Баланс ресурсов",
        (t.balance > 0 ? "+" : "") + t.balance + " чел.-ч",
      ) +
      "<h3>Штат для ежедневной работы</h3>" +
      t.roster
        .map((v, i) =>
          line(
            [
              "График 6/1",
              "График 5/2",
              "5/2 · недоступны 15%",
              "5/2 · недоступны 20%",
            ][i],
            v + " чел.",
          ),
        )
        .join(""),
  );
  show(
    "baseline",
    launches[scenario] + " контактов в сутки · база августа 176",
  );
  show(
    "plan",
    `<b>Обычный день · 48 чел.-ч</b>${bar(k)}<p>Новые клиенты — ${fmt(f.fresh)} ч · Текущие сделки — ${fmt(f.regular)} ч</p>` +
      line("Новые в сценарии", fmt(f.scaled) + " ч") +
      line("Всего за сутки", fmt(f.need) + " чел.-ч") +
      line("Свой ресурс", f.capacity + " чел.-ч") +
      line("Дефицит за сутки", fmt(f.deficit) + " чел.-ч") +
      line("Дополнительно за два дня", fmt(f.extra) + " чел.-ч") +
      `<aside>Менеджеры подрядчика · полных смен в день — <b>${f.external}</b></aside>`,
  );
}
tabs("cases", ["Обычный день", "Запуск", "Максимум"], 1, (i) => {
  scenario = i;
  update();
});
$("size").oninput = $("share").oninput = update;
show(
  "targets",
  "<table><thead><tr><th>Показатель</th><th>Сейчас</th><th>Цель</th></tr></thead><tbody>" +
    [
      ["Медиана первого касания", median, "До 30 мин"],
      ["Ответ за 15 мин", speed[0] + "% общего потока", "≥ 80% горячих заявок"],
      ["Ответ за 3 рабочих часа", speed[1] + "%", "≥ 90%"],
      ["Полная оплата · тёплые", w + "%", "Не ниже текущей"],
      ["Полная оплата · горячие", h + "%", "Не ниже текущей"],
    ]
      .map(
        (a) => "<tr>" + a.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table>",
);
