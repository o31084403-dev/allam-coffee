const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("checkout opens the correct WhatsApp message for each order type", () => {
  const storage = new Map(), opened = [], notices = [], handlers = {};
  const field = () => ({ value: "", disabled: false, required: false, setCustomValidity() {}, reportValidity() {} });
  const form = {
    elements: { method: field(), address: field(), phone: field(), table: field() },
    addEventListener: (name, handler) => { handlers[name] = handler; }
  };
  const elements = {
    "checkout-content": { addEventListener() {} },
    "checkout-form": form,
    "delivery-fields": {}, "table-fields": {}, "order-summary": {}, "checkout-result": {}
  };
  const window = {
    AllamIcons: { icon: () => "" },
    AllamUI: { lineDetails: () => "", notify: message => notices.push(message) },
    addEventListener() {},
    open: url => opened.push(url)
  };
  class FormData {
    constructor(target) { this.fields = target.elements; }
    get(name) { const f = this.fields[name]; return f && !f.disabled ? f.value : null; }
  }
  const context = vm.createContext({
    window, document: { getElementById: id => elements[id] }, FormData,
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    Intl, Date, Math, URL, encodeURIComponent
  });
  for (const file of ["products.js", "core.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context);
  }
  const catalog = window.AllamStore.catalog();
  catalog.settings.deliveryFee = 25.5;
  window.AllamStore.saveCatalog(catalog);
  assert.equal(window.AllamStore.addLine({ productId: "hot-1", sizeId: "S", addonIds: [], quantity: 2 }), true);
  form.elements.method.value = "delivery";
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "checkout.js"), "utf8"), context);
  form.elements.address.value = "عنوان العميل";
  form.elements.phone.value = "01012345678";
  form.elements.table.value = "٣";
  for (const method of ["pickup", "dine-in", "delivery"]) {
    form.elements.method.value = method;
    handlers.change();
    assert.equal(form.elements.phone.disabled, method !== "delivery");
    assert.equal(form.elements.table.disabled, method !== "dine-in");
    handlers.submit({ preventDefault() {}, currentTarget: form });
    const url = new URL(opened.at(-1)), message = url.searchParams.get("text");
    assert.equal(url.pathname, "/201113016663");
    assert.match(message, /^طلب جديد – كافيه\n\nطلب رقم #AL-/);
    assert.ok(message.includes("- تركي سادة × 2 — ٧٠ جنيه"));
    assert.equal((message.match(/الإجمالي النهائي:/g) || []).length, 1);
    assert.equal(message.includes("رقم الترابيزة:"), method === "dine-in");
    assert.equal(message.includes("رقم الهاتف:"), method === "delivery");
    assert.equal(message.includes("رسوم التوصيل:"), method === "delivery");
  }
  assert.equal(opened.length, 3);
  catalog.settings.deliveryFee = null;
  window.AllamStore.saveCatalog(catalog);
  handlers.submit({ preventDefault() {}, currentTarget: form });
  assert.equal(opened.length, 3);
  assert.match(notices.at(-1), /لم يحدد الكافيه رسوم التوصيل/);
});
