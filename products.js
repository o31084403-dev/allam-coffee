/* بيانات المنيو الأساسية. يمكن تعديلها هنا أو تنزيل نسخة محدثة من لوحة الإدارة. */
window.ALLAM_CATALOG = {
  settings: {
    whatsapp: "201113016663",
    currency: "ج.م",
    deliveryFee: null
  },
  categories: [
    { id: "hot", name: "المشروبات الساخنة", icon: "hot" },
    { id: "iced", name: "الآيس كوفي", icon: "iced" },
    { id: "frappe", name: "الفرابيه", icon: "frappe" },
    { id: "espresso", name: "الإسبرسو والبن", icon: "espresso" },
    { id: "smoothie", name: "السموزي", icon: "smoothie" },
    { id: "mojito", name: "الموهيتو", icon: "mojito" },
    { id: "addons", name: "الإضافات", icon: "addons" },
    { id: "beans", name: "حبوب البن", icon: "beans" }
  ],
  products: [
    ...[
      ["توليفة علام سادة (فاتح - وسط)", 90, 180],
      ["توليفة علام سادة (غامق)", 95, 190],
      ["توليفة علام محوج (فاتح - سادة)", 100, 200],
      ["توليفة علام محوج (غامق)", 105, 210],
      ["برازيلي سادة", 95, 190], ["برازيلي محوج", 105, 210],
      ["حبشي سادة", 95, 190], ["حبشي محوج", 105, 210],
      ["كولومبي سادة", 135, 270], ["كولومبي محوج", 145, 290],
      ["جواتيمالي سادة", 140, 280], ["جواتيمالي محوج", 150, 300],
      ["هندي ميسور سادة", 140, 280], ["هندي ميسور محوج", 150, 300],
      ["كوستاريكي سادة", 140, 280], ["كوستاريكي محوج", 150, 300],
      ["اسبريسو علام", 105, 210], ["فرنساوي كلاسيك", 125, 250],
      ["فرنساوي نكهات", 125, 250], ["نسكافيه كلاسيك", 140, 280],
      ["نسكافيه جولد", 180, 360]
    ].map(([name, eighth, quarter], index) => ({
      id: `bean-${index + 1}`, categoryId: "beans", name,
      description: "", price: null, available: true, featured: false,
      sizes: [{ id: "eighth", name: "1/8 كيلو", price: eighth }, { id: "quarter", name: "1/4 كيلو", price: quarter }],
      addonIds: [], image: ""
    }))
  ]
};
