export const langs = ["en", "ar"] as const;
export type Lang = (typeof langs)[number];

/** A heading in two weights: light, then bold. */
type Two = readonly [string, string];

const en = {
  title: "Steep Mall · The highest point in El Sheikh Zayed",
  description:
    "Steep Mall by CIVILIA Developments: shops, dining, clinics and offices on the highest point in El Sheikh Zayed. Call 17703.",
  skip: "Skip to content",
  loading: "Loading Steep Mall",
  climbing: "Climbing to the highest point",
  toTop: "Steep Mall, back to the top",
  otherLang: "عربي",
  call: "Call 17703",
  h1: "Steep Mall, El Sheikh Zayed",
  hero: ["Discover", "The highest point", "In El\u00a0Sheikh\u00a0Zayed"],
  location: {
    title: ["Easy to reach, ", "above it all"] as Two,
    text: "Steep stands on Al Mostakbal Road, beside the Sheikh Zayed Islamic Center. Come by the 26th of July Corridor, then Waslet Dahshur Road.",
    facts: [["Address", "Al Mostakbal Road"], ["City", "El Sheikh Zayed"]] as Two[],
    map: "Open in Google Maps",
    places: ["Steep Mall", "Al Shabab Road", "Waslet Dahshur Road", "26th of July Corridor"],
  },
  ridge: {
    title: ["A place ", "one level up"] as Two,
    location: ["Location", "Al Mostakbal Road"] as Two,
    designedBy: "Designed by",
    developer: ["Developer", "CIVILIA Developments"] as Two,
  },
  close: "Close",
  /* t: name, s: short name for small screens, d: what it is */
  points: [
    { s: "Shops", t: "Shops at street level", d: "Glass shopfronts open straight to the street and the plaza." },
    { s: "Copper frame", t: "The copper frame", d: "Tall copper fins carry the Steep name over the entrance. A landmark by day, lit by night." },
    { s: "The plaza", t: "Up from the plaza", d: "Wide steps bring visitors straight from the street into the mall, past planted beds and shopfronts." },
    { s: "Offices", t: "The business floors", d: "Offices on the third and fourth floors, under planted roofs." },
    { s: "Clinics", t: "The clinics", d: "Clinics on the second floor, above the shops and cafés." },
    { s: "F&B", t: "F&B", d: "Restaurants and cafés open onto the terrace, facing the sunset over the city." },
    { s: "City view", t: "Over the city", d: "Open terraces face the horizon, with El Sheikh Zayed spread out below." },
  ],
  partners: {
    label: "Partners",
    project: ["Project ", "partners"] as Two,
    fnb: ["F&B ", "partners"] as Two,
  },
  levels: {
    title: ["Find your ", "level"] as Two,
    list: [
      { k: "shops", l: "Lower ground, ground and first", t: "Commercial", d: "F&B, retail and public services" },
      { k: "clinics", l: "Second", t: "Medical", d: "" },
      { k: "offices", l: "Third and fourth", t: "Administrative", d: "" },
    ],
  },
  brochure: {
    title: ["The Steep Mall ", "brochure"] as Two,
    text: "Shopping, dining and moments to connect in Sheikh Zayed.",
    cover: "Cover of the Steep Mall brochure",
    download: "Download brochure",
  },
  opening: { label: "Opening", date: ["December ", "2028"] as Two },
  contact: {
    title: ["Take your place ", "on the ridge"] as Two,
    text: "Shops, restaurants, clinics and offices, for sale or for lease. Ask the sales team about available units, prices and payment plans.",
    name: "Name",
    mobile: "Mobile",
    want: "I want to",
    modes: [["buy", "Buy a unit"], ["lease", "Lease a space"]] as Two[],
    space: "Space",
    types: [["shops", "Shops"], ["dining", "Restaurants and cafés"], ["clinics", "Medical clinics"], ["offices", "Administrative offices"]] as Two[],
    send: "Register interest",
    missing: "Please add your name and a mobile number.",
    done: "Thank you, {name}. This demo form is not connected yet, so nothing was sent. The sales team is on 17703.",
  },
  footer: ["The highest point ", "in El Sheikh Zayed"] as Two,
};

export type Content = typeof en;

/* Arabic: Egyptian, light and clean, the way people speak. No formal Arabic, and no foreign words where an everyday one exists. */
const ar: Content = {
  title: "ستيب مول · أعلى نقطة في الشيخ زايد",
  description:
    "ستيب مول من سيفيليا: محلات ومطاعم وعيادات ومكاتب في أعلى نقطة في الشيخ زايد. كلمنا على 17703.",
  skip: "روح للمحتوى",
  loading: "ستيب مول بيحمّل",
  climbing: "طالعين لأعلى نقطة",
  toTop: "ستيب مول، ارجع لأول الصفحة",
  otherLang: "English",
  call: "كلمنا 17703",
  h1: "ستيب مول، الشيخ زايد",
  hero: ["اكتشف", "أعلى نقطة", "في الشيخ\u00a0زايد"],
  location: {
    title: ["سهل توصله، ", "وفوق الكل"],
    text: "ستيب على طريق المستقبل، جنب المركز الإسلامي في الشيخ زايد. خد محور 26 يوليو، وبعده وصلة دهشور.",
    facts: [["العنوان", "طريق المستقبل"], ["المدينة", "الشيخ زايد"]],
    map: "شوفه على خرايط جوجل",
    places: ["ستيب مول", "طريق الشباب", "وصلة دهشور", "محور 26 يوليو"],
  },
  ridge: {
    title: ["مكان ", "على مستوى تاني"],
    location: ["العنوان", "طريق المستقبل"],
    designedBy: "تصميم",
    developer: ["تطوير", "سيفيليا للتطوير العقاري"],
  },
  close: "اقفل",
  points: [
    { s: "المحلات", t: "محلات على الشارع", d: "واجهات إزاز مفتوحة على الشارع والساحة على طول." },
    { s: "الواجهة النحاس", t: "الواجهة النحاس", d: "خطوط نحاس عالية شايلة اسم ستيب فوق المدخل. علامة تعرفه بيها بالنهار، ومنوّرة بالليل." },
    { s: "الساحة", t: "من الساحة لفوق", d: "سلالم واسعة بتاخدك من الشارع لجوه المول، وسط الزرع والمحلات." },
    { s: "المكاتب", t: "أدوار المكاتب", d: "مكاتب في الدور التالت والرابع، تحت أسطح مزروعة." },
    { s: "العيادات", t: "العيادات", d: "عيادات في الدور التاني، فوق المحلات والكافيهات." },
    { s: "المطاعم", t: "المطاعم والكافيهات", d: "مطاعم وكافيهات مفتوحة على التراس، قدام الغروب والمدينة." },
    { s: "المنظر", t: "المدينة قدامك", d: "تراسات مفتوحة على الأفق، والشيخ زايد كلها تحتك." },
  ],
  partners: {
    label: "الشركاء",
    project: ["شركاء ", "المشروع"],
    fnb: ["شركاء ", "المطاعم والكافيهات"],
  },
  levels: {
    title: ["مكانك ", "في أنهي دور؟"],
    list: [
      { k: "shops", l: "البدروم والأرضي والأول", t: "تجاري", d: "مطاعم ومحلات وخدمات عامة" },
      { k: "clinics", l: "التاني", t: "طبي", d: "" },
      { k: "offices", l: "التالت والرابع", t: "إداري", d: "" },
    ],
  },
  brochure: {
    title: ["بروشور ", "ستيب مول"],
    text: "محلات وأكل وقعدة حلوة مع اللي بتحبهم في الشيخ زايد.",
    cover: "غلاف بروشور ستيب مول",
    download: "حمّل البروشور",
  },
  opening: { label: "الافتتاح", date: ["ديسمبر ", "2028"] },
  contact: {
    title: ["احجز مكانك ", "فوق"],
    text: "محلات ومطاعم وعيادات ومكاتب، للبيع أو للإيجار. اسأل فريق المبيعات عن المتاح والأسعار وأنظمة السداد.",
    name: "اسمك",
    mobile: "رقم موبايلك",
    want: "شراء ولا إيجار؟",
    modes: [["buy", "شراء وحدة"], ["lease", "إيجار مكان"]],
    space: "نوع المكان",
    types: [["shops", "محلات"], ["dining", "مطاعم وكافيهات"], ["clinics", "عيادات"], ["offices", "مكاتب"]],
    send: "سجّل اهتمامك",
    missing: "اكتب اسمك ورقم موبايلك الأول.",
    done: "شكرًا يا {name}. الفورم لسه تجريبي ومفيش حاجة اتبعتت. كلمنا على 17703.",
  },
  footer: ["أعلى نقطة ", "في الشيخ زايد"],
};

export const content: Record<Lang, Content> = { en, ar };
