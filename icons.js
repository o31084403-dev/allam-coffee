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
