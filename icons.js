/* رسومات خطية موحدة للواجهة. */
window.AllamIcons = (() => {
  const paths = {
    hot: '<path d="M4 12h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 13h2a2.5 2.5 0 0 1 0 5h-2M7 9c-2-2 2-3 0-6M11 9c-2-2 2-3 0-6M15 9c-2-2 2-3 0-6M2 22h19"/>',
    iced: '<path d="M6 7h12l-2 15H8zM5 7h14M12 7l3-5h4M8 12l3 2 3-2 3 2M9 18l3-2 3 2"/>',
    frappe: '<path d="M7 8h10l-1 14H8zM6 8h12M7 8a5 5 0 0 1 10 0M12 5l2-4h3M9 12l6 4M9 16l6-4"/>',
    espresso: '<path d="M5 11h11v4a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4zM16 12h2a2 2 0 0 1 0 4h-2M3 22h16M9 8c-2-2 2-3 0-6M13 8c-2-2 2-3 0-6"/>',
    smoothie: '<path d="M6 7h12l-2 15H8zM5 7h14M11 7l3-5h4M8 13c3-4 5 4 9 0"/>',
    mojito: '<path d="M6 8h12l-2 14H8zM11 8l4-6h4M9 12l2 2-2 2M14 15l2 2-2 2M5 7a4 4 0 0 1 5-5M5 3l3 3"/>',
    addons: '<path d="M12 2c1.6 5.3 3.6 7.4 9 9-5.4 1.6-7.4 3.7-9 9-1.6-5.3-3.6-7.4-9-9 5.4-1.6 7.4-3.7 9-9zM19 17v5M16.5 19.5h5"/>',
    beans: '<path d="M19.7 4.3c3.1 3.1 2.2 9-1.9 13.1S7.8 22.4 4.7 19.3 2.5 10.3 6.6 6.2 16.6 1.2 19.7 4.3zM19 4c-1.5 4.5-5.2 4.8-7.1 8.2-1.7 3.1-4.6 4-7.5 7"/>',
    bag: '<path d="M4 8h16l-1 13H5zM8 9V6a4 4 0 0 1 8 0v3"/>',
    whatsapp: '<path d="M20.6 11.6a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.3-4.6A8.7 8.7 0 1 1 20.6 11.6z"/><path d="M8.2 7.4c-.7.5-1 1.3-.7 2.2.8 2.8 3.1 5.1 5.9 6 .9.3 1.8-.1 2.3-.8l.5-1-2.5-1.2-.8.9c-1.4-.6-2.4-1.6-3-3l.9-.8-1.2-2.5z"/>',
    arrow: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    chevron: '<path d="m15 6-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 10v8M14 10v8"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    edit: '<path d="m4 20 4-1 12-12-3-3L5 16zM15 6l3 3"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  function icon(name, cls = "") {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.beans}</svg>`;
  }
  function mark() {
    return `<img class="brand-mark" src="assets/allam-logo.png" alt="" aria-hidden="true">`;
  }
  function brand() {
    return `${mark()}<span class="brand-text" dir="ltr"><strong>ALLAM</strong><small>COFFEE</small></span>`;
  }
  return { icon, mark, brand };
})();

/* رسومات بديلة للأصناف التي لا تتوفر لها صورة مطابقة. */
window.AllamArt = (() => {
  let sequence = 0;
  const palettes = {
    hot: ["#c78e54", "#704229"], espresso: ["#bc8151", "#51301e"],
    iced: ["#c99a6e", "#795039"], frappe: ["#d7a871", "#85563c"],
    smoothie: ["#d6a367", "#b87540"], mojito: ["#b3a66e", "#73774c"],
    beans: ["#c39b69", "#79543a"], addons: ["#d2a473", "#96613a"]
  };
  function hash(text) {
    return [...String(text)].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7);
  }
  function garnish(name) {
    if (/لوتس|بسكويت|اوريو|كندر/.test(name)) return `<g transform="rotate(-16 232 155)"><rect x="219" y="142" width="30" height="18" rx="4" fill="#a46b38" stroke="#76502d"/><rect x="223" y="146" width="22" height="10" rx="2" fill="none" stroke="#d9a86a" stroke-width="1.5"/></g>`;
    if (/شوكليت|كاكاو|موكا/.test(name)) return `<g transform="rotate(15 229 155)" fill="#67402b" stroke="#96674a"><rect x="218" y="141" width="24" height="24" rx="3"/><path d="M230 142v22m-11-11h22" fill="none" stroke-width="2"/></g>`;
    if (/بندق/.test(name)) return `<g fill="#98623c" stroke="#74492d"><ellipse cx="225" cy="155" rx="9" ry="7"/><ellipse cx="239" cy="161" rx="8" ry="6"/></g>`;
    if (/قهوه|كوفي|تركي|اسبريسو|كورتو|بلاك|سادة|علام/.test(name)) return `<g fill="#805037" stroke="#5e3828" stroke-width="1"><ellipse cx="229" cy="156" rx="9" ry="5" transform="rotate(-28 229 156)"/><ellipse cx="241" cy="165" rx="8" ry="4.5" transform="rotate(24 241 165)"/><path d="M222 159q5-3 13-7m0 11q5 4 12 4" fill="none" stroke="#c99b6a"/></g>`;
    if (/نعناع|لمون|موخيتو/.test(name)) return `<g><circle cx="232" cy="155" r="12" fill="#d8c97f" stroke="#899053" stroke-width="2"/><path d="M232 144v22m-11-11h22m-19-8 16 16m0-16-16 16" stroke="#f3e5ae" stroke-width="1.5"/><ellipse cx="244" cy="145" rx="10" ry="4" fill="#788255" transform="rotate(-28 244 145)"/></g>`;
    if (/توت|فراولة|شيري|رمان/.test(name)) return `<g fill="#a66056" stroke="#82483f"><circle cx="227" cy="155" r="7"/><circle cx="239" cy="160" r="6"/><circle cx="240" cy="148" r="5"/></g>`;
    if (/مانجو|خوخ|باشون|بطيخ/.test(name)) return `<g fill="#d6a457" stroke="#ab773c"><path d="m220 152 12-7 10 8-12 7z"/><path d="m232 163 12-7 9 7-12 6z"/></g>`;
    return "";
  }
  function render(p) {
    const seed = hash(p.id), id = "art-" + (++sequence);
    const flavor = p.name || "";
    const pair = /توت|فراولة|شيري|رمان/.test(flavor) ? ["#c88d83", "#975247"]
      : /مانجو|خوخ|باشون/.test(flavor) ? ["#e0b66f", "#b77b36"]
      : /شوكليت|موكا|اوريو|كندر/.test(flavor) ? ["#b38869", "#68432e"]
      : /بلاك|امريكانو|كورتو|تركي|اسبريسو/.test(flavor) && !/كراميل|موكا/.test(flavor) ? ["#a87955", "#593522"]
      : /كراميل|اسبانش|لوتس|بندق/.test(flavor) ? ["#d3a36a", "#9b6339"]
      : /وايت|فانيليا|لاتيه|كابتشينو|فلات/.test(flavor) ? ["#e3c79d", "#a87950"]
      : palettes[p.categoryId] || palettes.hot;
    const cold = ["iced", "frappe", "smoothie", "mojito"].includes(p.categoryId);
    let subject;
    if (p.categoryId === "beans") {
      subject = `<path d="M132 42h94l-8 24 14 105q-44 13-107 0l14-105z" fill="url(#${id}-cup)" stroke="#78543b" stroke-width="2"/>
        <path d="M132 42l11 8h71l12-8M139 66h79" fill="none" stroke="#8e6849" stroke-width="2"/>
        <path d="M146 86h61l-3 57h-56z" fill="#ead3ae" opacity=".8"/>
        <path d="M185 100c10 7 7 21-2 29s-22 6-25-3 4-20 13-25 11-1 14-1z" fill="#8a5b39"/>
        <path d="M185 100c-1 13-17 15-24 28" fill="none" stroke="#e4c79e" stroke-width="2"/> `;
    } else if (p.categoryId === "addons") {
      subject = `<g transform="rotate(-24 180 110)"><path d="M170 102l-6 70q6 8 13 0l9-69" fill="#b38b64" stroke="#805d40" stroke-width="2"/>
        <ellipse cx="178" cy="81" rx="24" ry="32" fill="url(#${id}-cup)" stroke="#805d40" stroke-width="2"/>
        <ellipse cx="178" cy="78" rx="17" ry="22" fill="${pair[1]}" opacity=".8"/></g>`;
    } else if (cold) {
      const top = p.categoryId === "frappe"
        ? `<path d="M139 69q3-12 16-13 1-13 15-13 8-13 16-2 13 0 15 11 15 2 19 17z" fill="#f6e4c7" stroke="#d0af89" stroke-width="1.5"/>`
        : p.categoryId === "mojito"
        ? `<g fill="#74834e" stroke="#5c6b3e"><ellipse cx="156" cy="62" rx="14" ry="6" transform="rotate(28 156 62)"/><ellipse cx="177" cy="55" rx="15" ry="6" transform="rotate(-28 177 55)"/></g><circle cx="204" cy="63" r="14" fill="#d9cf86" stroke="#9c985c" stroke-width="2"/>`
        : `<g fill="#f6e7d2" opacity=".55" stroke="#fbf1df"><rect x="148" y="69" width="22" height="18" rx="4" transform="rotate(-15 159 78)"/><rect x="177" y="70" width="22" height="18" rx="4" transform="rotate(14 188 79)"/></g>`;
      subject = `<path d="M139 66h82l-9 103q-32 9-64 0z" fill="url(#${id}-cup)" stroke="#8c6e52" stroke-width="2"/>
        <path d="M146 101q33 9 70 0l-2 19q-36 8-66-1z" fill="#f2d8ae" opacity=".35"/>
        <path d="M152 77l7 82" stroke="#f8e9d4" stroke-width="3" opacity=".55"/> ${top}
        <path d="M194 61l12-32" stroke="#a17c55" stroke-width="5" stroke-linecap="round"/> `;
    } else {
      const small = p.categoryId === "espresso" || /تركي|كورتو/.test(flavor);
      subject = `<ellipse cx="178" cy="166" rx="${small ? 65 : 75}" ry="15" fill="#cbb08c" stroke="#a98662" stroke-width="2"/>
        <path d="M218 89q31-4 30 17t-31 25" fill="none" stroke="#9b7352" stroke-width="10"/>
        <path d="M${small ? 139 : 126} 89h${small ? 79 : 94}l-8 48q-29 24-63 0z" fill="url(#${id}-cup)" stroke="#967052" stroke-width="2"/>
        <ellipse cx="${small ? 178 : 173}" cy="89" rx="${small ? 40 : 48}" ry="11" fill="${pair[1]}" stroke="#ae8961" stroke-width="2"/>
        ${small ? "" : '<path d="M151 89q19-9 40 0-18 9-40 0z" fill="#ead2aa" opacity=".8"/>'}
        <g fill="none" stroke="#a98158" stroke-width="2" opacity=".65" stroke-linecap="round"><path d="M160 72q-8-9 0-19t0-19"/><path d="M180 70q-8-9 0-19t0-19"/></g>`;
    }
    const offset = seed % 24;
    return `<svg class="product-art" viewBox="0 0 360 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="${id}-bg" x2="1" y2="1"><stop stop-color="#f2e4cd"/><stop offset="1" stop-color="${pair[0]}"/></linearGradient>
      <linearGradient id="${id}-cup" x2=".85" y2="1"><stop stop-color="#f5e4c6"/><stop offset=".4" stop-color="${pair[0]}"/><stop offset="1" stop-color="${pair[1]}"/></linearGradient></defs>
      <rect width="360" height="210" fill="url(#${id}-bg)"/>
      <g fill="none" stroke="${pair[1]}" opacity=".16" stroke-width="1.3">
      <circle cx="${300 + offset}" cy="24" r="73"/><circle cx="${300 + offset}" cy="24" r="59"/>
      <path d="M0 160q62-37 117 3M0 173q62-37 117 3M0 186q62-37 117 3"/></g>
      <ellipse cx="181" cy="174" rx="88" ry="10" fill="#6d472e" opacity=".16"/> ${subject}
      <g transform="translate(${offset % 5 - 2} 0)">${garnish(flavor)}</g>
      </svg>`;
  }
  return { render };
})();
