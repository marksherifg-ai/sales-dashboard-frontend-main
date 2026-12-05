// stackedChart.js
// Stacked columns: for each branch, how much each category contributes.
// Data (wide format): [{ branch: "Nexora Cairo", Laptops: 1, Software: 2, ... }, ...]
// The metric name ("revenue") is only used for the axis title.
// Answers: "Which categories drive each branch?"

// Step 1: the category names are all the keys except "branch"
function stackedGetCategories(rows) {
  return Object.keys(rows[0]).filter(function (k) { return k !== "branch"; });
}

// Step 2: sort the branches by their total (tallest column first)
function stackedSortData(rows, categories) {
  const total = function (r) {
    return categories.reduce(function (sum, c) { return sum + r[c]; }, 0);
  };
  return rows.slice().sort(function (a, b) { return total(b) - total(a); });
}

// Step 3: create the empty chart
function stackedCreateChart(root) {
  return root.container.children.push(am5xy.XYChart.new(root, {
    panX: false, panY: false, layout: root.verticalLayout,
  }));
}

// Step 4: axes (X = branches, Y = the chosen metric)
function stackedCreateAxes(root, chart, data, metric) {
  const xAxis = chart.xAxes.push(am5xy.CategoryAxis.new(root, {
    categoryField: "branch",
    renderer: am5xy.AxisRendererX.new(root, { minGridDistance: 30 }),
  }));
  // tilt the branch names so they do not overlap
  xAxis.get("renderer").labels.template.setAll({
    rotation: -35, centerY: am5.p50, centerX: am5.p100, paddingRight: 5,
  });
  const yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererY.new(root, {}),
  }));
  ChartUtils.axisTitle(root, yAxis, ChartUtils.METRIC_LABEL[metric], true);
  xAxis.data.setAll(data);
  return { xAxis: xAxis, yAxis: yAxis };
}

// Step 5: add one stacked series (used once per category)
function stackedAddSeries(root, chart, axes, data, category) {
  const color = am5.color(ChartUtils.categoryColor(category));
  const series = chart.series.push(am5xy.ColumnSeries.new(root, {
    name: category, stacked: true, xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueYField: category, categoryXField: "branch",
    fill: color, stroke: color,
    tooltip: am5.Tooltip.new(root, { labelText: "{name}, {categoryX}: {valueY.formatNumber('#,###')}" }),
  }));
  series.columns.template.setAll({ width: am5.percent(70) });
  series.data.setAll(data);
  series.appear(800);
}

// Step 6: the legend
function stackedAddLegend(root, chart) {
  const legend = chart.children.push(am5.Legend.new(root, { centerX: am5.p50, x: am5.p50 }));
  legend.data.setAll(chart.series.values);
}

// Main function (called by the page)
function renderStackedChart(divId, rows, metric) {
  const root = ChartUtils.makeRoot(divId);
  const categories = stackedGetCategories(rows);
  const data = stackedSortData(rows, categories);
  const chart = stackedCreateChart(root);
  const axes = stackedCreateAxes(root, chart, data, metric);
  categories.forEach(function (category) {
    stackedAddSeries(root, chart, axes, data, category);
  });
  stackedAddLegend(root, chart);
}
