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
    { id: "espresso", name: "الإسبرسو", icon: "espresso" },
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

/* مشروبات وإضافات صورة المنيو. رموز الأحجام مطابقة للصورة. */
(() => {
  const sd = (s, d) => s == null ? { D: d } : { S: s, D: d };
  const ml = (md, l) => md == null ? { L: l } : { MD: md, L: l };
  const md = n => ({ MD: n });
  const l = n => ({ L: n });
  const rows = [];
  const add = (categoryId, entries) => entries.map(([name, prices], i) => ({
    id: `${categoryId}-${i + 1}`, categoryId, name, description: "",
    price: typeof prices === "number" ? prices : null,
    sizes: typeof prices === "number" ? [] : Object.entries(prices).map(([size, price]) => ({ id: size, name: size, price })),
    addonIds: [], available: true, featured: false,
    image: ""
  }));
  rows.push(...add("hot", [
    ["تركي سادة", sd(35, 45)], ["تركي محوج", sd(35, 45)],
    ["تركي سينجل أوريجن", sd(40, 50)],
    ["كورتو بلاك", sd(null, 70)], ["كورتو كلاسيك", sd(null, 60)],
    ["كورتو كراميل", sd(null, 75)], ["كورتو موكا", sd(null, 75)],
    ["كورتو علام", sd(null, 75)],
    ["فرنساوي كلاسيك", sd(null, 55)], ["فرنساوي فليفر", sd(null, 60)],
    ["شاي", sd(null, 25)], ["شاي حليب", sd(null, 45)],
    ["شاي فليفر", sd(null, 35)], ["شاي كرك", sd(null, 45)],
    ["أعشاب", sd(null, 30)], ["نسكافيه", sd(null, 50)], ["كاكاو", sd(null, 55)],
    ["كابتشينو", md(75)], ["لاتيه", md(70)], ["فلات وايت", md(85)],
    ["لوتس لاتيه", md(85)], ["اسبانش لاتيه", md(80)], ["سولتيد كراميل لاتيه", md(79)],
    ["كراميل ميكاتو", md(85)], ["موكا", md(85)], ["وايت موكا", md(85)],
    ["أمريكانو بلاك", md(65)], ["أمريكانو وايت", md(69)], ["هوت لوتس", md(75)],
    ["هوت شوكليت", md(65)], ["هوت شوكليت لوتس", md(95)],
    ["وايت شوكليت", md(65)], ["هوت سيدار", md(55)]
  ]));
  rows.push(...add("espresso", [
    ["اسبريسو", sd(45, 55)], ["رستريتو", sd(45, 55)], ["ميكاتو", sd(55, 65)],
    ["اسبريسو كون بانا", sd(40, 45)], ["اسبريسو علام", sd(55, 65)]
  ]));
  rows.push(...add("iced", [
    ["ايس اسبريسو", ml(59, 69)], ["ايس ميكاتو", ml(65, 79)],
    ["ايس كابتشينو", ml(75, 90)], ["ايس لاتيه", ml(70, 85)], ["ايس فلات وايت", ml(85, 105)],
    ["ايس اسبانش لاتيه", ml(80, 99)], ["ايس سولتيد كراميل لاتيه", ml(79, 99)],
    ["ايس كراميل ميكاتو", ml(85, 105)], ["ايس موكا", ml(85, 105)], ["ايس وايت موكا", ml(85, 105)],
    ["ايس كوفي بندق", ml(85, 105)], ["ايس كوفي علام", ml(95, 115)],
    ["ايس امريكانو", ml(75, 85)], ["ايس شوكليت", ml(65, 85)],
    ["ايس وايت شوكليت", ml(65, 85)], ["ايس هامر هيد", ml(null, 125)]
  ]));
  rows.push(...add("frappe", [
    ["فرابيه شوكليت", ml(75, 95)], ["فرابيه وايت شوكليت", ml(75, 95)],
    ["فرابيه فراولة", ml(75, 95)], ["فرابيه توت أزرق", ml(75, 95)], ["فرابيه خوخ", ml(75, 95)],
    ["فرابيه مانجو", ml(75, 95)], ["فرابيه باشون فروت", ml(85, 105)], ["فرابيه لوتس", ml(85, 105)],
    ["فرابيه اوريو", ml(79, 99)], ["فرابيه بندق", ml(55, 65)], ["فرابيه كراميل", ml(75, 95)],
    ["فرابيه كوفي كراميل", ml(85, 115)], ["فرابيه قهوه", ml(75, 95)],
    ["فرابيه موكا", ml(85, 115)], ["فرابيه وايت موكا", ml(85, 115)],
    ["فرابيه سولتيد كراميل", ml(85, 105)], ["فرابيه فانيليا", ml(75, 95)],
    ["فرابيه كوفي بندق", ml(85, 115)], ["فرابيه كندر", ml(105, 125)]
  ]));
  rows.push(...add("smoothie", [
    ["سموزي خوخ", ml(69, 89)], ["سموزي مانجو", ml(69, 89)],
    ["سموزي توت أزرق", ml(69, 89)], ["سموزي لمون نعناع", ml(69, 89)]
  ]));
  rows.push(...add("mojito", [
    ["موخيتو لمون نعناع", l(75)], ["موخيتو بلو ليمون", l(75)], ["موخيتو رمان", l(75)],
    ["موخيتو توت أزرق", l(75)], ["موخيتو توت أحمر", l(75)],
    ["موخيتو بطيخ", l(75)], ["موخيتو باشون فروت", l(75)],
    ["موخيتو فراولة", l(75)], ["موخيتو ريد بول", l(105)],
    ["موخيتو شيري كولا", l(75)], ["موخيتو بلو شيري", l(75)]
  ]));
  const extras = add("addons", [
    ["فليفر", 15], ["صوص", 15], ["لبن", 20], ["اسبريسو", 20],
    ["لوتس", 25], ["حليب مكثف", 15], ["مياه صغيرة", 10],
    ["مياه غازية", 35], ["ريد بول", 85]
  ]);
  const drinkExtras = extras.slice(0, 6).map(p => p.id);
  rows.filter(p => ["hot", "iced"].includes(p.categoryId)).forEach(p => { p.addonIds = [...drinkExtras]; });
  window.ALLAM_CATALOG.products.unshift(...rows, ...extras);
})();

/* الصور المتاحة المطابقة لكل صنف. بقية الأصناف تعرض رسماً توضيحياً خاصاً بها. */
(() => {
  const photos = {
    "hot-1": "turkish", "hot-2": "turkish-pour",
    "hot-11": "tea", "hot-12": "milk-tea", "hot-13": "flavored-tea",
    "hot-14": "karak", "hot-15": "herbal-tea",
    "hot-17": "chocolate-hot", "hot-18": "cappuccino",
    "hot-19": "latte", "hot-20": "flat-white", "hot-25": "mocha", "hot-27": "americano",
    "hot-30": "chocolate", "espresso-1": "espresso",
    "espresso-2": "ristretto", "espresso-4": "con-panna",
    "iced-1": "iced-black", "iced-2": "iced", "iced-4": "iced-latte",
    "iced-13": "iced-americano", "iced-14": "iced-chocolate",
    "frappe-1": "frappe-chocolate", "frappe-9": "oreo-frappe",
    "frappe-11": "caramel-frappe", "frappe-13": "coffee-frappe",
    "smoothie-1": "peach-smoothie", "smoothie-2": "smoothie-mango",
    "smoothie-3": "blueberry-smoothie", "mojito-1": "mojito",
    "mojito-3": "pomegranate-lemonade", "mojito-4": "blue-mint", "mojito-6": "watermelon-mint",
    "mojito-7": "passion-mint", "mojito-8": "mojito-berry", "mojito-10": "cherry-cola", "addons-2": "sauce",
    "addons-3": "milk", "addons-9": "energy", "bean-1": "beans"
  };
  function description(p) {
    const n = p.name;
    if (p.categoryId === "beans") return "حبوب قهوة من قائمة علام، متاحة بوزني ١/٨ و١/٤ كيلو.";
    if (p.categoryId === "addons") return "إضافة من قائمة علام يمكن طلبها بالسعر الموضح.";
    if (p.categoryId === "espresso") return "قهوة مركزة من ركن الإسبريسو.";
    if (p.categoryId === "smoothie") return "سموزي بارد بنكهة " + n.replace(/^سموزي /, "") + ".";
    if (p.categoryId === "mojito") return "موخيتو منعش بنكهة " + n.replace(/^موخيتو /, "") + ".";
    if (p.categoryId === "frappe") return "فرابيه بارد بنكهة " + n.replace(/^فرابيه /, "") + ".";
    if (p.categoryId === "iced") return "مشروب بارد من قائمة الآيس، " + n.replace(/^ايس /, "") + ".";
    if (n.startsWith("تركي")) return "قهوة تركية بمذاق مركز، على طريقة علام.";
    if (n.startsWith("شاي") || n === "أعشاب") return "مشروب ساخن من ركن الشاي والأعشاب.";
    if (n.includes("شوكليت") || n === "كاكاو") return "مشروب ساخن بطابع الشوكولاتة الغني.";
    if (n.startsWith("كورتو")) return "قهوة مركزة قصيرة من قائمة علام.";
    return "مشروب ساخن من قائمة علام، بمذاق القهوة المميز.";
  }
  window.ALLAM_CATALOG.products.forEach(p => {
    p.image = photos[p.id] ? `assets/menu/${photos[p.id]}.jpg` : "";
    p.description = description(p);
  });
})();
