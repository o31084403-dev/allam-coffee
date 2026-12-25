window.AllamUI = (() => {
  const S = window.AllamStore, I = window.AllamIcons, e = S.escape;
  const page = document.body.dataset.page;
  const home = page === "home";
  const index = home ? "" : "index.html";
  const header = document.getElementById("site-header");
  const brand = `<a class="brand" href="index.html" aria-label="ALLAM COFFEE الرئيسية">${I.brand()}</a>`;
  const nav = `<nav class="site-nav" aria-label="التنقل الرئيسي">
    <a class="${home ? "active" : ""}" href="${index || "#home"}">الرئيسية</a>
    <a href="${index}#menu">المنيو</a>
    <a href="${index || "index.html"}?category=beans#menu" data-go-category="beans">حبوب البن</a>
    <a href="${index}#how-order">كيف تطلب</a>
  </nav>`;
  header.innerHTML = brand + nav + (page === "admin"
    ? `<a class="cart-trigger" href="index.html">${I.icon("grid")} الموقع</a>`
    : `<button class="cart-trigger" type="button" data-open-cart>${I.icon("bag")} <span>السلة</span><span class="cart-count" data-cart-count>٠</span></button>`);
  document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = I.icon(el.dataset.icon); });
  document.getElementById("site-footer").innerHTML = `<div class="footer-inner page-width">${brand}<div class="footer-links"><a href="index.html#menu">المنيو</a><a href="admin.html">لوحة الإدارة</a></div></div>`;
  const wa = document.getElementById("hero-whatsapp");
  if (wa) wa.href = `https://wa.me/${S.waNumber(S.catalog().settings.whatsapp)}`;
  let timer;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.hidden = true;
  document.body.append(toast);
  function notify(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 3200);
  }
  window.addEventListener("allam-storage-error", () => notify("تعذر الحفظ محلياً. تحقق من مساحة التخزين وإعدادات المتصفح."));
  function count() {
    const n = S.cart().reduce((sum, l) => sum + l.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach(el => { el.textContent = new Intl.NumberFormat("ar-EG").format(n); });
  }
  function quantity(quantity, key, context = "cart") {
    const attrs = action => context === "cart" ? `data-cart-action="${action}" data-key="${e(key)}"` : `data-quantity-action="${action}"`;
    return `<span class="quantity"><button type="button" class="icon-button" aria-label="تقليل الكمية" ${attrs("minus")}>${I.icon("minus")}</button><output>${new Intl.NumberFormat("ar-EG").format(quantity)}</output><button type="button" class="icon-button" aria-label="زيادة الكمية" ${attrs("plus")}>${I.icon("plus")}</button></span>`;
  }
  function lineDetails(l, settings) {
    const parts = [l.size?.name, l.addons.length ? `الإضافات: ${l.addons.map(a => a.name).join("، ")}` : ""].filter(Boolean);
    return `<h3>${e(l.product.name)}</h3>${parts.length ? `<p>${e(parts.join(" · "))}</p>` : ""}<p>سعر الوحدة ${e(S.money(l.unit, settings))}</p>`;
  }
  let drawer;
  if (page !== "admin") {
    drawer = document.createElement("dialog");
    drawer.className = "drawer";
    drawer.setAttribute("aria-labelledby", "cart-title");
    drawer.innerHTML = `<div class="dialog-heading"><h2 id="cart-title">سلة المشتريات</h2><button class="icon-button" type="button" data-close-dialog aria-label="إغلاق السلة">${I.icon("close")}</button></div><div class="drawer-body" id="cart-lines"></div><div class="cart-summary" id="cart-summary"></div>`;
    document.body.append(drawer);
  }
  function renderCart() {
    count();
    if (!drawer) return;
    const data = S.catalog(), lines = S.cart(data);
    drawer.querySelector("#cart-lines").innerHTML = lines.length ? lines.map(l => `<article class="cart-line">${lineDetails(l, data.settings)}<div class="cart-line-footer">${quantity(l.quantity, l.key)}<strong class="price">${e(S.money(l.total, data.settings))}</strong><button type="button" class="icon-button" data-cart-action="remove" data-key="${e(l.key)}" aria-label="حذف ${e(l.product.name)}">${I.icon("trash")}</button></div></article>`).join("") : `<div class="empty-state"><span class="category-icon">${I.icon("bag")}</span><p>سلتك فارغة حتى الآن.</p></div>`;
    drawer.querySelector("#cart-summary").innerHTML = `<div class="total-row"><strong>إجمالي المنتجات</strong><strong class="price">${e(S.money(S.total(lines), data.settings))}</strong></div>${lines.length ? `<a class="button button-dark full-width" href="checkout.html">إتمام الطلب ${I.icon("arrow")}</a>` : `<button class="button button-light full-width" type="button" data-close-dialog>متابعة التصفح</button>`}`;
  }
  document.addEventListener("click", event => {
    const open = event.target.closest("[data-open-cart]"), close = event.target.closest("[data-close-dialog]"), action = event.target.closest("[data-cart-action]");
    if (open && drawer) { renderCart(); if (!drawer.open) drawer.showModal(); }
    if (close) close.closest("dialog")?.close();
    if (action) {
      const type = action.dataset.cartAction;
      S.changeLine(action.dataset.key, type === "plus" ? 1 : -1, type === "remove");
      renderCart();
      if (page === "checkout") window.dispatchEvent(new Event("allam-cart-changed"));
    }
  });
  document.addEventListener("click", event => { if (event.target instanceof HTMLDialogElement && event.target.open && event.target !== drawer) event.target.close(); });
  window.addEventListener("storage", renderCart);
  renderCart();
  return { notify, renderCart, lineDetails, quantity };
})();
