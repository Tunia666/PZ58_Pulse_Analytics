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
const formatNumber = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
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
function drawChart(key, label, maxValue, average) {
  chart.replaceChildren();
  // TODO 1: получите максимальное значение rows по ключу key.
  chart.setAttribute("aria-label", `${label} по месяцам`);
  chart.append(svgElement("text", { x: 24, y: 30, "font-size": 21, "font-weight": 700 }, label));
  if (!rows.length) {
    chart.append(svgElement("text", { x: 24, y: 68, "font-size": 16 }, "Нет данных"));
    return;
  }
  // TODO 2: определите ширину столбца и масштаб по высоте.
  const left = 24;
  const right = chart.viewBox.baseVal.width - left;
  const bottom = chart.viewBox.baseVal.height - 44;
  const scale = (bottom - 68) / (maxValue || 1);
  const step = (right - left) / rows.length;
  const barWidth = step * 0.62;
  // TODO 3: в цикле создайте <rect> и <text> для каждого месяца через svgElement.
  rows.forEach((item, index) => {
    const center = left + step * (index + 0.5);
    const height = item[key] * scale;
    chart.append(
      svgElement("rect", { x: center - barWidth / 2, y: bottom - height,
        width: barWidth, height, rx: 4, fill: "#294c7b" }),
      svgElement("text", { x: center, y: bottom + 25,
        "text-anchor": "middle", "font-size": 17, fill: "#29415e" }, item.month),
    );
  });
  // TODO 4: добавьте элементы в chart, не забыв подписи значений и ось X.
  const averageY = bottom - average * scale;
  chart.append(
    svgElement("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: "#567087" }),
    svgElement("line", { x1: left, y1: averageY, x2: right, y2: averageY,
      stroke: "#a94b19", "stroke-width": 2, "stroke-dasharray": "6 5" }),
    svgElement("text", { x: right, y: 30, "text-anchor": "end",
      "font-size": 17, fill: "#8e3d15" }, `Среднее: ${formatNumber.format(average)}`),
  );
  rows.forEach((item, index) => {
    chart.append(svgElement("text", {
      x: left + step * (index + 0.5), y: bottom - item[key] * scale - 8,
      "text-anchor": "middle", "font-size": 17, fill: "#172d45",
      stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke",
    }, formatNumber.format(item[key])));
  });
}
function updateDashboard() {
  const key = metric.value;
  const label = metric.selectedOptions[0].textContent;
  const values = rows.map((item) => item[key]);
  const total = values.reduce((acc, value) => acc + value, 0);
  const largest = values.reduce((acc, value) => Math.max(acc, value), 0);
  // TODO 5: вызовите drawChart(key) и renderTable(key).
  drawChart(key, label, largest, values.length ? total / values.length : 0);
  renderTable(key);
  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader.
  sum.textContent = total;
  max.textContent = largest;
  metricHeader.textContent = label;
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
    // TODO 7: вызовите updateDashboard.
    updateDashboard();
    if (!rows.length) status.textContent = "Нет данных за этот период";
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  } finally {
    reload.disabled = false;
  }
}
// TODO 8: подпишитесь на изменение metric и на кнопку reload.
metric.addEventListener("change", updateDashboard);
reload.addEventListener("click", loadMetrics);
loadMetrics();
