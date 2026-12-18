(function (global) {
  "use strict";

  const StockPath = (global.StockPath = global.StockPath || {});

  function getPalette() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      text: isDark ? "#9aa7b8" : "#556070",
      grid: isDark ? "rgba(154, 167, 184, 0.14)" : "rgba(17, 24, 39, 0.08)",
      primary: isDark ? "#60a5fa" : "#1d4ed8",
      up: isDark ? "#34d399" : "#15803d",
      down: isDark ? "#f87171" : "#dc2626",
      sma: "#d97706"
    };
  }

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = global.devicePixelRatio || 1;
    const width = Math.max(300, rect.width || 600);
    const height = Math.max(180, rect.height || 260);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function drawPriceChart(canvas, history, showSma) {
    if (!canvas || !history || history.length < 2) return;
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();

    const pad = { top: 18, right: 74, bottom: 24, left: 12 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const minVal = Math.min(...history) * 0.99;
    const maxVal = Math.max(...history) * 1.01;
    const span = Math.max(1, maxVal - minVal);

    const xFor = (i) => pad.left + (i / (history.length - 1)) * plotW;
    const yFor = (v) => pad.top + ((maxVal - v) / span) * plotH;

    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (let g = 0; g <= 4; g++) {
      const y = pad.top + (g / 4) * plotH;
      const val = maxVal - (g / 4) * span;
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = palette.text;
      ctx.fillText("₹" + val.toLocaleString("en-IN", { maximumFractionDigits: 0 }), width - pad.right + 8, y);
    }

    const isUp = history[history.length - 1] >= history[0];
    const lineColor = isUp ? palette.up : palette.down;

    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, isUp ? "rgba(21, 128, 61, 0.16)" : "rgba(220, 38, 38, 0.16)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.beginPath();
    history.forEach((p, idx) => {
      const x = xFor(idx);
      const y = yFor(p);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xFor(history.length - 1), pad.top + plotH);
    ctx.lineTo(xFor(0), pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    history.forEach((p, idx) => {
      const x = xFor(idx);
      const y = yFor(p);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (showSma && history.length >= 5) {
      ctx.beginPath();
      let started = false;
      for (let i = 4; i < history.length; i++) {
        const avg = (history[i] + history[i - 1] + history[i - 2] + history[i - 3] + history[i - 4]) / 5;
        const x = xFor(i);
        const y = yFor(avg);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = palette.sma;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const lastX = xFor(history.length - 1);
    const lastY = yFor(history[history.length - 1]);
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();
  }

  function drawCandlestick(canvas, ohlc) {
    if (!canvas) return;
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();

    const open = ohlc.open;
    const close = ohlc.close;
    const high = Math.max(ohlc.high, open, close);
    const low = Math.min(ohlc.low, open, close);
    const padPrice = Math.max(10, (high - low) * 0.25);

    const minP = Math.max(1, low - padPrice);
    const maxP = high + padPrice;
    const span = Math.max(1, maxP - minP);

    const padTop = 20;
    const padBottom = 20;
    const plotH = height - padTop - padBottom;
    const yFor = (val) => padTop + ((maxP - val) / span) * plotH;

    [high, open, close, low].forEach((lvl) => {
      const y = yFor(lvl);
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(width - 24, y);
      ctx.stroke();
    });

    const cx = width * 0.42;
    const isBull = close >= open;
    const color = isBull ? palette.up : palette.down;

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, yFor(high));
    ctx.lineTo(cx, yFor(low));
    ctx.stroke();

    const topBody = yFor(Math.max(open, close));
    const botBody = yFor(Math.min(open, close));
    ctx.fillStyle = color;
    ctx.fillRect(cx - 24, topBody, 48, Math.max(4, botBody - topBody));

    ctx.font = "12px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const labelX = cx + 44;

    ctx.fillStyle = palette.text;
    ctx.fillText(`High:  ₹${high.toFixed(0)}`, labelX, yFor(high));
    ctx.fillText(`Low:   ₹${low.toFixed(0)}`, labelX, yFor(low));

    ctx.fillStyle = color;
    ctx.fillText(`Open:  ₹${open.toFixed(0)}`, labelX, yFor(open) + (open === close ? -9 : 0));
    ctx.fillText(`Close: ₹${close.toFixed(0)}`, labelX, yFor(close) + (open === close ? 9 : 0));
  }

  function drawSipChart(canvas, points) {
    if (!canvas || !points || !points.length) return;
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();

    const pad = { top: 18, right: 16, bottom: 26, left: 74 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const maxVal = Math.max(1000, ...points.map((p) => p.total));
    const gap = 4;
    const barW = Math.max(6, plotW / points.length - gap);

    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let g = 0; g <= 4; g++) {
      const y = pad.top + (g / 4) * plotH;
      const val = maxVal * (1 - g / 4);
      ctx.strokeStyle = palette.grid;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = palette.text;
      const label = val >= 100000 ? "₹" + (val / 100000).toFixed(1) + "L" : "₹" + Math.round(val).toLocaleString("en-IN");
      ctx.fillText(label, pad.left - 8, y);
    }

    points.forEach((pt, idx) => {
      const x = pad.left + idx * (barW + gap);
      const totalH = (pt.total / maxVal) * plotH;
      const invH = (pt.invested / maxVal) * plotH;

      ctx.fillStyle = palette.up;
      ctx.fillRect(x, pad.top + plotH - totalH, barW, totalH);

      ctx.fillStyle = palette.primary;
      ctx.fillRect(x, pad.top + plotH - invH, barW, invH);

      if (idx === 0 || idx === points.length - 1 || idx % Math.ceil(points.length / 5) === 0) {
        ctx.fillStyle = palette.text;
        ctx.textAlign = "center";
        ctx.fillText(pt.year + "Y", x + barW / 2, height - 10);
      }
    });
  }

  StockPath.Charts = {
    drawPriceChart,
    drawCandlestick,
    drawSipChart
  };
})(window);
