// topProductsChart.js
// Horizontal bars: top 10 products by the chosen metric.
// Data (from /sales/by-product): [{ product, category, revenue, units, ... }, ...]
// metric = "revenue" | "units" (chosen with radio buttons on the page)
// Answers: "Which products are best sellers, and which bring the most revenue?"

// Step 1: sort by the chosen metric and keep the first 10
function topPrepareData(rows, metric) {
  return rows.slice()
    .sort(function (a, b) { return b[metric] - a[metric]; })
    .slice(0, 10);
}

// Step 2: create the empty chart
function topCreateChart(root) {
  return root.container.children.push(am5xy.XYChart.new(root, {
    panX: false, panY: false, layout: root.verticalLayout, paddingRight: 50,
  }));
}

// Step 3: axes (Y = product names, X = the chosen metric)
function topCreateAxes(root, chart, metric) {
  const yAxis = chart.yAxes.push(am5xy.CategoryAxis.new(root, {
    categoryField: "product",
    renderer: am5xy.AxisRendererY.new(root, { inversed: true, minGridDistance: 18 }),
  }));
  const xAxis = chart.xAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererX.new(root, {}),
  }));
  ChartUtils.axisTitle(root, xAxis, ChartUtils.METRIC_LABEL[metric], false);
  return { xAxis: xAxis, yAxis: yAxis };
}

// Step 4: color each bar by its product category (same colors as the other charts)
function topColorBars(series) {
  const colorFor = function (fallback, target) {
    const d = target.dataItem && target.dataItem.dataContext;
    return d ? am5.color(ChartUtils.categoryColor(d.category)) : fallback;
  };
  series.columns.template.adapters.add("fill", colorFor);
  series.columns.template.adapters.add("stroke", colorFor);
}

// Step 5: the bars
function topAddSeries(root, chart, axes, data, metric) {
  const series = chart.series.push(am5xy.ColumnSeries.new(root, {
    name: metric, xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueXField: metric, categoryYField: "product",
    tooltip: am5.Tooltip.new(root, {
      labelText: "{categoryY} ({category}): {valueX.formatNumber('#,###')}",
    }),
  }));
  series.columns.template.setAll({ cornerRadiusTR: 5, cornerRadiusBR: 5, height: am5.percent(70) });
  topColorBars(series);

  axes.yAxis.data.setAll(data);
  series.data.setAll(data);
  series.appear(800);
}

// Main function (called by the page)
function renderTopProductsChart(divId, rows, metric) {
  const root = ChartUtils.makeRoot(divId);
  const data = topPrepareData(rows, metric);
  const chart = topCreateChart(root);
  const axes = topCreateAxes(root, chart, metric);
  topAddSeries(root, chart, axes, data, metric);
}
