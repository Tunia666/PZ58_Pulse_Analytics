const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
const reload = document.querySelector("#reload");

let rows = [];
const NS = "http://www.w3.org/2000/svg";

function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}

function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}

function drawChart(key) {
  chart.replaceChildren();
  if (!rows.length) return;

  // TODO 1: получите максимальное значение rows по ключу key.
  const maxValue = Math.max(...rows.map((item) => Number(item[key]) || 0), 1);

  // TODO 2: определите ширину столбца и масштаб по высоте.
  const viewBox = chart.viewBox.baseVal;
  const width = viewBox && viewBox.width ? viewBox.width : 800;
  const height = viewBox && viewBox.height ? viewBox.height : 320;

  const padLeft = 30;
  const padRight = 30;
  const padTop = 36;
  const padBottom = 38;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baseY = height - padBottom;

  const step = plotWidth / rows.length;
  const barWidth = Math.max(12, step * 0.62);

  // TODO 3 & 4: в цикле создайте <rect> и <text> для каждого месяца через svgElement и добавьте в chart.
  const axisX = svgElement("line", {
    x1: padLeft,
    y1: baseY,
    x2: width - padRight,
    y2: baseY,
    stroke: "#cbd5e1",
    "stroke-width": 2,
  });
  chart.append(axisX);

  rows.forEach((item, index) => {
    const val = Number(item[key]) || 0;
    const barHeight = (val / maxValue) * plotHeight;
    const x = padLeft + index * step + (step - barWidth) / 2;
    const y = baseY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x: x.toFixed(1),
      y: y.toFixed(1),
      width: barWidth.toFixed(1),
      height: barHeight.toFixed(1),
      rx: 6,
      fill: "#2563eb",
    });

    const valueLabel = svgElement(
      "text",
      {
        x: centerX.toFixed(1),
        y: (y - 8).toFixed(1),
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": "600",
        fill: "#0f172a",
      },
      val
    );

    const monthLabel = svgElement(
      "text",
      {
        x: centerX.toFixed(1),
        y: (baseY + 20).toFixed(1),
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#475569",
      },
      item.month
    );

    chart.append(rect, valueLabel, monthLabel);
  });
}

function updateDashboard() {
  const key = metric.value;

  // TODO 5: вызовите drawChart(key) и renderTable(key).
  drawChart(key);
  renderTable(key);

  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader.
  const values = rows.map((item) => Number(item[key]) || 0);
  const totalSum = values.reduce((acc, val) => acc + val, 0);
  const maxVal = values.length ? Math.max(...values) : 0;

  sum.textContent = new Intl.NumberFormat("ru-RU").format(totalSum);
  max.textContent = new Intl.NumberFormat("ru-RU").format(maxVal);

  const selectedOption = metric.options[metric.selectedIndex];
  if (metricHeader && selectedOption) {
    metricHeader.textContent = selectedOption.textContent;
  }
}

async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";

    // TODO 7: вызовите updateDashboard.
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}

// TODO 8: подпишитесь на изменение metric и на кнопку reload.
metric.addEventListener("change", updateDashboard);
if (reload) {
  reload.addEventListener("click", loadMetrics);
}

loadMetrics();
