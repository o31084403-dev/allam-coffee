(() => {
  const S = window.AllamStore, I = window.AllamIcons, U = window.AllamUI, e = S.escape;
  let selected = new URLSearchParams(location.search).get("category") || "";
  const grid = document.getElementById("category-grid"), products = document.getElementById("product-grid");
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-labelledby", "product-dialog-title");
  document.body.append(dialog);
  let current = null, qty = 1, limit = 12;
  function card(p, data) {
    const img = S.imageUrl(p.image), category = data.categories.find(c => c.id === p.categoryId);
    const sizes = Array.isArray(p.sizes) ? p.sizes : [];
    const price = sizes.length ? Math.min(...sizes.map(s => S.cents(s.price)).filter(Number.isFinite)) : S.cents(p.price);
    const displayPrice = Number.isFinite(price) ? `${sizes.length > 1 ? "من " : ""}${S.money(price, data.settings)}` : "";
    const illustrative = img.startsWith("assets/menu/");
    return `<article class="product-card"><div class="product-visual">${img ? `<img src="${e(img)}" alt="${e(illustrative ? `صورة توضيحية لـ ${p.name}` : p.name)}" loading="lazy">${illustrative ? '<span class="photo-label">صورة توضيحية</span>' : ""}` : I.icon(category?.icon || "beans")}</div><div class="product-info"><h3>${e(p.name)}</h3>${p.description ? `<p>${e(p.description)}</p>` : ""}<strong class="price">${e(displayPrice)}</strong><button class="button button-dark" type="button" data-product-id="${e(p.id)}" ${p.available === false || !Number.isFinite(price) ? "disabled" : ""}>${p.available === false ? "غير متاح" : "اختيار المنتج"} ${I.icon("plus")}</button></div></article>`;
  }
  function render() {
    const data = S.catalog();
    if (!data.categories.some(c => c.id === selected)) selected = "";
    grid.innerHTML = data.categories.map(c => `<button type="button" class="category-card" data-category="${e(c.id)}" aria-pressed="${c.id === selected}"><span class="category-icon">${I.icon(c.icon)}</span><span class="category-label">${e(c.name)}</span></button>`).join("");
    document.getElementById("category-count").textContent = `${new Intl.NumberFormat("ar-EG").format(data.categories.length)} أقسام`;
    document.getElementById("menu-title").textContent = selected ? data.categories.find(c => c.id === selected).name : "قائمة المنتجات";
    document.getElementById("all-products").hidden = !selected;
    const list = data.products.filter(p => !selected || p.categoryId === selected);
    products.innerHTML = list.length ? list.slice(0, limit).map(p => card(p, data)).join("") : `<div class="empty-state"><span class="category-icon">${I.icon("hot")}</span><p>${selected ? "لا توجد منتجات في هذا القسم حتى الآن." : "ستظهر المنتجات هنا بعد إضافتها إلى ملف المنيو."}</p></div>`;
    document.getElementById("load-more").hidden = list.length <= limit;
    const featured = data.products.filter(p => p.featured && p.available !== false);
    document.getElementById("featured").hidden = !!selected || !featured.length;
    document.getElementById("featured-grid").innerHTML = featured.map(p => card(p, data)).join("");
  }
  function selectCategory(id) {
    selected = id;
    limit = 12;
    render();
    document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
  }
  function openProduct(id) {
    const data = S.catalog(), p = data.products.find(x => x.id === id && x.available !== false);
    if (!p) return;
    current = p;
    qty = 1;
    const sizes = Array.isArray(p.sizes) ? p.sizes : [];
    const addons = data.products.filter(a => a.categoryId === "addons" && a.available !== false && (p.addonIds || []).includes(a.id) && Number.isFinite(S.cents(a.price)));
    dialog.innerHTML = `<form id="product-form"><div class="dialog-heading"><h2 id="product-dialog-title">${e(p.name)}</h2><button class="icon-button" type="button" data-close-dialog aria-label="إغلاق">${I.icon("close")}</button></div>${p.description ? `<p class="muted">${e(p.description)}</p>` : ""}
      ${sizes.length ? `<fieldset class="option-group"><legend>الحجم أو الوزن</legend>${sizes.map((s, i) => `<label class="check-line"><input type="radio" name="size" value="${e(s.id)}" ${i === 0 ? "checked" : ""}> ${e(s.name)} · ${e(S.money(S.cents(s.price), data.settings))}</label>`).join("")}</fieldset>` : ""}
      ${addons.length ? `<fieldset class="option-group"><legend>الإضافات</legend>${addons.map(a => `<label class="check-line"><input type="checkbox" name="addon" value="${e(a.id)}"> ${e(a.name)} · ${e(S.money(S.cents(a.price), data.settings))}</label>`).join("")}</fieldset>` : ""}
      <div class="total-row"><strong>الكمية</strong>${U.quantity(qty, "", "product")}</div>
      <div class="total-row"><strong>الإجمالي</strong><strong class="price" id="product-total"></strong></div>
      <button class="button button-dark full-width" type="submit">إضافة إلى السلة ${I.icon("bag")}</button></form>`;
    updateTotal();
    dialog.showModal();
  }
  function selection() {
    const form = dialog.querySelector("form");
    const f = new FormData(form);
    return { productId: current.id, sizeId: f.get("size") || "", addonIds: f.getAll("addon"), quantity: qty };
  }
  function updateTotal() {
    const data = S.catalog(), line = S.resolve(selection(), data);
    dialog.querySelector("#product-total").textContent = line ? S.money(line.total, data.settings) : "تعذر حساب السعر";
  }
  dialog.addEventListener("change", updateTotal);
  dialog.addEventListener("click", event => {
    const button = event.target.closest("[data-quantity-action]");
    if (!button) return;
    qty = Math.max(1, Math.min(99, qty + (button.dataset.quantityAction === "plus" ? 1 : -1)));
    dialog.querySelector("output").textContent = new Intl.NumberFormat("ar-EG").format(qty);
    updateTotal();
  });
  dialog.addEventListener("submit", event => {
    event.preventDefault();
    if (S.addLine(selection())) { dialog.close(); U.renderCart(); U.notify("تمت إضافة المنتج إلى السلة"); }
    else U.notify("تعذرت الإضافة. تحقق من توفر المنتج والكمية.");
  });
  document.addEventListener("click", event => {
    const category = event.target.closest("[data-category], [data-go-category]");
    const product = event.target.closest("[data-product-id]");
    if (category) { event.preventDefault(); selectCategory(category.dataset.category || category.dataset.goCategory); }
    if (product) openProduct(product.dataset.productId);
  });
  document.getElementById("all-products").addEventListener("click", () => selectCategory(""));
  document.getElementById("load-more").addEventListener("click", () => { limit += 12; render(); });
  document.querySelector("[data-order-now]").addEventListener("click", () => { selected = ""; limit = 12; render(); });
  window.addEventListener("storage", render);
  render();
})();
