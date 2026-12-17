const $ = (selector, scope = document) => scope.querySelector(selector);

const search = $("#search");
const toolsGrid = $("#toolsGrid");
const toolCount = $("#toolCount");
const modal = $("#modal");
const modalTitle = $("#modalTitle");
const modalBody = $("#modalBody");

function notify(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  notify("تم النسخ");
}

search.addEventListener("input", () => {
  const term = search.value.trim().toLocaleLowerCase();
  let visible = 0;
  document.querySelectorAll(".tool-card").forEach((card) => {
    const match = card.dataset.name.toLocaleLowerCase().includes(term);
    card.classList.toggle("hidden", !match);
    if (match) visible++;
  });
  toolCount.textContent = `${visible} ${visible === 1 ? "أداة" : "أدوات"}`;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== search) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape") closeModal();
});

$("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  $("#themeIcon").textContent = document.body.classList.contains("light") ? "☀" : "☾";
  localStorage.setItem("toolkit-theme", document.body.classList.contains("light") ? "light" : "dark");
});
if (localStorage.getItem("toolkit-theme") === "light") {
  document.body.classList.add("light");
  $("#themeIcon").textContent = "☀";
}

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modal.classList.add("open");
}
function closeModal() { modal.classList.remove("open"); }
$("#closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });

function jsonTool() {
  openModal("منسق JSON", `
    <div class="field"><label for="jsonInput">JSON</label><textarea id="jsonInput" placeholder='{"name":"ToolKit","active":true}'></textarea></div>
    <div class="actions">
      <button class="action primary" id="jsonFormat">تنسيق</button>
      <button class="action" id="jsonMinify">تصغير</button>
      <button class="action" id="jsonCopy">نسخ</button>
      <button class="action" id="jsonClear">مسح</button>
    </div>
  `);
  const input = $("#jsonInput");
  $("#jsonFormat").addEventListener("click", () => formatJson(input, 2));
  $("#jsonMinify").addEventListener("click", () => formatJson(input, 0));
  $("#jsonCopy").addEventListener("click", () => input.value && copyText(input.value));
  $("#jsonClear").addEventListener("click", () => input.value = "");
}
function formatJson(input, spaces) {
  try {
    input.value = JSON.stringify(JSON.parse(input.value), null, spaces || undefined);
  } catch (error) {
    notify("JSON غير صالح");
  }
}

function base64Tool() {
  openModal("Base64", `
    <div class="field"><label for="baseInput">النص</label><textarea id="baseInput" placeholder="اكتب النص هنا"></textarea></div>
    <div class="actions">
      <button class="action primary" id="baseEncode">ترميز</button>
      <button class="action" id="baseDecode">فك الترميز</button>
      <button class="action" id="baseCopy">نسخ الناتج</button>
    </div>
  `);
  const input = $("#baseInput");
  $("#baseEncode").addEventListener("click", () => {
    try { input.value = btoa(unescape(encodeURIComponent(input.value))); } catch { notify("تعذر ترميز النص"); }
  });
  $("#baseDecode").addEventListener("click", () => {
    try { input.value = decodeURIComponent(escape(atob(input.value))); } catch { notify("Base64 غير صالح"); }
  });
  $("#baseCopy").addEventListener("click", () => input.value && copyText(input.value));
}

async function hashText(text, algorithm) {
  const digest = await crypto.subtle.digest(algorithm, new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function hashTool() {
  openModal("مولد Hash", `
    <div class="field"><label for="hashInput">النص</label><textarea id="hashInput" placeholder="اكتب النص المراد تجزئته"></textarea></div>
    <div class="field"><label for="hashAlgo">الخوارزمية</label><select id="hashAlgo"><option value="SHA-1">SHA-1</option><option value="SHA-256" selected>SHA-256</option><option value="SHA-512">SHA-512</option></select></div>
    <div class="field"><label for="hashOutput">النتيجة</label><textarea class="output" id="hashOutput" readonly></textarea></div>
    <div class="actions"><button class="action primary" id="hashGenerate">إنشاء Hash</button><button class="action" id="hashCopy">نسخ</button></div>
  `);
  $("#hashGenerate").addEventListener("click", async () => {
    $("#hashOutput").value = await hashText($("#hashInput").value, $("#hashAlgo").value);
  });
  $("#hashCopy").addEventListener("click", () => $("#hashOutput").value && copyText($("#hashOutput").value));
}

function uuidTool() {
  openModal("مولد UUID", `
    <div class="field"><label>UUIDv4</label><div class="uuid-row"><code id="uuidValue">${crypto.randomUUID()}</code><button class="action" id="uuidCopy">نسخ</button></div></div>
    <div class="actions"><button class="action primary" id="uuidGenerate">إنشاء جديد</button></div>
  `);
  $("#uuidGenerate").addEventListener("click", () => $("#uuidValue").textContent = crypto.randomUUID());
  $("#uuidCopy").addEventListener("click", () => copyText($("#uuidValue").textContent));
}

function caseTool() {
  openModal("محول الأحرف", `
    <div class="field"><label for="caseInput">النص</label><textarea id="caseInput" placeholder="ToolKit مرحبا"></textarea></div>
    <div class="actions">
      <button class="action" data-case="upper">حروف كبيرة</button>
      <button class="action" data-case="lower">حروف صغيرة</button>
      <button class="action" data-case="title">حرف أول كبير</button>
      <button class="action primary" id="caseCopy">نسخ</button>
    </div>
  `);
  const input = $("#caseInput");
  document.querySelectorAll("[data-case]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.case === "upper") input.value = input.value.toLocaleUpperCase();
      if (button.dataset.case === "lower") input.value = input.value.toLocaleLowerCase();
      if (button.dataset.case === "title") input.value = input.value.toLocaleLowerCase().replace(/(^|\s)\S/g, (char) => char.toLocaleUpperCase());
    });
  });
  $("#caseCopy").addEventListener("click", () => input.value && copyText(input.value));
}

function timestampTool() {
  openModal("محول Timestamp", `
    <div class="field"><label for="timestampInput">Unix Timestamp بالثواني أو الملي ثانية</label><input id="timestampInput" inputmode="numeric" /></div>
    <div class="actions"><button class="action primary" id="timestampConvert">تحويل</button><button class="action" id="timestampNow">الوقت الحالي</button></div>
    <div class="field"><label>النتيجة</label><textarea class="output timestamp-result" id="timestampOutput" readonly></textarea></div>
  `);
  const input = $("#timestampInput");
  const output = $("#timestampOutput");
  $("#timestampNow").addEventListener("click", () => { input.value = Math.floor(Date.now() / 1000); $("#timestampConvert").click(); });
  $("#timestampConvert").addEventListener("click", () => {
    let value = Number(input.value);
    if (!Number.isFinite(value)) return notify("Timestamp غير صالح");
    if (value > 9999999999) value /= 1000;
    const date = new Date(value * 1000);
    if (Number.isNaN(date.getTime())) return notify("التاريخ خارج النطاق");
    output.value = `${date.toString()}\n${date.toISOString()}`;
  });
  input.value = Math.floor(Date.now() / 1000);
  $("#timestampConvert").click();
}

const tools = { json: jsonTool, base64: base64Tool, hash: hashTool, uuid: uuidTool, case: caseTool, timestamp: timestampTool };
document.querySelectorAll("[data-open]").forEach((button) => button.addEventListener("click", () => tools[button.dataset.open]()));
