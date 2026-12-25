/* العمليات المشتركة للمنيو والسلة والإدارة. الأسعار تحسب بوحدات صحيحة من القروش. */
window.AllamStore = (() => {
  const KEYS = { catalog: "allam.catalog.v1", cart: "allam.cart.v1" };
  const clone = value => JSON.parse(JSON.stringify(value));
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function read(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : clone(fallback); }
    catch { return clone(fallback); }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { window.dispatchEvent(new CustomEvent("allam-storage-error")); return false; }
  }
  function catalog() {
    const base = clone(window.ALLAM_CATALOG);
    const saved = read(KEYS.catalog, base);
    if (!saved || !Array.isArray(saved.categories) || !Array.isArray(saved.products)) return base;
    return { settings: { ...base.settings, ...saved.settings }, categories: saved.categories, products: saved.products };
  }
  function cents(value) {
    if (value === "" || value === null || value === undefined) return NaN;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 1000000 ? Math.round(n * 100) : NaN;
  }
  function money(value, settings = catalog().settings) {
    return `${new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value / 100)} ${settings.currency || "ج.م"}`;
  }
  function sizeLabel(size) {
    const labels = { S: "سنجل", D: "دبل", MD: "الحجم المتوسط", L: "الحجم الكبير" };
    return labels[size?.name] || size?.name || "";
  }
  function priceLabel(product, settings) {
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const prices = (sizes.length ? sizes.map(s => cents(s.price)) : [cents(product.price)]).filter(Number.isFinite);
    if (!prices.length || prices.length !== (sizes.length || 1)) return "السعر غير متاح";
    if (!sizes.length) return money(prices[0], settings);
    return sizes.map((size, index) => {
      const name = String(size.name || "").trim();
      const label = /^(s|d|md|l)$/i.test(name) ? name.toUpperCase() : name;
      return `${label} ${money(prices[index], settings)}`.trim();
    }).join(" و ");
  }
  function id() {
    return globalThis.crypto?.randomUUID?.() || `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }
  function imageUrl(value) {
    const s = String(value || "").trim();
    return /^(https?:\/\/|data:image\/(png|jpeg|webp|gif);base64,|(?:\.\/)?assets\/)/i.test(s) ? s : "";
  }
  function resolve(line, data = catalog()) {
    if (!line || typeof line !== "object") return null;
    const product = data.products.find(p => p.id === line.productId && p.available !== false);
    if (!product) return null;
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const size = sizes.length ? sizes.find(s => s.id === line.sizeId) : null;
    if (sizes.length && !size) return null;
    const base = cents(size ? size.price : product.price);
    if (!Number.isFinite(base)) return null;
    const allowed = Array.isArray(product.addonIds) ? product.addonIds : [];
    const selected = [...new Set(Array.isArray(line.addonIds) ? line.addonIds : [])].sort();
    const addons = selected.map(a => data.products.find(p => p.id === a && p.available !== false && allowed.includes(a) && p.categoryId === "addons"));
    if (addons.some(a => !a || !Number.isFinite(cents(a.price)))) return null;
    const quantity = Number(line.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
    const unit = base + addons.reduce((sum, a) => sum + cents(a.price), 0);
    const key = JSON.stringify([product.id, size?.id || "", selected]);
    return { key, product, size, addons, quantity, unit, total: unit * quantity,
      raw: { productId: product.id, sizeId: size?.id || "", addonIds: selected, quantity } };
  }
  function cart(data = catalog()) {
    const raw = read(KEYS.cart, []);
    return (Array.isArray(raw) ? raw : []).map(line => resolve(line, data)).filter(Boolean);
  }
  function saveCart(lines) { return write(KEYS.cart, lines.map(l => l.raw || l)); }
  function addLine(line) {
    const data = catalog(), next = resolve(line, data);
    if (!next) return false;
    const lines = cart(data), existing = lines.find(l => l.key === next.key);
    if (existing) {
      if (existing.quantity + next.quantity > 99) return false;
      existing.raw.quantity += next.quantity;
    } else lines.push(next);
    return saveCart(lines);
  }
  function changeLine(key, delta, remove = false) {
    const lines = cart();
    const index = lines.findIndex(l => l.key === key);
    if (index < 0) return false;
    if (remove || lines[index].quantity + delta < 1) lines.splice(index, 1);
    else lines[index].raw.quantity = Math.min(99, lines[index].quantity + delta);
    return saveCart(lines);
  }
  function total(lines) { return lines.reduce((sum, line) => sum + line.total, 0); }
  function saveCatalog(data) { return write(KEYS.catalog, data); }
  function resetCatalog() {
    try { localStorage.removeItem(KEYS.catalog); return true; }
    catch { window.dispatchEvent(new CustomEvent("allam-storage-error")); return false; }
  }
  function waNumber(value) {
    return String(value || "").replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) - (c <= "٩" ? 0x660 : 0x6f0))).replace(/[^0-9]/g, "").replace(/^00/, "");
  }
  function orderMessage(order, lines, settings) {
    const pounds = value => `${new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value / 100)} جنيه`;
    const items = lines.map(l => `- ${l.product.name} × ${l.quantity} — ${pounds(l.total)}`).join("\n");
    const parts = ["طلب جديد – كافيه", `طلب رقم #${order.number}`, `تفاصيل الطلب:\n\n${items}`];
    let final = total(lines);
    if (order.method === "delivery") {
      if (!Number.isFinite(order.fee)) return null;
      parts.push("نوع الطلب: توصيل", `العنوان: ${order.address}`, `رقم الهاتف: ${order.phone}`);
      parts.push(`رسوم التوصيل: ${pounds(order.fee)}`);
      final += order.fee;
    } else if (order.method === "dine-in") {
      parts.push("نوع الطلب: داخل الكافيه", `رقم الترابيزة: ${order.table}`);
    } else {
      parts.push("نوع الطلب: استلام من الفرع");
    }
    parts.push(`الإجمالي النهائي: ${pounds(final)}`);
    if (order.method === "dine-in") parts.push(`يرجى تجهيز الطلب للترابيزة رقم ${order.table}.`);
    else if (order.method !== "delivery") parts.push("يرجى تجهيز الطلب.");
    return parts.join("\n\n");
  }
  function whatsappLink(number, message) { return `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(message)}`; }
  return { KEYS, escape, catalog, cents, money, sizeLabel, priceLabel, id, imageUrl, resolve, cart, saveCart, addLine, changeLine, total, saveCatalog, resetCatalog, waNumber, orderMessage, whatsappLink };
})();
