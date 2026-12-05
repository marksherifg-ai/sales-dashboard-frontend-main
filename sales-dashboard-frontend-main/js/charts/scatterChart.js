// scatterChart.js
// Scatter (bubble) chart: unit price vs units sold, one bubble per product.
// Bubble size = revenue, bubble color = category.
// Data (from /sales/by-product): [{ product, category, unit_price, units, revenue, ... }, ...]
// Answers: "Do cheap products sell more units, and which products earn the most?"

// Step 1: create the empty chart
function scatterCreateChart(root) {
  return root.container.children.push(am5xy.XYChart.new(root, {
    panX: true, panY: true, wheelX: "panX", wheelY: "zoomX", layout: root.verticalLayout, paddingRight: 50,
  }));
}

// Step 2: axes (X = unit price, Y = units sold)
function scatterCreateAxes(root, chart) {
  const xAxis = chart.xAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererX.new(root, { minGridDistance: 50 }),
  }));
  const yAxis = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererY.new(root, {}),
  }));
  ChartUtils.axisTitle(root, xAxis, "Unit price (USD)", false);
  ChartUtils.axisTitle(root, yAxis, "Units sold", true);
  return { xAxis: xAxis, yAxis: yAxis };
}

// Step 3: draw the bubbles of one category (used once per category)
function scatterAddSeries(root, chart, axes, rows, category, maxRevenue) {
  const color = am5.color(ChartUtils.categoryColor(category));
  const series = chart.series.push(am5xy.LineSeries.new(root, {
    name: category, xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueXField: "unit_price", valueYField: "units",
    fill: color, stroke: color,
  }));
  series.strokes.template.set("strokeOpacity", 0); // no line, bubbles only
  // the legend has no marker for a hidden line, so draw a colored dot in its text
  series.set("legendLabelText", "[" + ChartUtils.categoryColor(category) + "]●[/] {name}");

  series.bullets.push(function (root, series, dataItem) {
    const d = dataItem.dataContext;
    const circle = am5.Circle.new(root, {
      radius: 7 + 14 * Math.sqrt(d.revenue / maxRevenue), // bubble area ~ revenue
      fill: color, fillOpacity: 0.75,
      stroke: am5.color("#ffffff"), strokeWidth: 1.5,
      tooltipText: "{product} ({category})\nPrice: ${unit_price}\nUnits: {units.formatNumber('#,###')}\nRevenue: ${revenue.formatNumber('#,###')}",
    });
    return am5.Bullet.new(root, { sprite: circle });
  });

  series.data.setAll(rows.filter(function (r) { return r.category === category; }));
}

// Step 4: the legend
function scatterAddLegend(root, chart) {
  const legend = chart.children.push(am5.Legend.new(root, { centerX: am5.p50, x: am5.p50 }));
  legend.data.setAll(chart.series.values);
}

// Main function (called by the page)
function renderScatterChart(divId, rows) {
  const root = ChartUtils.makeRoot(divId);
  const chart = scatterCreateChart(root);
  const axes = scatterCreateAxes(root, chart);

  const maxRevenue = Math.max.apply(null, rows.map(function (r) { return r.revenue; }));
  const categories = Array.from(new Set(rows.map(function (r) { return r.category; })));
  categories.forEach(function (category) {
    scatterAddSeries(root, chart, axes, rows, category, maxRevenue);
  });

  scatterAddLegend(root, chart);
}
