// targetsChart.js
// Monthly revenue (columns) against the monthly target (line).
// Green column = target reached, red column = month below target.
// Data (from /targets/monthly): [{ date: "2024-01-01", revenue, target }, ...]
// Answers: "Which months are below target?"

// Step 1: turn the date text into a timestamp
function targetsPrepareData(rows) {
  return rows.map(function (r) {
    return { date: ChartUtils.toTime(r.date), revenue: r.revenue, target: r.target };
  });
}

// Step 2: create the empty chart with a hover cursor
function targetsCreateChart(root) {
  const chart = root.container.children.push(am5xy.XYChart.new(root, {
    panX: true, wheelX: "panX", wheelY: "zoomX", layout: root.verticalLayout, paddingRight: 50,
  }));
  chart.set("cursor", am5xy.XYCursor.new(root, { behavior: "none" }));
  return chart;
}

// Step 3: axes (X = months, Y = money)
function targetsCreateAxes(root, chart) {
  const xAxis = chart.xAxes.push(am5xy.DateAxis.new(root, {
    baseInterval: { timeUnit: "month", count: 1 },
    renderer: am5xy.AxisRendererX.new(root, { minGridDistance: 50 }),
    tooltip: am5.Tooltip.new(root, {}),
  }));
  const yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererY.new(root, {}),
  }));
  ChartUtils.axisTitle(root, xAxis, "Month", false);
  ChartUtils.axisTitle(root, yAxis, "Revenue (USD)", true);
  return { xAxis: xAxis, yAxis: yAxis };
}

// Step 4: color each column: red when revenue < target, green otherwise
function targetsColorColumns(columns) {
  const colorFor = function (fallback, target) {
    const d = target.dataItem && target.dataItem.dataContext;
    if (!d) return fallback;
    return am5.color(d.revenue < d.target ? ChartUtils.COLORS_BAD : ChartUtils.COLORS_OK);
  };
  columns.columns.template.adapters.add("fill", colorFor);
  columns.columns.template.adapters.add("stroke", colorFor);
}

// Step 5: the columns = actual revenue
function targetsAddColumns(root, chart, axes, data) {
  const columns = chart.series.push(am5xy.ColumnSeries.new(root, {
    name: "Revenue", xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueYField: "revenue", valueXField: "date",
    fill: am5.color(ChartUtils.COLORS_OK), stroke: am5.color(ChartUtils.COLORS_OK),
    tooltip: am5.Tooltip.new(root, { labelText: "Revenue: ${valueY.formatNumber('#,###')}" }),
  }));
  columns.columns.template.setAll({ width: am5.percent(70), cornerRadiusTL: 4, cornerRadiusTR: 4 });
  targetsColorColumns(columns);
  columns.data.setAll(data);
}

// Step 6: the dashed line = target
function targetsAddLine(root, chart, axes, data) {
  const line = chart.series.push(am5xy.LineSeries.new(root, {
    name: "Target", xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueYField: "target", valueXField: "date",
    stroke: am5.color("#34495e"), fill: am5.color("#34495e"),
    tooltip: am5.Tooltip.new(root, { labelText: "Target: ${valueY.formatNumber('#,###')}" }),
  }));
  line.strokes.template.setAll({ strokeWidth: 3, strokeDasharray: [6, 4] });
  line.data.setAll(data);
}

// Step 7: the legend
function targetsAddLegend(root, chart) {
  const legend = chart.children.push(am5.Legend.new(root, { centerX: am5.p50, x: am5.p50 }));
  legend.data.setAll(chart.series.values);
}

// Main function (called by the page)
function renderTargetsChart(divId, rows) {
  const root = ChartUtils.makeRoot(divId);
  const data = targetsPrepareData(rows);
  const chart = targetsCreateChart(root);
  const axes = targetsCreateAxes(root, chart);
  targetsAddColumns(root, chart, axes, data);
  targetsAddLine(root, chart, axes, data);
  targetsAddLegend(root, chart);
}
