// ---------- THREADS PER INCH ----------
function threadsPerInch(yarn) {
  return {10:42,14:48,26:60,32:64,40:74,60:80,84:96}[yarn] || 0;
}

function toInches(v, unit) {
  return unit === "cm" ? v / 2.54 : v;
}

// ---------- PREFILL ----------
function prefillByCount() {
  const yarn = Number(yarnCount.value);

  if (!fabricLength.value) fabricLength.value = 29;

  if (yarn == 10) { hankLength.value = 2900; reed.value = 42; }
  if (yarn == 14) { hankLength.value = 2950; reed.value = 48; }
  if (yarn == 26) { hankLength.value = 3000; reed.value = 60; }
  if (yarn == 32) { hankLength.value = 3000; reed.value = 64; }
  if (yarn == 40) { hankLength.value = 3000; reed.value = 74; }
  if (yarn == 60) { hankLength.value = 3100; reed.value = 80; }
  if (yarn == 84) { hankLength.value = 3200; reed.value = 96; }
}

// ---------- GLOBAL ----------
let blockCount = 0;

// ---------- BLOCK ----------
function addNewBlock() {
  blockCount++;
  const block = document.createElement("div");
  block.className = "block";
  block.innerHTML = `
    <div class="block-title">Block ${blockCount}</div>
    <div class="rows"></div>
    <button onclick="addRow(this)">Add Row</button>
  `;
  blocks.appendChild(block);
  for (let i = 0; i < 3; i++) addRow(block.querySelector("button"));
}

// ---------- ROW ----------
function addRow(btn) {
  const rows = btn.previousElementSibling;
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML = `
    <input class="color" placeholder="Colour">
    <input class="width" type="number" placeholder="Width" oninput="updateRowThreads(this)">
    <input class="threads" placeholder="Threads" readonly>
  `;
  rows.appendChild(row);
}

function updateRowThreads(widthInput) {
  const yarn = Number(yarnCount.value);
  if (!yarn) return;
  const tpi = threadsPerInch(yarn);
  const row = widthInput.parentElement;
  const unit = globalUnit.value;
  const width = toInches(Number(widthInput.value), unit);
  row.querySelector(".threads").value = width ? Math.round(width * tpi) : "";
}

function updateAllRowThreads() {
  document.querySelectorAll(".width").forEach(w => updateRowThreads(w));
}

// ---------- INIT ----------
addNewBlock();

// ---------- CALCULATION ----------
function calculate() {
  const yarn = Number(yarnCount.value);
  const fabricLen = Number(fabricLength.value);
  const hankLen = Number(hankLength.value);
  const wastage = Number(wastage.value) || 0;
  const repeat = Number(designRepeat.value) || 1;
  const unit = globalUnit.value;

  const tpi = threadsPerInch(yarn);
  if (!tpi) return alert("Select yarn count");

  let weaverSeq = [];
  let dyeTotals = {};

  document.querySelectorAll(".row").forEach(r => {
    const c = r.querySelector(".color").value;
    const w = Number(r.querySelector(".width").value);
    if (!c || !w) return;

    const threads = toInches(w, unit) * tpi;

    // Weaver: NO MERGE
    weaverSeq.push({ c, threads });

    // Dye: MERGE
    dyeTotals[c] = (dyeTotals[c] || 0) + threads;
  });

  // ---- Weaver table ----
  let base = 0;
  let wh = `<table><tr><th>Seq</th><th>Colour</th><th>Threads</th></tr>`;
  weaverSeq.forEach((r,i)=>{
    base += r.threads;
    wh += `<tr><td>${i+1}</td><td>${r.c}</td><td>${Math.round(r.threads)}</td></tr>`;
  });
  wh += `<tr><td colspan="2">Base Total</td><td>${Math.round(base)}</td></tr>`;
  wh += `<tr><td colspan="2">After Repeat × ${repeat}</td><td>${Math.round(base*repeat)}</td></tr>`;
  wh += `</table>`;
  weaverTable.innerHTML = wh;

  // ---- Dye table ----
  let dh = `<table><tr><th>Colour</th><th>Total Threads</th><th>Hanks</th></tr>`;
  let tThreads = 0, tHanks = 0;

  for (const c in dyeTotals) {
    const th = dyeTotals[c] * repeat;
    const yarnLen = th * fabricLen * (1 + wastage/100);
    const h = yarnLen / hankLen;
    tThreads += th;
    tHanks += h;
    dh += `<tr><td>${c}</td><td>${Math.round(th)}</td><td>${h.toFixed(2)}</td></tr>`;
  }

  dh += `<tr><td>TOTAL</td><td>${Math.round(tThreads)}</td><td>${tHanks.toFixed(2)}</td></tr></table>`;
  dyeTable.innerHTML = dh;
}

// ---------- PDF ----------
function printPDF() {
  window.print();
}
