const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createStore() {
  const values = new Map();
  const localStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  const window = {};
  const context = vm.createContext({ window, localStorage, Intl, Date, Math, JSON, Set, Number, String, encodeURIComponent });
  for (const file of ["products.js", "core.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context, { filename: file });
  return window.AllamStore;
}

test("source bean prices and size selection", () => {
  const store = createStore(), catalog = store.catalog();
  assert.equal(catalog.products.length, 21);
  const line = store.resolve({ productId: "bean-1", sizeId: "quarter", addonIds: [], quantity: 2 });
  assert.equal(line.unit, 18000);
  assert.equal(line.total, 36000);
  assert.equal(store.resolve({ productId: "bean-1", sizeId: "missing", quantity: 1 }), null);
});

test("add-ons, decimal amounts, merging, quantity changes and removal", () => {
  const store = createStore(), catalog = store.catalog();
  // Fixtures exist only in this test process.
  catalog.products.push({ id: "extra", categoryId: "addons", name: "إضافة اختبار", price: 5.25 });
  catalog.products.push({ id: "drink", categoryId: "hot", name: "منتج اختبار", price: 30.1, addonIds: ["extra"] });
  store.saveCatalog(catalog);
  const raw = { productId: "drink", sizeId: "", addonIds: ["extra"], quantity: 2 };
  assert.equal(store.resolve(raw).unit, 3535);
  assert.equal(store.resolve(raw).total, 7070);
  assert.equal(store.addLine(raw), true);
  assert.equal(store.addLine(raw), true);
  let lines = store.cart();
  assert.equal(lines.length, 1);
  assert.equal(lines[0].quantity, 4);
  assert.equal(store.total(lines), 14140);
  store.changeLine(lines[0].key, -1);
  lines = store.cart();
  assert.equal(store.total(lines), 10605);
  store.changeLine(lines[0].key, 0, true);
  assert.equal(store.cart().length, 0);
});

test("WhatsApp message includes order details and delivery total", () => {
  const store = createStore(), catalog = store.catalog();
  const lines = [store.resolve({ productId: "bean-1", sizeId: "eighth", addonIds: [], quantity: 2 })];
  const order = { number: "AL-TEST", name: "عميل اختبار", phone: "01000000000", method: "delivery", address: "عنوان اختبار", fee: 2550, notes: "ملاحظة اختبار" };
  const message = store.orderMessage(order, lines, catalog.settings);
  for (const part of ["ALLAM COFFEE", "AL-TEST", "عميل اختبار", "1/8 كيلو", "الكمية: 2", "ملاحظة اختبار", store.money(20550, catalog.settings)]) assert.ok(message.includes(part));
  const url = new URL(store.whatsappLink(catalog.settings.whatsapp, message));
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/201113016663");
  assert.equal(url.searchParams.get("text"), message);
  const pickup = store.orderMessage({ ...order, method: "pickup" }, lines, catalog.settings);
  assert.ok(pickup.includes("استلام من الكافيه"));
  assert.ok(pickup.includes(store.money(18000, catalog.settings)));
});

test("unavailable products and invalid options cannot be added", () => {
  const store = createStore(), catalog = store.catalog();
  catalog.products[0].available = false;
  store.saveCatalog(catalog);
  assert.equal(store.addLine({ productId: "bean-1", sizeId: "eighth", quantity: 1 }), false);
  assert.equal(store.resolve({ productId: "bean-2", sizeId: "eighth", addonIds: ["unknown"], quantity: 1 }), null);
  assert.equal(store.cents(""), NaN);
  assert.equal(store.waNumber("+٢٠١١١٣٠١٦٦٦٣"), "201113016663");
});
