(() => {
  const S = window.AllamStore, I = window.AllamIcons, U = window.AllamUI, e = S.escape;
  const root = document.getElementById("checkout-content");
  let orderNumber = `AL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  function showForm() {
    const data = S.catalog(), lines = S.cart(data);
    if (!lines.length) {
      root.innerHTML = `<div class="panel"><div class="empty-state"><span class="category-icon">${I.icon("bag")}</span><p>سلتك فارغة. اختر منتجات من المنيو أولاً.</p></div><a class="button button-dark order-now" href="index.html#menu">تصفح المنيو</a></div>`;
      return;
    }
    root.innerHTML = `<div class="checkout-layout"><section class="panel"><h2>بيانات العميل</h2>
      <form id="checkout-form">
        <fieldset class="option-group"><legend>نوع الطلب</legend><label class="check-line"><input type="radio" name="method" value="delivery" checked> توصيل</label><label class="check-line"><input type="radio" name="method" value="pickup"> استلام من الفرع</label><label class="check-line"><input type="radio" name="method" value="dine-in"> داخل الكافيه</label></fieldset>
        <div id="delivery-fields"><label class="field">عنوان التوصيل<textarea name="address" autocomplete="street-address" maxlength="300" required></textarea></label>
        <label class="field">رقم الهاتف<input name="phone" type="tel" autocomplete="tel" required maxlength="25" dir="ltr" placeholder="01xxxxxxxxx"></label>
        <p class="form-hint">يحدد الكافيه رسوم التوصيل.</p></div>
        <div id="table-fields" hidden><label class="field">رقم الترابيزة<input name="table" inputmode="numeric" maxlength="20" disabled></label></div>
        <button class="button button-dark full-width" type="submit">فتح واتساب لإرسال الطلب ${I.icon("whatsapp")}</button>
        <p class="form-hint">يتم إرسال الطلب بعد أن ترسل الرسالة من واتساب.</p>
        <div class="checkout-result" id="checkout-result" role="status" hidden></div>
      </form></section><aside class="panel"><h2>ملخص الطلب</h2><div id="order-summary"></div><button type="button" class="button button-light full-width" data-open-cart>تعديل السلة</button></aside></div>`;
    const form = document.getElementById("checkout-form");
    form.addEventListener("input", updateSummary);
    form.addEventListener("change", () => {
      const delivery = form.elements.method.value === "delivery";
      const dineIn = form.elements.method.value === "dine-in";
      document.getElementById("delivery-fields").hidden = !delivery;
      for (const field of [form.elements.address, form.elements.phone]) {
        field.required = delivery;
        field.disabled = !delivery;
      }
      document.getElementById("table-fields").hidden = !dineIn;
      form.elements.table.required = dineIn;
      form.elements.table.disabled = !dineIn;
      updateSummary();
    });
    form.addEventListener("submit", submit);
    updateSummary();
  }
  function updateSummary() {
    const form = document.getElementById("checkout-form"), summary = document.getElementById("order-summary");
    if (!form || !summary) return;
    const data = S.catalog(), lines = S.cart(data), delivery = form.elements.method.value === "delivery";
    const configuredFee = S.cents(data.settings.deliveryFee);
    const fee = delivery ? (Number.isFinite(configuredFee) ? configuredFee : null) : 0;
    const subtotal = S.total(lines);
    summary.innerHTML = lines.map(l => `<article class="cart-line">${U.lineDetails(l, data.settings)}<div class="total-row"><span>الكمية ${l.quantity}</span><strong class="price">${e(S.money(l.total, data.settings))}</strong></div></article>`).join("") +
      `<div class="cart-summary"><div class="total-row"><span>إجمالي المنتجات</span><strong>${e(S.money(subtotal, data.settings))}</strong></div>${delivery ? `<div class="total-row"><span>تكلفة التوصيل</span><strong>${Number.isFinite(fee) ? e(S.money(fee, data.settings)) : "يحددها الكافيه"}</strong></div>` : ""}<div class="total-row"><strong>الإجمالي النهائي</strong><strong class="price">${Number.isFinite(fee) ? e(S.money(subtotal + fee, data.settings)) : "بعد تحديد التوصيل"}</strong></div></div>`;
  }
  function normalizeDigits(s) { return s.replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) - (c <= "٩" ? 0x660 : 0x6f0))); }
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget, data = S.catalog(), lines = S.cart(data), f = new FormData(form);
    const method = f.get("method");
    const phone = normalizeDigits(String(f.get("phone") || "")).trim();
    if (method === "delivery") {
      const digits = phone.replace(/[^0-9]/g, "");
      if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 8 || digits.length > 15) {
        form.elements.phone.setCustomValidity("أدخل رقم هاتف صحيحاً من 8 إلى 15 رقماً."); form.elements.phone.reportValidity(); return;
      }
      form.elements.phone.setCustomValidity("");
    }
    const configuredFee = S.cents(data.settings.deliveryFee);
    const fee = method === "delivery" ? (Number.isFinite(configuredFee) ? configuredFee : null) : 0;
    if (method === "delivery" && fee === null) {
      U.notify("لم يحدد الكافيه رسوم التوصيل بعد. يرجى التواصل مع الكافيه.");
      return;
    }
    const address = String(f.get("address") || "").trim(), table = normalizeDigits(String(f.get("table") || "")).trim();
    if ((method === "delivery" && !address) || (method === "dine-in" && !/^\d+$/.test(table)) || !lines.length) {
      U.notify("راجع بيانات الطلب قبل المتابعة."); return;
    }
    const order = { number: orderNumber, phone, method, fee, address, table };
    const url = S.whatsappLink(data.settings.whatsapp, S.orderMessage(order, lines, data.settings));
    const result = document.getElementById("checkout-result");
    result.innerHTML = `<p>رسالة الطلب جاهزة. أرسلها من واتساب لإيصال طلبك إلى الكافيه.</p><a class="button button-light" href="${e(url)}" target="_blank" rel="noopener">فتح الرسالة في واتساب ${I.icon("whatsapp")}</a>`;
    result.hidden = false;
    window.open(url, "_blank", "noopener,noreferrer");
  }
  root.addEventListener("input", event => { if (event.target.name === "phone") event.target.setCustomValidity(""); });
  window.addEventListener("allam-cart-changed", () => { if (!S.cart().length) showForm(); else updateSummary(); });
  window.addEventListener("storage", () => { if (!S.cart().length) showForm(); else updateSummary(); });
  showForm();
})();
