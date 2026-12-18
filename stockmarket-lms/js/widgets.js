(function (global) {
  "use strict";

  const StockPath = (global.StockPath = global.StockPath || {});
  const Charts = StockPath.Charts;

  function renderWidgetMarkup(type) {
    if (type === "valuation") {
      return `
        <div class="calc-box">
          <strong>Interactive Valuation Checker (₹)</strong>
          <p class="muted">Enter a company's share price, EPS, and expected profit growth to compute P/E and PEG.</p>
          <div class="calc-grid">
            <div class="field"><label for="val-price">Share Price (₹)</label><input id="val-price" type="number" min="1" step="10" value="1500" /></div>
            <div class="field"><label for="val-eps">Annual EPS (₹)</label><input id="val-eps" type="number" min="0.5" step="1" value="50" /></div>
            <div class="field"><label for="val-growth">Profit Growth (%/yr)</label><input id="val-growth" type="number" min="1" step="1" value="18" /></div>
          </div>
          <div id="val-output" class="calc-result"></div>
        </div>
      `;
    }

    if (type === "compound") {
      return `
        <div class="calc-box">
          <strong>Monthly SIP &amp; Compounding Calculator (₹)</strong>
          <p class="muted">Compare total amount invested (blue) versus compounded wealth (green).</p>
          <div class="calc-grid">
            <div class="field"><label for="sip-lumpsum">Initial Lumpsum (₹)</label><input id="sip-lumpsum" type="number" min="0" step="5000" value="25000" /></div>
            <div class="field"><label for="sip-monthly">Monthly SIP (₹)</label><input id="sip-monthly" type="number" min="500" step="500" value="10000" /></div>
            <div class="field"><label for="sip-rate">Expected Return (%/yr)</label><input id="sip-rate" type="number" min="1" max="25" step="0.5" value="12" /></div>
            <div class="field"><label for="sip-years">Years</label><input id="sip-years" type="number" min="2" max="35" step="1" value="15" /></div>
          </div>
          <div id="sip-output" class="calc-result"></div>
          <div class="chart-wrap"><canvas id="sip-canvas"></canvas></div>
        </div>
      `;
    }

    if (type === "candlestick") {
      return `
        <div class="calc-box">
          <strong>Candlestick Explorer (₹)</strong>
          <p class="muted">Pick a common candle shape or adjust Open, High, Low, and Close values.</p>
          <div class="row-wrap">
            <button type="button" class="btn btn-secondary btn-sm candle-preset" data-o="500" data-h="535" data-l="495" data-c="530">Green Strong Candle</button>
            <button type="button" class="btn btn-secondary btn-sm candle-preset" data-o="525" data-h="530" data-l="485" data-c="522">Hammer (Reversal)</button>
            <button type="button" class="btn btn-secondary btn-sm candle-preset" data-o="510" data-h="532" data-l="490" data-c="511">Doji (Indecision)</button>
            <button type="button" class="btn btn-secondary btn-sm candle-preset" data-o="530" data-h="535" data-l="492" data-c="496">Red Bearish Candle</button>
          </div>
          <div class="calc-grid">
            <div class="field"><label for="c-open">Open (₹)</label><input id="c-open" type="number" value="500" step="5" /></div>
            <div class="field"><label for="c-high">High (₹)</label><input id="c-high" type="number" value="535" step="5" /></div>
            <div class="field"><label for="c-low">Low (₹)</label><input id="c-low" type="number" value="495" step="5" /></div>
            <div class="field"><label for="c-close">Close (₹)</label><input id="c-close" type="number" value="530" step="5" /></div>
          </div>
          <div class="chart-wrap"><canvas id="candle-canvas"></canvas></div>
        </div>
      `;
    }

    if (type === "position") {
      return `
        <div class="calc-box">
          <strong>Safe Quantity &amp; Stop-Loss Calculator (₹)</strong>
          <p class="muted">Find out how many shares to buy without risking more than your set % limit.</p>
          <div class="calc-grid">
            <div class="field"><label for="pos-cap">Capital (₹)</label><input id="pos-cap" type="number" min="1000" step="5000" value="100000" /></div>
            <div class="field"><label for="pos-risk">Max Risk (%)</label><input id="pos-risk" type="number" min="0.25" max="10" step="0.25" value="1" /></div>
            <div class="field"><label for="pos-buy">Buy Price (₹)</label><input id="pos-buy" type="number" min="1" step="5" value="500" /></div>
            <div class="field"><label for="pos-sl">Stop-Loss (₹)</label><input id="pos-sl" type="number" min="1" step="5" value="475" /></div>
            <div class="field"><label for="pos-tgt">Target Price (₹)</label><input id="pos-tgt" type="number" min="1" step="5" value="550" /></div>
          </div>
          <div id="pos-output" class="calc-result"></div>
        </div>
      `;
    }

    return "";
  }

  function bindWidget(type) {
    const formatINR = StockPath.formatINR;

    if (type === "valuation") {
      const update = () => {
        const price = Math.max(1, parseFloat(document.getElementById("val-price").value) || 1);
        const eps = Math.max(0.1, parseFloat(document.getElementById("val-eps").value) || 0.1);
        const growth = Math.max(0.5, parseFloat(document.getElementById("val-growth").value) || 0.5);
        const pe = price / eps;
        const peg = pe / growth;
        let note = "Moderate valuation vs. growth";
        if (peg < 1) note = "Reasonable vs. growth (PEG < 1)";
        else if (peg > 2.2) note = "Expensive expectations (PEG > 2.2)";
        document.getElementById("val-output").innerHTML = `
          <div><span class="muted">P/E Ratio:</span> <strong class="mono">${pe.toFixed(1)}x</strong></div>
          <div><span class="muted">Earnings Yield:</span> <strong class="mono">${((eps / price) * 100).toFixed(2)}%</strong></div>
          <div><span class="muted">PEG Ratio:</span> <strong class="mono">${peg.toFixed(2)}</strong></div>
          <div><span class="tag tag-blue">${note}</span></div>
        `;
      };
      ["val-price", "val-eps", "val-growth"].forEach((id) => {
        document.getElementById(id).addEventListener("input", update);
      });
      update();
    }

    if (type === "compound") {
      const update = () => {
        const initial = Math.max(0, parseFloat(document.getElementById("sip-lumpsum").value) || 0);
        const monthly = Math.max(0, parseFloat(document.getElementById("sip-monthly").value) || 0);
        const rate = Math.max(0, parseFloat(document.getElementById("sip-rate").value) || 0) / 100;
        const years = Math.min(35, Math.max(1, parseInt(document.getElementById("sip-years").value, 10) || 1));

        let balance = initial;
        let invested = initial;
        const mRate = rate / 12;
        const points = [];

        for (let y = 1; y <= years; y++) {
          for (let m = 0; m < 12; m++) {
            balance = balance * (1 + mRate) + monthly;
            invested += monthly;
          }
          points.push({ year: y, total: balance, invested });
        }

        document.getElementById("sip-output").innerHTML = `
          <div><span class="muted">Amount Invested:</span> <strong class="mono">${formatINR(invested)}</strong></div>
          <div><span class="muted">Estimated Gains:</span> <strong class="mono text-up">${formatINR(balance - invested)}</strong></div>
          <div><span class="muted">Final Value:</span> <strong class="mono">${formatINR(balance)}</strong></div>
        `;
        Charts.drawSipChart(document.getElementById("sip-canvas"), points);
      };
      ["sip-lumpsum", "sip-monthly", "sip-rate", "sip-years"].forEach((id) => {
        document.getElementById(id).addEventListener("input", update);
      });
      update();
    }

    if (type === "candlestick") {
      const update = () => {
        const open = parseFloat(document.getElementById("c-open").value) || 500;
        const high = parseFloat(document.getElementById("c-high").value) || 535;
        const low = parseFloat(document.getElementById("c-low").value) || 495;
        const close = parseFloat(document.getElementById("c-close").value) || 530;
        Charts.drawCandlestick(document.getElementById("candle-canvas"), { open, high, low, close });
      };
      ["c-open", "c-high", "c-low", "c-close"].forEach((id) => {
        document.getElementById(id).addEventListener("input", update);
      });
      document.querySelectorAll(".candle-preset").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.getElementById("c-open").value = btn.dataset.o;
          document.getElementById("c-high").value = btn.dataset.h;
          document.getElementById("c-low").value = btn.dataset.l;
          document.getElementById("c-close").value = btn.dataset.c;
          update();
        });
      });
      update();
    }

    if (type === "position") {
      const update = () => {
        const cap = Math.max(100, parseFloat(document.getElementById("pos-cap").value) || 100000);
        const riskPct = Math.max(0.1, parseFloat(document.getElementById("pos-risk").value) || 1);
        const buy = Math.max(1, parseFloat(document.getElementById("pos-buy").value) || 500);
        const sl = Math.max(0.5, parseFloat(document.getElementById("pos-sl").value) || 475);
        const tgt = Math.max(1, parseFloat(document.getElementById("pos-tgt").value) || 550);

        const maxLoss = cap * (riskPct / 100);
        const riskPerShare = buy - sl;
        if (riskPerShare <= 0) {
          document.getElementById("pos-output").innerHTML = `<span class="text-down">Stop-Loss must be lower than Buy Price.</span>`;
          return;
        }
        const qty = Math.floor(maxLoss / riskPerShare);
        const rr = Math.max(0, tgt - buy) / riskPerShare;

        document.getElementById("pos-output").innerHTML = `
          <div><span class="muted">Max Risk Limit:</span> <strong class="mono">${formatINR(maxLoss)}</strong></div>
          <div><span class="muted">Safe Quantity:</span> <strong class="mono">${qty} shares</strong></div>
          <div><span class="muted">Trade Value:</span> <strong class="mono">${formatINR(qty * buy)}</strong></div>
          <div><span class="muted">Risk : Reward:</span> <strong class="mono ${rr >= 2 ? "text-up" : ""}">1 : ${rr.toFixed(2)}</strong></div>
        `;
      };
      ["pos-cap", "pos-risk", "pos-buy", "pos-sl", "pos-tgt"].forEach((id) => {
        document.getElementById(id).addEventListener("input", update);
      });
      update();
    }
  }

  StockPath.Widgets = {
    renderWidgetMarkup,
    bindWidget
  };
})(window);
