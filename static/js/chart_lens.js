/* MLCFLUX_DAILY_LENS001 — experimental analytic lens for globalDailyCountChart.
 * Shift + mouse pointer: secondary high-DPI redraw of the original daily series,
 * with a smaller temporal range and local Y-scale. Does not change source Chart.
 */
(() => {
  'use strict';
  if (window.__MLCFluxDailyLens001) return;
  window.__MLCFluxDailyLens001 = true;

  const TARGET_ID = 'globalDailyCountChart';
  const SIZE = 720;              // diameter, capped to viewport
  const ZOOM_X = 3;              // new temporal window = original diameter / 3
  const DAY_MS = 86_400_000;
  const MAX_DPR = 2;
  const FALLBACK_COLORS = ['#3b82f6', '#e69a31', '#16a085', '#a855f7'];
  const state = {
    shift: false,
    mouseX: null,
    mouseY: null,
    frame: 0,
    host: null,
    canvas: null,
    ctx: null,
    cachedChart: null,
    cachedLabels: null,
    timestamps: null,
    mutedChart: null,
    previousTooltipEnabled: null,
    fixedYCache: null,
  };
  const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC',
  });
  const valueFormatter = new Intl.NumberFormat('fr-FR', {
    notation: 'compact', maximumFractionDigits: 1,
  });

  function ensureLens() {
    if (state.host?.isConnected) return;
    if (!document.body) return;
    if (!document.getElementById('mlcflux-daily-lens001-style')) {
      const style = document.createElement('style');
      style.id = 'mlcflux-daily-lens001-style';
      style.textContent = `
        #mlcflux-daily-lens001 {
          position: fixed;
          width: min(${SIZE}px, calc(100vw - 24px), calc(100vh - 24px));
          height: auto; aspect-ratio: 1 / 1;
          z-index: 10010; box-sizing: border-box; overflow: hidden;
          pointer-events: none; border-radius: 50%;
          border: 2px solid #3b82f6;
          box-shadow: 0 10px 35px rgba(3, 16, 35, .26), 0 0 0 3px rgba(59, 130, 246, .15);
          background: var(--ui-surface, white);
          display: none;
        }
        #mlcflux-daily-lens001 canvas {
          width: 100%; height: 100%; display: block;
        }
        body.dark-mode #mlcflux-daily-lens001 {
          border-color: #93c5fd;
          box-shadow: 0 10px 40px rgba(0, 0, 0, .7), 0 0 0 3px rgba(147, 197, 253, .2);
        }
      `;
      document.head.appendChild(style);
    }
    const host = document.createElement('div');
    host.id = 'mlcflux-daily-lens001';
    host.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(SIZE * dpr);
    canvas.height = Math.round(SIZE * dpr);
    host.appendChild(canvas);
    document.body.appendChild(host);
    state.host = host;
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    if (state.ctx) state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function restoreTooltip() {
    const chart = state.mutedChart;
    state.mutedChart = null;
    if (!chart) return;
    try {
      if (window.Chart?.getChart?.(chart.canvas) !== chart) return;
      chart.options.plugins.tooltip.enabled = state.previousTooltipEnabled;
      chart.update('none');
    } catch (error) {
      console.warn('Loupe : restauration tooltip impossible', error);
    } finally {
      state.previousTooltipEnabled = null;
    }
  }

  function suppressTooltip(chart) {
    if (state.mutedChart === chart) return;
    restoreTooltip();
    const tooltip = chart.options?.plugins?.tooltip;
    if (!tooltip) return;
    state.previousTooltipEnabled = tooltip.enabled;
    state.mutedChart = chart;
    tooltip.enabled = false;
    chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
    chart.update('none');
  }

  function hide() {
    if (state.host) state.host.style.display = 'none';
    restoreTooltip();
  }

  function getCurrentChart() {
    if (!state.shift || state.mouseX === null || state.mouseY === null) return null;
    const target = document.elementFromPoint(state.mouseX, state.mouseY);
    if (!target || target.id !== TARGET_ID) return null;
    const chart = window.Chart?.getChart?.(target);
    return chart && chart.scales?.x && chart.chartArea ? chart : null;
  }

  function parseLabels(chart) {
    if (state.cachedChart === chart && state.cachedLabels === chart.data.labels) {
      return state.timestamps;
    }
    state.cachedChart = chart;
    state.cachedLabels = chart.data.labels;
    const parsed = (chart.data.labels || []).map(raw => {
      // daily API contract uses ISO dates; preserve exact calendar days in UTC.
      const value = String(raw ?? '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
      const timestamp = Date.parse(`${value}T00:00:00Z`);
      return Number.isFinite(timestamp) ? timestamp : NaN;
    });
    state.timestamps = parsed;
    return parsed;
  }

  function lowerBound(values, target) {
    let lo = 0;
    let hi = values.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (values[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function upperBound(values, target) {
    let lo = 0;
    let hi = values.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (values[mid] <= target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function fixedVerticalRange(chart, datasets) {
    const key = datasets.map(d => d.index).join(',');
    if (state.fixedYCache?.chart === chart &&
        state.fixedYCache.key === key) {
      return state.fixedYCache;
    }

    const values = [];
    for (const dataset of datasets) {
      for (const raw of dataset.series) {
        const value = Number(raw);
        if (Number.isFinite(value) && value >= 0) values.push(value);
      }
    }

    values.sort((a, b) => a - b);
    const maximum = values.length ? values[values.length - 1] : 1;
    const p95 = values.length
      ? values[Math.floor((values.length - 1) * .95)]
      : 1;

    const span = Math.max(
      1,
      Math.min(maximum * 1.10 || 1, p95 * 1.30 || 1)
    );
    const domainMax = Math.max(span, maximum + span * 0.08);

    state.fixedYCache = { chart, key, span, domainMax };
    return state.fixedYCache;
  }

  function draw() {
    state.frame = 0;
    const source = getCurrentChart();
    if (!source || !source.data?.labels?.length) {
      hide();
      return;
    }
    const timestamps = parseLabels(source);
    if (timestamps.length < 2 || timestamps.some(t => !Number.isFinite(t))) {
      hide();
      return;
    }
    const rect = source.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) { hide(); return; }
    // Chart.js scale coordinates use chart logical pixels, not device pixels.
    const x = (state.mouseX - rect.left) * (source.width / rect.width);
    const y = (state.mouseY - rect.top) * (source.height / rect.height);
    const area = source.chartArea;
    if (x < area.left || x > area.right || y < area.top || y > source.height) {
      hide();
      return;
    }
    const index = Math.max(0, Math.min(
      timestamps.length - 1,
      Math.round(source.scales.x.getValueForPixel(x)),
    ));
    const currentTime = timestamps[index];
    const totalSpan = Math.max(DAY_MS, timestamps[timestamps.length - 1] - timestamps[0]);
    const sourcePlotWidth = Math.max(1, area.right - area.left);
    const lensSpan = Math.min(totalSpan, Math.max(
      3 * DAY_MS, (totalSpan * SIZE / sourcePlotWidth) / ZOOM_X,
    ));
    let start = currentTime - lensSpan / 2;
    let end = currentTime + lensSpan / 2;
    if (start < timestamps[0]) {
      start = timestamps[0]; end = start + lensSpan;
    }
    if (end > timestamps[timestamps.length - 1]) {
      end = timestamps[timestamps.length - 1]; start = end - lensSpan;
    }
    const first = Math.max(0, lowerBound(timestamps, start) - 1);
    const last = Math.min(timestamps.length, upperBound(timestamps, end) + 1);
    const datasets = source.data.datasets.map((series, i) => {
      if (!source.isDatasetVisible(i)) return null;
      const metaColor = source.getDatasetMeta(i)?.dataset?.options?.borderColor;
      return {
        index: i,
        series: series.data || [],
        color: typeof metaColor === 'string'
          ? metaColor : (typeof series.borderColor === 'string'
            ? series.borderColor : FALLBACK_COLORS[i % FALLBACK_COLORS.length]),
      };
    }).filter(Boolean);
    if (!datasets.length) { hide(); return; }

    const fixed = fixedVerticalRange(source, datasets);
    const focusY = Number(source.scales.y.getValueForPixel(y));

    // Panoramique vertical à amplitude constante.
    const maxBottom = Math.max(0, fixed.domainMax - fixed.span);
    const minY = Math.max(0, Math.min(
      maxBottom,
      (Number.isFinite(focusY) ? focusY : 0) - fixed.span / 2
    ));
    const maxY = minY + fixed.span;

    ensureLens();
    suppressTooltip(source);
    const ctx = state.ctx;
    if (!ctx) return;
    const dark = document.body.classList.contains('dark-mode');
    const bg = dark ? '#111827' : '#ffffff';
    const ink = dark ? '#e2e8f0' : '#334155';
    const faint = dark ? 'rgba(148, 163, 184, .23)' : 'rgba(100, 116, 139, .20)';
    const mid = SIZE / 2;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save();
    ctx.beginPath();
    ctx.arc(mid, mid, mid, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, SIZE, SIZE);

    const plot = {
      left: SIZE * .15,
      right: SIZE * .85,
      top: SIZE * .16,
      bottom: SIZE * .78,
    };
    const toX = t => plot.left + (t - start) / (end - start || 1) * (plot.right - plot.left);
    const toY = v => plot.bottom - (v - minY) / (maxY - minY || 1) * (plot.bottom - plot.top);
    ctx.font = '15px system-ui, sans-serif';
    ctx.lineWidth = 1;
    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    for (let tick = 0; tick <= 4; tick++) {
      const value = minY + (maxY - minY) * tick / 4;
      const gy = toY(value);
      ctx.beginPath();
      ctx.strokeStyle = faint;
      ctx.moveTo(plot.left, gy);
      ctx.lineTo(plot.right, gy);
      ctx.stroke();
      ctx.fillText(valueFormatter.format(value), plot.left - 12, gy + 5);
    }
    // Time divisions are proportional to actual dates, not to category indices.
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    for (const f of [0.18, 0.50, 0.82]) {
      const t = start + (end - start) * f;
      const gx = toX(t);
      ctx.beginPath();
      ctx.strokeStyle = faint;
      ctx.moveTo(gx, plot.top);
      ctx.lineTo(gx, plot.bottom);
      ctx.stroke();
      ctx.fillText(dateFormatter.format(new Date(t)), gx, plot.bottom + 28);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(plot.left, plot.top, plot.right - plot.left, plot.bottom - plot.top);
    ctx.clip();
    // Recreate a line path from original numerical data, with recalculated axes.
    for (const dataset of datasets) {
      ctx.beginPath();
      ctx.lineWidth = 3.0;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = dataset.color;
      let started = false;
      for (let i = first; i < last; i++) {
        const value = Number(dataset.series[i]);
        if (!Number.isFinite(value)) { started = false; continue; }
        const gx = toX(timestamps[i]);
        const gy = toY(value);
        if (!started) { ctx.moveTo(gx, gy); started = true; }
        else ctx.lineTo(gx, gy);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    state.host.style.display = 'block';
    const diameter = state.host.getBoundingClientRect().width;
    const gap = 12;
    const maxLeft = Math.max(gap, window.innerWidth - diameter - gap);
    const maxTop = Math.max(gap, window.innerHeight - diameter - gap);

    state.host.style.left = `${
      Math.min(maxLeft, Math.max(gap, state.mouseX - diameter / 2))
    }px`;

    state.host.style.top = `${
      Math.min(maxTop, Math.max(gap, state.mouseY - diameter / 2))
    }px`;
  }

  function schedule() {
    if (!state.frame) state.frame = window.requestAnimationFrame(draw);
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    state.mouseX = event.clientX;
    state.mouseY = event.clientY;
    state.shift = Boolean(event.shiftKey);
    if (state.shift) schedule();
    else hide();
  }, { passive: true });

  document.addEventListener('keydown', event => {
    if (event.key === 'Shift') {
      state.shift = true;
      schedule();
    }
  });
  document.addEventListener('keyup', event => {
    if (event.key === 'Shift') {
      state.shift = false;
      hide();
    }
  });
  window.addEventListener('blur', () => { state.shift = false; hide(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { state.shift = false; hide(); }
  });
  window.addEventListener('scroll', hide, { capture: true, passive: true });
})();

