// trendChart.js
// Line chart: monthly revenue (shows trend and seasonality).
// Data (from /sales/monthly): [{ date: "2024-01-01", revenue, units }, ...]
// The chart is built in small steps; the main function at the bottom calls them in order.

// Step 1: turn the date text into a timestamp (date axes need timestamps)
function trendPrepareData(rows) {
  return rows.map(function (r) {
    return { date: ChartUtils.toTime(r.date), revenue: r.revenue };
  });
}

// Step 2: create the empty chart with a hover cursor
function trendCreateChart(root) {
  const chart = root.container.children.push(am5xy.XYChart.new(root, {
    panX: true, wheelX: "panX", wheelY: "zoomX", layout: root.verticalLayout, paddingRight: 50,
  }));
  chart.set("cursor", am5xy.XYCursor.new(root, { behavior: "none" }));
  return chart;
}

// Step 3: create the axes (X = months, Y = money) and their titles
function trendCreateAxes(root, chart) {
  const xAxis = chart.xAxes.push(am5xy.DateAxis.new(root, {
    baseInterval: { timeUnit: "month", count: 1 },
    renderer: am5xy.AxisRendererX.new(root, { minGridDistance: 60 }),
    tooltip: am5.Tooltip.new(root, {}),
  }));
  const yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererY.new(root, {}),
  }));
  ChartUtils.axisTitle(root, xAxis, "Month", false);
  ChartUtils.axisTitle(root, yAxis, "Amount (USD)", true);
  return { xAxis: xAxis, yAxis: yAxis };
}

// Step 4: add one line
function trendAddLine(root, chart, axes, data, name, field, color) {
  const series = chart.series.push(am5xy.LineSeries.new(root, {
    name: name, xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueYField: field, valueXField: "date",
    stroke: am5.color(color), fill: am5.color(color),
    tooltip: am5.Tooltip.new(root, { labelText: "{name}: ${valueY.formatNumber('#,###')}" }),
  }));
  series.strokes.template.setAll({ strokeWidth: 3 });
  series.data.setAll(data);
}

// Step 5: add the legend (after the lines exist)
function trendAddLegend(root, chart) {
  const legend = chart.children.push(am5.Legend.new(root, { centerX: am5.p50, x: am5.p50 }));
  legend.data.setAll(chart.series.values);
}

// Main function (called by the page)
function renderTrendChart(divId, rows) {
  const root = ChartUtils.makeRoot(divId);
  const data = trendPrepareData(rows);
  const chart = trendCreateChart(root);
  const axes = trendCreateAxes(root, chart);
  trendAddLine(root, chart, axes, data, "Revenue", "revenue", "#2e86de");
  trendAddLegend(root, chart);
}
