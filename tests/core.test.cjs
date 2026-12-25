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
  assert.equal(catalog.products.filter(p => p.categoryId === "beans").length, 21);
  const line = store.resolve({ productId: "bean-1", sizeId: "quarter", addonIds: [], quantity: 2 });
  assert.equal(line.unit, 18000);
  assert.equal(line.total, 36000);
  assert.equal(store.resolve({ productId: "bean-1", sizeId: "missing", quantity: 1 }), null);
});

test("drinks and add-ons match the menu prices and sizes", () => {
  const store = createStore(), catalog = store.catalog();
  const counts = Object.fromEntries(catalog.categories.map(c => [c.id, catalog.products.filter(p => p.categoryId === c.id).length]));
  assert.deepEqual(JSON.parse(JSON.stringify(counts)), { hot: 33, iced: 16, frappe: 19, espresso: 5, smoothie: 4, mojito: 11, addons: 9, beans: 21 });
  assert.equal(new Set(catalog.products.map(p => p.id)).size, catalog.products.length);
  const turkish = store.resolve({ productId: "hot-1", sizeId: "S", addonIds: ["addons-5"], quantity: 2 });
  assert.equal(turkish.unit, 6000);
  assert.equal(turkish.total, 12000);
  assert.equal(store.resolve({ productId: "iced-16", sizeId: "L", quantity: 1 }).unit, 12500);
  assert.equal(store.resolve({ productId: "mojito-9", sizeId: "L", quantity: 1 }).unit, 10500);
  const photos = catalog.products.map(p => p.image).filter(Boolean);
  assert.equal(new Set(photos).size, photos.length);
  for (const photo of photos) assert.ok(photo.startsWith("assets/menu/") && fs.existsSync(path.join(__dirname, "..", photo)));
  const names = catalog.products.map(p => p.categoryId + ":" + p.name.trim());
  assert.equal(new Set(names).size, names.length);
  for (const p of catalog.products) {
    assert.ok(p.name && p.description);
    assert.ok(p.sizes?.length ? p.sizes.every(s => Number.isFinite(store.cents(s.price))) : Number.isFinite(store.cents(p.price)));
  }
});

test("customer-facing size labels and exact price ranges", () => {
  const store = createStore(), catalog = store.catalog();
  assert.equal(store.sizeLabel({ name: "S" }), "سنجل");
  assert.equal(store.sizeLabel({ name: "D" }), "دبل");
  assert.equal(store.sizeLabel({ name: "MD" }), "الحجم المتوسط");
  assert.equal(store.sizeLabel({ name: "L" }), "الحجم الكبير");
  const single = catalog.products.find(p => p.id === "hot-4");
  assert.equal(single.sizes.length, 1);
  assert.equal(store.priceLabel(single, catalog.settings), `D ${store.money(7000, catalog.settings)}`);
  const hot = catalog.products.find(p => p.id === "hot-1");
  assert.equal(store.priceLabel(hot, catalog.settings), `S ${store.money(3500, catalog.settings)} و D ${store.money(4500, catalog.settings)}`);
  const multiple = catalog.products.find(p => p.id === "iced-4");
  assert.equal(store.priceLabel(multiple, catalog.settings), `MD ${store.money(7000, catalog.settings)} و L ${store.money(8500, catalog.settings)}`);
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

test("WhatsApp messages follow the three order templates", () => {
  const store = createStore(), catalog = store.catalog();
  const lines = [store.resolve({ productId: "bean-1", sizeId: "eighth", addonIds: [], quantity: 2 })];
  const order = { number: "AL-TEST", phone: "01000000000", address: "عنوان اختبار", fee: 2550, table: "7" };
  const start = `طلب جديد – كافيه\n\nطلب رقم #AL-TEST\n\nتفاصيل الطلب:\n\n- ${lines[0].product.name} × 2 — ١٨٠ جنيه`;
  const cases = [
    ["pickup", `${start}\n\nنوع الطلب: استلام من الفرع\n\nالإجمالي النهائي: ١٨٠ جنيه\n\nيرجى تجهيز الطلب.`],
    ["dine-in", `${start}\n\nنوع الطلب: داخل الكافيه\n\nرقم الترابيزة: 7\n\nالإجمالي النهائي: ١٨٠ جنيه\n\nيرجى تجهيز الطلب للترابيزة رقم 7.`],
    ["delivery", `${start}\n\nنوع الطلب: توصيل\n\nالعنوان: عنوان اختبار\n\nرقم الهاتف: 01000000000\n\nرسوم التوصيل: ٢٥٫٥ جنيه\n\nالإجمالي النهائي: ٢٠٥٫٥ جنيه`]
  ];
  for (const [method, expected] of cases) {
    const message = store.orderMessage({ ...order, method }, lines, catalog.settings);
    assert.equal(message, expected);
    const url = new URL(store.whatsappLink(catalog.settings.whatsapp, message));
    assert.equal(url.hostname, "wa.me");
    assert.equal(url.pathname, "/201113016663");
    assert.equal(url.searchParams.get("text"), expected);
  }
  const pending = store.orderMessage({ ...order, method: "delivery", fee: null }, lines, catalog.settings);
  assert.equal(pending, null);
});

test("unavailable products and invalid options cannot be added", () => {
  const store = createStore(), catalog = store.catalog();
  catalog.products.find(p => p.id === "bean-1").available = false;
  store.saveCatalog(catalog);
  assert.equal(store.addLine({ productId: "bean-1", sizeId: "eighth", quantity: 1 }), false);
  assert.equal(store.resolve({ productId: "bean-2", sizeId: "eighth", addonIds: ["unknown"], quantity: 1 }), null);
  assert.equal(store.cents(""), NaN);
  assert.equal(store.waNumber("+٢٠١١١٣٠١٦٦٦٣"), "201113016663");
});
