const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const reload = document.querySelector("#reload");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");

let rows = [];
const NS = chart.namespaceURI;

function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) {
    el.setAttribute(key, String(value));
  }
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

  // Размеры холста из viewBox="0 0 800 360" и внутренние отступы
  const width = 800;
  const height = 360;
  const padLeft = 40;
  const padRight = 40;
  const padTop = 36;
  const padBottom = 42;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baselineY = height - padBottom;

  // TODO 1: получите максимальное значение rows по ключу key
  const maxValue = Math.max(...rows.map((item) => Number(item[key]) || 0), 1);

  // TODO 2: определите ширину столбца и масштаб по высоте
  const step = plotWidth / rows.length;
  const barWidth = Math.max(12, step * 0.62);
  const scaleY = plotHeight / maxValue;

  // TODO 4 (часть 1): ось X
  const axisX = svgElement("line", {
    x1: padLeft,
    y1: baselineY,
    x2: width - padRight,
    y2: baselineY,
    stroke: "#cbd5e5",
    "stroke-width": 2,
  });
  chart.append(axisX);

  // TODO 3 и TODO 4 (часть 2): столбцы, подписи значений и названия месяцев
  rows.forEach((item, index) => {
    const value = Number(item[key]) || 0;
    const barHeight = value * scaleY;
    const centerX = padLeft + step * index + step / 2;
    const barX = centerX - barWidth / 2;
    const barY = baselineY - barHeight;

    // Столбец диаграммы
    const rect = svgElement("rect", {
      x: barX,
      y: barY,
      width: barWidth,
      height: barHeight,
      rx: 6,
      fill: "#3158d5",
    });

    // Значение над столбцом
    const valueLabel = svgElement(
      "text",
      {
        x: centerX,
        y: barY - 8,
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 700,
        fill: "#1d3564",
      },
      value
    );

    // Подпись месяца под осью X
    const monthLabel = svgElement(
      "text",
      {
        x: centerX,
        y: baselineY + 22,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#4b5d78",
      },
      item.month
    );

    chart.append(rect, valueLabel, monthLabel);
  });
}

function updateDashboard() {
  const key = metric.value;

  // TODO 5: вызовите drawChart(key) и renderTable(key)
  drawChart(key);
  renderTable(key);

  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader
  const selectedOption = metric.options[metric.selectedIndex];
  if (selectedOption) {
    metricHeader.textContent = selectedOption.textContent;
  }

  if (!rows.length) {
    sum.textContent = "—";
    max.textContent = "—";
    return;
  }

  const values = rows.map((item) => Number(item[key]) || 0);
  const totalSum = values.reduce((acc, val) => acc + val, 0);
  const maxVal = Math.max(...values);

  sum.textContent = totalSum.toLocaleString("ru-RU");
  max.textContent = maxVal.toLocaleString("ru-RU");
}

async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  reload.disabled = true;

  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";

    // TODO 7: вызовите updateDashboard
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  } finally {
    reload.disabled = false;
  }
}

// TODO 8: подпишитесь на изменение metric и на кнопку reload
metric.addEventListener("change", updateDashboard);
reload.addEventListener("click", loadMetrics);

loadMetrics();
