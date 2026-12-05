// mapChart.js
// World map: one bubble per branch, bigger bubble = more revenue.
// Data: by-branch rows (needs latitude, longitude, branch, country, revenue)
// Answers: "Where in the world are our sales concentrated?"

// Step 1: create the map with zoom buttons
function mapCreateChart(root) {
  const chart = root.container.children.push(am5map.MapChart.new(root, {
    panX: "translateX", panY: "translateY",
    projection: am5map.geoNaturalEarth1(),
  }));
  chart.set("zoomControl", am5map.ZoomControl.new(root, {}));
  return chart;
}

// Step 2: draw the gray countries (the shapes come from the amCharts geodata file)
function mapAddCountries(root, chart) {
  const polygons = chart.series.push(am5map.MapPolygonSeries.new(root, {
    geoJSON: am5geodata_worldLow,
    exclude: ["AQ"], // hide Antarctica
  }));
  polygons.mapPolygons.template.setAll({
    fill: am5.color("#dfe6ee"), stroke: am5.color("#ffffff"), strokeWidth: 0.5,
  });
}

// Step 3: draw one bubble per branch, placed by latitude and longitude
function mapAddBranchBubbles(root, chart, rows) {
  const points = chart.series.push(am5map.MapPointSeries.new(root, {
    latitudeField: "latitude", longitudeField: "longitude",
  }));

  const maxRevenue = Math.max.apply(null, rows.map(function (r) { return r.revenue; }));

  points.bullets.push(function (root, series, dataItem) {
    const d = dataItem.dataContext;
    const circle = am5.Circle.new(root, {
      radius: 6 + 16 * Math.sqrt(d.revenue / maxRevenue), // bubble area ~ revenue
      fill: am5.color("#2e86de"), fillOpacity: 0.75,
      stroke: am5.color("#ffffff"), strokeWidth: 1.5,
      cursorOverStyle: "pointer",
      tooltipText: "{branch} ({country})\nRevenue: ${revenue.formatNumber('#,###')}",
    });
    return am5.Bullet.new(root, { sprite: circle });
  });

  points.data.setAll(rows);
}

// Main function (called by the page)
function renderMapChart(divId, rows) {
  const root = ChartUtils.makeRoot(divId);
  const chart = mapCreateChart(root);
  mapAddCountries(root, chart);
  mapAddBranchBubbles(root, chart, rows);
  chart.appear(800, 100);
}
