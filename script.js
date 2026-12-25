(() => {
  const S = window.AllamStore, I = window.AllamIcons, U = window.AllamUI, A = window.AllamArt, e = S.escape;
  let selected = new URLSearchParams(location.search).get("category") || "";
  const grid = document.getElementById("category-grid"), products = document.getElementById("product-grid");
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-labelledby", "product-dialog-title");
  document.body.append(dialog);
  let current = null, qty = 1, limit = 12, hotGroup = "";
  const hotGroups = [
    { id: "coffee", name: "القهوة" },
    { id: "milk-coffee", name: "الكابتشينو واللاتيه" },
    { id: "tea", name: "الشاي والأعشاب" },
    { id: "other", name: "الشوكولاتة ومشروبات أخرى" }
  ];
  const hotFilters = document.createElement("div");
  hotFilters.className = "hot-filters";
  hotFilters.setAttribute("role", "group");
  hotFilters.setAttribute("aria-label", "تصنيفات المشروبات الساخنة");
  hotFilters.hidden = true;
  products.before(hotFilters);
  function hotGroupFor(product) {
    const name = product.name.trim();
    if (/شاي|أعشاب|اعشاب/.test(name)) return "tea";
    if (/كابتشينو|لاتيه|فلات وايت|ميكاتو|موكا/.test(name) && !/^كورتو/.test(name)) return "milk-coffee";
    if (/تركي|كورتو|فرنساوي|نسكافيه|أمريكانو|امريكانو|إسبريسو|اسبريسو|رستريتو/.test(name)) return "coffee";
    return "other";
  }
  function renderHotFilters() {
    hotFilters.hidden = selected !== "hot";
    if (hotFilters.hidden) return;
    hotFilters.innerHTML = [{ id: "", name: "عرض الكل" }, ...hotGroups].map(group =>
      `<button type="button" class="hot-filter" data-hot-group="${e(group.id)}" aria-pressed="${hotGroup === group.id}">${e(group.name)}</button>`
    ).join("");
  }
  function visual(p, eager = false) {
    const img = S.imageUrl(p.image);
    return `<div class="product-visual" data-visual-id="${e(p.id)}" role="img" aria-label="${e(p.name)}">${img ? `<img src="${e(img)}" alt="" ${eager ? "" : 'loading="lazy"'}>` : A.render(p)}</div>`;
  }
  function card(p, data) {
    const category = data.categories.find(c => c.id === p.categoryId);
    return `<article class="product-card">${visual(p)}<div class="product-info">
      <span class="product-category">${e(category?.name || "")}</span><h3>${e(p.name)}</h3>
      <p>${e(p.description || "من قائمة علام كوفي.")}</p>
      <strong class="price">${e(S.priceLabel(p, data.settings))}</strong>
      <button class="button button-dark" type="button" data-product-id="${e(p.id)}" ${p.available === false ? "disabled" : ""}>${p.available === false ? "غير متاح" : "اختيار المنتج"} ${I.icon("plus")}</button>
      </div></article>`;
  }
  function validProduct(p) {
    if (!p || typeof p.name !== "string" || !p.name.trim()) return false;
    const sizes = Array.isArray(p.sizes) ? p.sizes : [];
    return sizes.length ? sizes.every(s => Number.isFinite(S.cents(s.price))) : Number.isFinite(S.cents(p.price));
  }
  function render() {
    const data = S.catalog();
    if (!data.categories.some(c => c.id === selected)) selected = "";
    grid.innerHTML = data.categories.map(c => `<button type="button" class="category-card" data-category="${e(c.id)}" aria-pressed="${c.id === selected}"><span class="category-icon">${I.icon(c.icon)}</span><span class="category-label">${e(c.name)}</span></button>`).join("");
    document.getElementById("category-count").textContent = `${new Intl.NumberFormat("ar-EG").format(data.categories.length)} أقسام`;
    document.getElementById("menu-title").textContent = selected ? data.categories.find(c => c.id === selected).name : "قائمة المنتجات";
    document.getElementById("all-products").hidden = !selected || selected === "hot";
    renderHotFilters();
    const featured = data.products.filter(p => validProduct(p) && p.featured && p.available !== false);
    const featuredIds = new Set(featured.map(p => p.id)), seen = new Set();
    const list = data.products.filter(p => {
      if (!validProduct(p) || (selected && p.categoryId !== selected)) return false;
      if (selected === "hot" && hotGroup && hotGroupFor(p) !== hotGroup) return false;
      if (!selected && featuredIds.has(p.id)) return false;
      const key = p.categoryId + ":" + p.name.trim().replace(/\s+/g, " ");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const visible = selected === "hot" ? list : list.slice(0, limit);
    products.innerHTML = list.length ? visible.map(p => card(p, data)).join("") : `<div class="empty-state"><span class="category-icon">${I.icon("hot")}</span><p>${selected ? "لا توجد منتجات في هذا القسم حتى الآن." : "ستظهر المنتجات هنا بعد إضافتها إلى ملف المنيو."}</p></div>`;
    document.getElementById("load-more").hidden = selected === "hot" || list.length <= limit;
    document.getElementById("featured").hidden = !!selected || !featured.length;
    document.getElementById("featured-grid").innerHTML = featured.map(p => card(p, data)).join("");
  }
  function selectCategory(id) {
    selected = id;
    hotGroup = "";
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
    dialog.className = "product-dialog";
    dialog.innerHTML = `<form id="product-form">${visual(p, true)}<div class="product-dialog-content"><div class="dialog-heading"><h2 id="product-dialog-title">${e(p.name)}</h2><button class="icon-button" type="button" data-close-dialog aria-label="إغلاق">${I.icon("close")}</button></div><p class="muted">${e(p.description || "من قائمة علام كوفي.")}</p>
      ${sizes.length ? `<fieldset class="option-group"><legend>الحجم أو الوزن</legend><div class="size-options">${sizes.map((s, i) => `<label class="check-line"><input type="radio" name="size" value="${e(s.id)}" ${i === 0 ? "checked" : ""}> <span>${e(S.sizeLabel(s))}</span><strong>${e(S.money(S.cents(s.price), data.settings))}</strong></label>`).join("")}</div>${sizes.length === 1 ? '<small class="muted">هذا هو الحجم المذكور في المنيو.</small>' : ""}</fieldset>` : `<p class="price">${e(S.priceLabel(p, data.settings))}</p>`}
      ${addons.length ? `<fieldset class="option-group"><legend>الإضافات</legend>${addons.map(a => `<label class="check-line"><input type="checkbox" name="addon" value="${e(a.id)}"> ${e(a.name)} · ${e(S.money(S.cents(a.price), data.settings))}</label>`).join("")}</fieldset>` : ""}
      <div class="total-row"><strong>الكمية</strong>${U.quantity(qty, "", "product")}</div>
      <div class="total-row"><strong>الإجمالي</strong><strong class="price" id="product-total"></strong></div>
      <button class="button button-dark full-width" type="submit">إضافة إلى السلة ${I.icon("bag")}</button></div></form>`;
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
    const filter = event.target.closest("[data-hot-group]");
    if (filter && selected === "hot") {
      hotGroup = filter.dataset.hotGroup;
      render();
      [...hotFilters.querySelectorAll("button")].find(b => b.dataset.hotGroup === hotGroup)?.focus({ preventScroll: true });
      return;
    }
    const category = event.target.closest("[data-category], [data-go-category]");
    const product = event.target.closest("[data-product-id]");
    if (category) { event.preventDefault(); selectCategory(category.dataset.category || category.dataset.goCategory); }
    if (product) openProduct(product.dataset.productId);
    if (event.target.closest("[data-show-all]")) { selected = ""; hotGroup = ""; limit = 12; render(); }
  });
  document.addEventListener("error", event => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    const visual = img.closest("[data-visual-id]");
    if (!visual) return;
    const p = S.catalog().products.find(item => item.id === visual.dataset.visualId);
    if (p) visual.innerHTML = A.render(p);
  }, true);
  document.getElementById("all-products").addEventListener("click", () => selectCategory(""));
  document.getElementById("load-more").addEventListener("click", () => { limit += 12; render(); });
  document.querySelector("[data-order-now]").addEventListener("click", () => { selected = ""; hotGroup = ""; limit = 12; render(); });
  window.addEventListener("storage", render);
  render();
})();
