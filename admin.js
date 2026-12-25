(() => {
  const S = window.AllamStore, I = window.AllamIcons, U = window.AllamUI, e = S.escape;
  const root = document.getElementById("admin-content");
  let tab = "products", editing = "", retainedImage = "";
  const iconNames = ["hot", "iced", "frappe", "espresso", "smoothie", "mojito", "addons", "beans"];
  const iconLabels = ["ساخنة", "آيس", "فرابيه", "إسبرسو", "سموزي", "موهيتو", "إضافات", "بن"];
  function save(data) { if (!S.saveCatalog(data)) return false; U.notify("تم حفظ التعديلات في هذا المتصفح"); return true; }
  function setTab(next) {
    tab = next; editing = "";
    document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    render();
  }
  function actions(id, canDelete = true) {
    return `<div class="inline-actions"><button type="button" class="icon-button" data-edit="${e(id)}" aria-label="تعديل">${I.icon("edit")}</button>${canDelete ? `<button type="button" class="icon-button" data-delete="${e(id)}" aria-label="حذف">${I.icon("trash")}</button>` : ""}</div>`;
  }
  function render() {
    const data = S.catalog();
    if (tab === "settings") { renderSettings(data); return; }
    const label = tab === "products" ? "منتج" : "قسم";
    root.innerHTML = `<section class="panel"><div class="dialog-heading"><h2>${tab === "products" ? "المنتجات" : "الأقسام"}</h2><button type="button" class="button button-dark" data-new>${I.icon("plus")} إضافة ${label}</button></div>
      <div id="editor"></div><div class="admin-list">${(tab === "products" ? data.products : data.categories).map(item => {
        const detail = tab === "products" ? `${data.categories.find(c => c.id === item.categoryId)?.name || ""} · ${item.available === false ? "غير متاح" : "متاح"}${item.featured ? " · من الأكثر طلباً" : ""}` : "قسم المنيو";
        return `<div class="admin-item"><div><strong>${e(item.name)}</strong><small>${e(detail)}</small></div>${actions(item.id, tab === "products" || !["addons", "beans"].includes(item.id))}</div>`;
      }).join("") || `<p class="muted">لا توجد عناصر بعد.</p>`}</div></section>`;
    if (editing) tab === "products" ? productEditor(data, editing) : categoryEditor(data, editing);
  }
  function editorFrame(title, content) {
    return `<form class="admin-form" id="editor-form"><div class="dialog-heading"><h3>${title}</h3></div>${content}<p class="form-error" id="editor-error" role="alert" hidden></p><div class="inline-actions"><button class="button button-dark" type="submit">حفظ</button><button class="button button-light" type="button" data-cancel>إلغاء</button></div></form>`;
  }
  function sizeRow(size = {}, fixed = false) {
    return `<div class="size-row" data-size-id="${e(size.id || S.id())}"><input class="input" data-size-name required maxlength="50" placeholder="اسم الحجم" value="${e(size.name || "")}" ${fixed ? "readonly" : ""}><input class="input" data-size-price type="number" min="0" max="1000000" step="0.01" required placeholder="السعر" value="${e(size.price ?? "")}">${fixed ? "" : `<button type="button" class="icon-button" data-remove-size aria-label="حذف الحجم">${I.icon("trash")}</button>`}</div>`;
  }
  function productEditor(data, id) {
    if (!data.categories.length) { U.notify("أضف قسماً أولاً"); editing = ""; return; }
    const p = data.products.find(x => x.id === id) || { categoryId: data.categories[0].id, available: true };
    retainedImage = p.image || "";
    const img = retainedImage.startsWith("data:") ? "" : retainedImage;
    document.getElementById("editor").innerHTML = editorFrame(id === "new" ? "إضافة منتج" : "تعديل المنتج", `
      <label class="field">اسم المنتج<input name="name" required maxlength="100" value="${e(p.name || "")}"></label>
      <label class="field">القسم<select name="category">${data.categories.map(c => `<option value="${e(c.id)}" ${c.id === p.categoryId ? "selected" : ""}>${e(c.name)}</option>`).join("")}</select></label>
      <label class="field">الوصف اختياري<textarea name="description" maxlength="500">${e(p.description || "")}</textarea></label>
      <div id="price-editor"></div><div id="addons-editor"></div>
      <label class="field">مسار الصورة أو رابطها اختياري<input name="image" value="${e(img)}" placeholder="assets/product.jpg أو https://…"></label>
      <label class="field">أو اختر صورة من الجهاز<input name="imageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif"><small>حتى ١ ميجابايت للصورة.</small></label>
      <div id="image-status">${retainedImage ? `<button type="button" class="text-button" data-clear-image>إزالة الصورة الحالية</button>` : ""}</div>
      <label class="check-line"><input type="checkbox" name="available" ${p.available !== false ? "checked" : ""}> متاح للطلب</label>
      <label class="check-line"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}> من الأكثر طلباً</label>`);
    const form = document.getElementById("editor-form");
    drawPrices(p.categoryId, p.sizes || [], p.price, !!p.sizes?.length);
    drawAddons(data, p.categoryId, p.id, p.addonIds || []);
    form.elements.category.addEventListener("change", () => {
      const cat = form.elements.category.value;
      drawPrices(cat, [], "", false);
      drawAddons(data, cat, p.id, []);
    });
    form.addEventListener("submit", event => { event.preventDefault(); saveProduct(form, id); });
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function drawPrices(category, sizes, price, hasSizes) {
    const node = document.getElementById("price-editor");
    if (category === "beans") {
      const defaults = ["1/8 كيلو", "1/4 كيلو"];
      node.innerHTML = `<div class="field">أسعار الأوزان${defaults.map(name => sizeRow(sizes.find(s => s.name === name) || { name }, true)).join("")}</div>`;
    } else {
      const enabled = category !== "addons" && hasSizes;
      node.innerHTML = `${category !== "addons" ? `<label class="check-line"><input type="checkbox" id="has-sizes" ${enabled ? "checked" : ""}> للمنتج أحجام مختلفة</label>` : ""}<div id="price-fields"></div>`;
      drawPriceFields(enabled, sizes, price);
      node.querySelector("#has-sizes")?.addEventListener("change", event => drawPriceFields(event.target.checked, [], ""));
    }
  }
  function drawPriceFields(hasSizes, sizes, price) {
    const node = document.getElementById("price-fields");
    node.innerHTML = hasSizes ? `<div class="field">الأحجام والأسعار<div id="size-rows">${(sizes.length ? sizes : [{}]).map(s => sizeRow(s)).join("")}</div></div><button type="button" class="text-button" data-add-size>${I.icon("plus")} إضافة حجم</button>`
      : `<label class="field">السعر<input name="price" type="number" min="0" max="1000000" step="0.01" required value="${e(price ?? "")}"></label>`;
  }
  function drawAddons(data, category, id, selected) {
    const node = document.getElementById("addons-editor");
    const addons = data.products.filter(p => p.categoryId === "addons" && p.id !== id);
    node.innerHTML = category !== "addons" && addons.length ? `<fieldset class="option-group"><legend>الإضافات المتاحة لهذا المنتج</legend>${addons.map(a => `<label class="check-line"><input type="checkbox" name="addon" value="${e(a.id)}" ${selected.includes(a.id) ? "checked" : ""}> ${e(a.name)}</label>`).join("")}</fieldset>` : "";
  }
  function error(message) { const el = document.getElementById("editor-error"); el.textContent = message; el.hidden = false; }
  async function saveProduct(form, id) {
    const f = new FormData(form), data = S.catalog(), name = String(f.get("name") || "").trim(), categoryId = f.get("category");
    if (!name) { error("أدخل اسم المنتج."); return; }
    const sizes = [...form.querySelectorAll("[data-size-id]")].map(row => ({ id: row.dataset.sizeId, name: row.querySelector("[data-size-name]").value.trim(), price: Number(row.querySelector("[data-size-price]").value) }));
    if (sizes.some(s => !s.name || !Number.isFinite(S.cents(s.price)))) { error("راجع أسماء الأحجام وأسعارها."); return; }
    const price = sizes.length ? null : Number(f.get("price"));
    if (!sizes.length && !Number.isFinite(S.cents(price))) { error("أدخل سعراً صحيحاً."); return; }
    let image = String(f.get("image") || "").trim() || retainedImage;
    const file = f.get("imageFile");
    if (file?.size) {
      if (file.size > 1048576 || !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { error("اختر صورة مدعومة لا تتجاوز ١ ميجابايت."); return; }
      try { image = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); }
      catch { error("تعذر قراءة الصورة."); return; }
    }
    if (image && !S.imageUrl(image)) { error("استخدم رابط HTTP أو HTTPS أو مساراً يبدأ بـ assets/."); return; }
    const product = { id: id === "new" ? S.id() : id, categoryId, name, description: String(f.get("description") || "").trim(), price, sizes, addonIds: categoryId === "addons" ? [] : f.getAll("addon"), available: f.has("available"), featured: f.has("featured"), image };
    const index = data.products.findIndex(p => p.id === product.id);
    if (index < 0) data.products.push(product); else data.products[index] = product;
    if (categoryId !== "addons") data.products.forEach(p => { if (p.id !== product.id) p.addonIds = (p.addonIds || []).filter(a => a !== product.id); });
    if (save(data)) { editing = ""; render(); }
  }
  function categoryEditor(data, id) {
    const c = data.categories.find(x => x.id === id) || { icon: "beans" };
    document.getElementById("editor").innerHTML = editorFrame(id === "new" ? "إضافة قسم" : "تعديل القسم", `<label class="field">اسم القسم<input name="name" required maxlength="80" value="${e(c.name || "")}"></label><label class="field">أيقونة القسم<select name="icon">${iconNames.map((n, i) => `<option value="${n}" ${n === c.icon ? "selected" : ""}>${iconLabels[i]}</option>`).join("")}</select></label>`);
    const form = document.getElementById("editor-form");
    form.addEventListener("submit", event => {
      event.preventDefault(); const f = new FormData(form), name = String(f.get("name") || "").trim();
      if (!name) { error("أدخل اسم القسم."); return; }
      const next = { id: id === "new" ? S.id() : id, name, icon: f.get("icon") };
      const index = data.categories.findIndex(x => x.id === next.id);
      if (index < 0) data.categories.push(next); else data.categories[index] = next;
      if (save(data)) { editing = ""; render(); }
    });
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function renderSettings(data) {
    const s = data.settings;
    root.innerHTML = `<section class="panel"><h2>إعدادات الطلب</h2><form id="settings-form"><label class="field">رقم واتساب الدولي<input name="whatsapp" type="tel" dir="ltr" required value="${e(s.whatsapp)}"><small>مع رمز الدولة، مثل 201113016663.</small></label><label class="field">رمز العملة<input name="currency" required maxlength="12" value="${e(s.currency)}"></label><label class="field">تكلفة التوصيل التي يحددها الكافيه اختياري<input name="fee" type="number" min="0" max="1000000" step="0.01" value="${e(s.deliveryFee ?? "")}"><small>اتركها فارغة إذا كان الكافيه سيحددها عند مراجعة كل طلب.</small></label><p class="form-error" id="editor-error" role="alert" hidden></p><button class="button button-dark" type="submit">حفظ الإعدادات</button></form></section>`;
    const form = document.getElementById("settings-form");
    form.addEventListener("submit", event => {
      event.preventDefault(); const f = new FormData(form), number = S.waNumber(f.get("whatsapp")), fee = f.get("fee"), currency = String(f.get("currency") || "").trim();
      if (!/^[1-9][0-9]{7,14}$/.test(number) || !currency || (fee !== "" && !Number.isFinite(S.cents(fee)))) { error("راجع رقم واتساب والعملة وتكلفة التوصيل."); return; }
      data.settings = { ...s, whatsapp: number, currency, deliveryFee: fee === "" ? null : Number(fee) };
      if (save(data)) renderSettings(data);
    });
  }
  document.addEventListener("click", event => {
    const b = event.target.closest("button"); if (!b) return;
    if (b.dataset.tab) { setTab(b.dataset.tab); return; }
    if (b.hasAttribute("data-new")) { editing = "new"; render(); return; }
    if (b.dataset.edit) { editing = b.dataset.edit; render(); return; }
    if (b.hasAttribute("data-cancel")) { editing = ""; render(); return; }
    if (b.hasAttribute("data-add-size")) { document.getElementById("size-rows").insertAdjacentHTML("beforeend", sizeRow()); return; }
    if (b.hasAttribute("data-remove-size")) {
      const rows = document.querySelectorAll("[data-size-id]");
      if (rows.length > 1) b.closest("[data-size-id]").remove(); else U.notify("يلزم حجم واحد على الأقل.");
      return;
    }
    if (b.hasAttribute("data-clear-image")) { retainedImage = ""; document.querySelector("[name=image]").value = ""; document.getElementById("image-status").textContent = "تمت إزالة الصورة من النموذج."; return; }
    if (b.dataset.delete) {
      const data = S.catalog(), id = b.dataset.delete;
      if (tab === "categories" && data.products.some(p => p.categoryId === id)) { U.notify("انقل منتجات القسم أو احذفها أولاً."); return; }
      if (!confirm("هل تريد حذف هذا العنصر؟")) return;
      if (tab === "products") { data.products = data.products.filter(p => p.id !== id); data.products.forEach(p => { p.addonIds = (p.addonIds || []).filter(a => a !== id); }); }
      else data.categories = data.categories.filter(c => c.id !== id);
      if (save(data)) { editing = ""; render(); }
    }
  });
  document.getElementById("export-data").addEventListener("click", () => {
    const content = `/* بيانات المنيو الأساسية. */\nwindow.ALLAM_CATALOG = ${JSON.stringify(S.catalog(), null, 2)};\n`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/javascript;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "products.js"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    U.notify("تم تجهيز ملف المنتجات للتنزيل");
  });
  document.getElementById("reset-data").addEventListener("click", () => {
    if (confirm("استعادة بيانات ملف products.js وحذف تعديلات هذا المتصفح؟") && S.resetCatalog()) { editing = ""; render(); U.notify("تمت استعادة بيانات الملف"); }
  });
  setTab("products");
})();
