const labels = ['North', 'South', 'East', 'West', 'Online', 'Intl'];
function makeData() {
  // Return consistent but varied numbers
  return {
    revenueQ1: [120, 90, 140, 110, 160, 130],
    revenueQ2: [150, 100, 135, 125, 190, 155],
    unitsQ1: [24, 19, 26, 22, 31, 27],
    unitsQ2: [30, 21, 25, 26, 36, 33],
  };
}
let base = makeData();

// ----- Canvas + gradients -----
const ctx = document.getElementById('chart').getContext('2d');
function mkGradients(horizontal = false) {
  const w = ctx.canvas.width,
    h = ctx.canvas.height;
  const g1 = ctx.createLinearGradient(0, 0, 0, h);
  g1.addColorStop(0, '#4f8cff');
  g1.addColorStop(1, '#3060ff');
  const g2 = ctx.createLinearGradient(0, 0, 0, h);
  g2.addColorStop(0, '#7cf4e9');
  g2.addColorStop(1, '#2fd7c8');
  const g3 = ctx.createLinearGradient(0, 0, 0, h);
  g3.addColorStop(0, '#f59e0b');
  g3.addColorStop(1, '#ef6c00');
  const g4 = ctx.createLinearGradient(0, 0, 0, h);
  g4.addColorStop(0, '#22c55e');
  g4.addColorStop(1, '#16a34a');
  // For horizontal we can rotate but gradients look fine as-is
  return [g1, g2, g3, g4];
}
let [g1, g2, g3, g4] = mkGradients();

// ----- Value labels plugin (simple) -----
const valueLabels = {
  id: 'valueLabels',
  afterDatasetsDraw(chart, args, opts) {
    if (!opts.enabled) return;
    const { ctx, data, chartArea } = chart;
    ctx.save();
    ctx.fillStyle = getComputedStyle(document.body).color || '#e9eef4';
    ctx.font =
      '11px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    chart.data.datasets.forEach((ds, dsIndex) => {
      const meta = chart.getDatasetMeta(dsIndex);
      meta.data.forEach((bar, i) => {
        const val = ds.data[i];
        if (val == null) return;
        const pos = bar.tooltipPosition();
        const txt = ds.yAxisID === 'y2' ? val + 'k' : '$' + val;
        // offset
        const offset = 6;
        const x = pos.x;
        const y =
          chart.config.options.indexAxis === 'y' ? pos.y : pos.y - offset;
        const xH =
          chart.config.options.indexAxis === 'y' ? pos.x + offset + 12 : pos.x;
        ctx.fillText(txt, chart.config.options.indexAxis === 'y' ? xH : x, y);
      });
    });

    ctx.restore();
  },
};

// ----- Build chart -----
const cfg = {
  type: 'bar',
  data: {
    labels,
    datasets: [
      // Primary axis: revenue ($)
      {
        label: 'Revenue Q1',
        data: base.revenueQ1,
        backgroundColor: g1,
        borderRadius: 8,
        stack: 'revenue',
        yAxisID: 'y',
      },
      {
        label: 'Revenue Q2',
        data: base.revenueQ2,
        backgroundColor: g2,
        borderRadius: 8,
        stack: 'revenue',
        yAxisID: 'y',
      },
      // Secondary axis: units (k)
      {
        label: 'Units Q1 (k)',
        data: base.unitsQ1,
        backgroundColor: g3,
        borderRadius: 8,
        stack: 'units',
        yAxisID: 'y2',
      },
      {
        label: 'Units Q2 (k)',
        data: base.unitsQ2,
        backgroundColor: g4,
        borderRadius: 8,
        stack: 'units',
        yAxisID: 'y2',
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'x', // toggles to 'y' for horizontal
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'top' },
      tooltip: {
        callbacks: {
          label(ctx) {
            const ds = ctx.dataset;
            const v =
              ctx.parsed[
                ds.yAxisID === 'y2'
                  ? cfg.options.indexAxis === 'y'
                    ? 'x'
                    : 'y'
                  : cfg.options.indexAxis === 'y'
                  ? 'x'
                  : 'y'
              ];
            // Simpler: read raw
            const raw = ds.data[ctx.dataIndex];
            const unit = ds.yAxisID === 'y2' ? 'k units' : '$';
            return `${ds.label}: ${
              ds.yAxisID === 'y2' ? raw + 'k' : '$' + raw
            }`;
          },
        },
      },
      annotation: {
        annotations: {},
      },
      zoom: {
        pan: { enabled: true, mode: 'xy' },
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: 'xy',
        },
      },
      valueLabels: { enabled: true },
    },
    scales: {
      x: {
        stacked: false,
        grid: { color: 'rgba(255,255,255,.08)' },
      },
      y: {
        stacked: false,
        beginAtZero: true,
        grid: { color: 'rgba(255,255,255,.08)' },
        ticks: { callback: (v) => '$' + v },
      },
      y2: {
        position: 'right',
        beginAtZero: true,
        grid: { display: false },
        ticks: { callback: (v) => v + 'k' },
      },
    },
  },
  plugins: [valueLabels],
};

const chart = new Chart(ctx, cfg);

const stacked = document.getElementById('stacked');
const horizontal = document.getElementById('horizontal');
const labelsToggle = document.getElementById('labels');
const annoSel = document.getElementById('annoSel');
const shuffleBtn = document.getElementById('shuffle');
const resetZoomBtn = document.getElementById('resetZoom');

function applyStacked(on) {
  chart.options.scales.x.stacked = on;
  chart.options.scales.y.stacked = on;
  chart.options.scales.y2.stacked = on;
  chart.update();
}

function applyHorizontal(on) {
  chart.options.indexAxis = on ? 'y' : 'x';
  [g1, g2, g3, g4] = mkGradients(on);
  chart.data.datasets[0].backgroundColor = g1;
  chart.data.datasets[1].backgroundColor = g2;
  chart.data.datasets[2].backgroundColor = g3;
  chart.data.datasets[3].backgroundColor = g4;
  chart.update();
}

function calcAverage(arr) {
  const s = arr.reduce((a, b) => a + b, 0);
  return +(s / arr.length).toFixed(1);
}
function applyAnnotation(mode) {
  const annos = {};
  if (mode === 'target') {
    annos['targetLine'] = {
      type: 'line',
      yMin: 150,
      yMax: 150, // on primary axis
      borderColor: '#7cf4e9',
      borderWidth: 2,
      borderDash: [6, 6],
      label: {
        display: true,
        content: 'Target $150',
        position: 'start',
        backgroundColor: 'rgba(124,244,233,.2)',
        color: '#7cf4e9',
      },
    };
  } else if (mode === 'avg') {
    const allRev = chart.data.datasets.slice(0, 2).flatMap((ds) => ds.data);
    const avg = calcAverage(allRev);
    annos['avgLine'] = {
      type: 'line',
      yMin: avg,
      yMax: avg,
      borderColor: '#f59e0b',
      borderWidth: 2,
      label: {
        display: true,
        content: `Avg $${avg}`,
        position: 'center',
        backgroundColor: 'rgba(245,158,11,.2)',
        color: '#f59e0b',
      },
    };
  }
  chart.options.plugins.annotation.annotations = annos;
  chart.update();
}

function shuffleData() {
  const rng = (a) => a.sort(() => Math.random() - 0.5);
  base = makeData();
  chart.data.datasets[0].data = base.revenueQ1;
  chart.data.datasets[1].data = base.revenueQ2;
  chart.data.datasets[2].data = base.unitsQ1;
  chart.data.datasets[3].data = base.unitsQ2;
  chart.update();
}

stacked.addEventListener('change', (e) => applyStacked(e.target.checked));
horizontal.addEventListener('change', (e) => applyHorizontal(e.target.checked));
labelsToggle.addEventListener('change', (e) => {
  chart.options.plugins.valueLabels.enabled = e.target.checked;
  chart.update();
});
annoSel.addEventListener('change', (e) => applyAnnotation(e.target.value));
shuffleBtn.addEventListener('click', shuffleData);
resetZoomBtn.addEventListener('click', () => {
  chart.resetZoom();
});

applyAnnotation('target');

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    [g1, g2, g3, g4] = mkGradients(chart.options.indexAxis === 'y');
    chart.update();
  }, 150);
});
