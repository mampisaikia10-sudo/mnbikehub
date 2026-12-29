const DEFAULT_SETTINGS = {
  shopName: "MN BIKE HUB",
  tagline: "Trusted Pre-Owned Bikes, Scooters & Cars",
  city: "Gohpur, Assam",
  address: "Dubia, Gohpur, Biswanath, Assam - 784178",
  phone: "8876819857",
  whatsapp: "918876819857",
  email: "gjitu19@gmail.com",
  upi: "8011040016@ybl",
  topbarText: "EXCHANGE OFFER: Exchange your old bike/scooty & get extra Rs.5,000 discount • Home Delivery Across Assam",
  heroTitle: "Buy & Exchange Used Bikes, Scooters & Cars",
  heroSub: "Handpicked, quality-checked vehicles in Gohpur with transparent pricing, instant exchange value & home delivery.",
  offerTitle: "New Year Bumper Offer",
  offerText: "Extra Rs.5,000 Exchange Bonus • Delivery Only Fuel Charge • Direct WhatsApp Booking",
  logoText: "MN",
  logoImg: "",
  wheelPrizes: "Free Helmet, ₹500 Off, Free 1st Service, ₹1,000 Off, ₹2,000 Exchange Bonus, Free Polish & Wash",
  adminPass: "1234"
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Admin-Password"
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" }
  });
}

async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const ha = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(a || ""))));
  const hb = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(b || ""))));
  if (ha.length !== hb.length) return false;
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

async function getSettings(env) {
  const saved = (await env.MN_KV.get("settings", "json")) || {};
  const merged = { ...DEFAULT_SETTINGS, ...saved };
  if (!merged.contactMigrated2026) {
    if (!saved.phone || saved.phone === "8135916637") merged.phone = DEFAULT_SETTINGS.phone;
    if (!saved.whatsapp || saved.whatsapp === "918135916637") merged.whatsapp = DEFAULT_SETTINGS.whatsapp;
    if (!saved.email) merged.email = DEFAULT_SETTINGS.email;
  }
  return merged;
}

function publicSettings(s) {
  const { adminPass, contactMigrated2026, ...rest } = s;
  return rest;
}

async function isAuthorized(request, env) {
  const supplied = request.headers.get("X-Admin-Password") || "";
  if (!supplied) return false;
  const s = await getSettings(env);
  return safeEqual(supplied, s.adminPass || "1234");
}

function normalizeProduct(p) {
  const id = p.id != null && String(p.id).trim() !== "" ? String(p.id) : String(Date.now());
  const price = Math.max(0, Number(p.price) || 0);
  const oldP = Math.max(0, Number(p.oldP) || 0);
  const year = Number(p.year) || 0;
  const km = Math.max(0, Number(p.km) || 0);
  const cat = ["bike", "scooty", "car"].includes(String(p.cat || "").toLowerCase())
    ? String(p.cat).toLowerCase()
    : "bike";
  const rawList = [];
  if (Array.isArray(p.photos)) {
    for (const u of p.photos) {
      const s = String(u || "").trim();
      if (s && !rawList.includes(s)) rawList.push(s);
    }
  }
  const singlePhoto = String(p.photo || "").trim();
  if (singlePhoto && !rawList.includes(singlePhoto)) rawList.unshift(singlePhoto);
  const photos = rawList.slice(0, 5);
  return {
    id,
    name: String(p.name || "").trim(),
    brand: String(p.brand || "").trim(),
    year,
    price,
    oldP,
    cat,
    km,
    fuel: String(p.fuel || "Petrol").trim(),
    trans: String(p.trans || (cat === "scooty" ? "Automatic" : "Manual")).trim(),
    owner: String(p.owner || "1st Owner").trim(),
    loc: String(p.loc || "Gohpur, Assam").trim(),
    desc: String(p.desc || "").trim(),
    verified: p.verified !== false,
    status: p.status === "Sold" ? "Sold" : "Available",
    photo: photos[0] || "",
    photos
  };
}

function wmImg(file) {
  return "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=800";
}

const SEED_BIKES_50 = [
  // Scooters (15)
  // Ntorq 125 (6) - Rs. 55,000 to 72,000
  { id: "seed50-01", name: "TVS Ntorq 125 Race XP", brand: "TVS", year: 2024, price: 71500, oldP: 78000, cat: "scooty", km: 12400, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Race XP • Bluetooth SmartXonnect", verified: true, status: "Available", photo: wmImg("TVS_Ntorq_125_Race_XP.jpg") },
  { id: "seed50-02", name: "TVS Ntorq 125 (Blue)", brand: "TVS", year: 2023, price: 68000, oldP: 74000, cat: "scooty", km: 16200, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Blue • Disc Brake", verified: true, status: "Available", photo: wmImg("TVS_Ntorq_125_blue.jpg") },
  { id: "seed50-03", name: "TVS Ntorq 125 (Red)", brand: "TVS", year: 2022, price: 64500, oldP: 70000, cat: "scooty", km: 21500, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Red • Well Maintained", verified: true, status: "Available", photo: wmImg("TVS_Ntorq_125cc_red.jpg") },
  { id: "seed50-04", name: "TVS Ntorq 125 (Race Red)", brand: "TVS", year: 2021, price: 60000, oldP: 66000, cat: "scooty", km: 25800, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Sport Red • Smooth Engine", verified: true, status: "Available", photo: wmImg("TVS_Ntorq_Red_Colour.jpg") },
  { id: "seed50-05", name: "TVS Ntorq 125 (Grey/Black)", brand: "TVS", year: 2020, price: 57500, oldP: 63000, cat: "scooty", km: 29400, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Grey/Black • Digital Meter", verified: true, status: "Available", photo: wmImg("TVS_Ntorq_front.jpg") },
  { id: "seed50-06", name: "TVS Ntorq 125 (Matte Crimson)", brand: "TVS", year: 2019, price: 55000, oldP: 61000, cat: "scooty", km: 34100, fuel: "Petrol", trans: "Automatic", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Matte Crimson • All Papers OK", verified: true, status: "Available", photo: wmImg("TVS_Ntorq_125_red_2.jpg") },
  // Dio (3) - Rs. 45,000 to 58,000
  { id: "seed50-07", name: "Honda Dio 125", brand: "Honda", year: 2023, price: 57500, oldP: 63000, cat: "scooty", km: 11800, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Smooth Mileage • Like New", verified: true, status: "Available", photo: wmImg("Dio125.jpg") },
  { id: "seed50-08", name: "Honda Dio BS6 LED", brand: "Honda", year: 2021, price: 51500, oldP: 57000, cat: "scooty", km: 22300, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • LED Headlamp • Family Used", verified: true, status: "Available", photo: wmImg("DioLED.jpg") },
  { id: "seed50-09", name: "Honda Dio", brand: "Honda", year: 2019, price: 45500, oldP: 50000, cat: "scooty", km: 31600, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Good Tyres • Ready to Ride", verified: true, status: "Available", photo: wmImg("Honda_Dio_Oct_2018.jpg") },
  // Ray Z (2) - Rs. 48,000 to 60,000
  { id: "seed50-10", name: "Yamaha Ray Z", brand: "Yamaha", year: 2022, price: 56500, oldP: 62000, cat: "scooty", km: 18400, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Lightweight & Sporty", verified: true, status: "Available", photo: wmImg("TVS_Scooty_Streak.jpg") },
  { id: "seed50-11", name: "Yamaha Ray Z", brand: "Yamaha", year: 2020, price: 49500, oldP: 55000, cat: "scooty", km: 27800, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Self Start • All Documents Ready", verified: true, status: "Available", photo: wmImg("TVS_Wego.jpg") },
  // Activa 125 (3) - Rs. 52,000 to 65,000
  { id: "seed50-12", name: "Honda Activa 125", brand: "Honda", year: 2023, price: 64000, oldP: 70000, cat: "scooty", km: 13200, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • BS6 • Excellent Mileage", verified: true, status: "Available", photo: wmImg("Honda_Activa_6G.jpg") },
  { id: "seed50-13", name: "Honda Activa 125 (Gold)", brand: "Honda", year: 2021, price: 58000, oldP: 64000, cat: "scooty", km: 24500, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Metallic Gold • Single Hand", verified: true, status: "Available", photo: wmImg("Gold_Metallic_Honda_Activa.jpg") },
  { id: "seed50-14", name: "Honda Activa 125 (Red)", brand: "Honda", year: 2019, price: 52500, oldP: 58000, cat: "scooty", km: 32900, fuel: "Petrol", trans: "Automatic", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Red • Well Maintained", verified: true, status: "Available", photo: wmImg("Honda_Activa_red.jpg") },
  // Access 125 (1) - Rs. 50,000 to 62,000
  { id: "seed50-15", name: "Suzuki Access 125", brand: "Suzuki", year: 2023, price: 61000, oldP: 67000, cat: "scooty", km: 14100, fuel: "Petrol", trans: "Automatic", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Smooth Pickup • Verified", verified: true, status: "Available", photo: wmImg("Suzuki_Access_125,_2023.jpg") },

  // 125cc Bikes (15)
  // Super Splendor (5) - Rs. 48,000 to 62,000
  { id: "seed50-16", name: "Hero Super Splendor", brand: "Hero", year: 2024, price: 61500, oldP: 67000, cat: "bike", km: 10500, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • High Mileage • Clean Body", verified: true, status: "Available", photo: wmImg("Hero_Honda_SuperSplendor_(Hero_Motocorp).jpg") },
  { id: "seed50-17", name: "Hero Super Splendor i3S", brand: "Hero", year: 2023, price: 58000, oldP: 63500, cat: "bike", km: 15800, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • i3S Start-Stop • First Hand", verified: true, status: "Available", photo: wmImg("Hero_Splendor_Plus_i3s_and_IBS_2018.jpg") },
  { id: "seed50-18", name: "Hero Super Splendor", brand: "Hero", year: 2022, price: 54500, oldP: 60000, cat: "bike", km: 20400, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Daily Commuter • Service Done", verified: true, status: "Available", photo: wmImg("Hero_Splendor_ISMART_110_2017.jpg") },
  { id: "seed50-19", name: "Hero Super Splendor", brand: "Hero", year: 2020, price: 51000, oldP: 56000, cat: "bike", km: 27900, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Strong Engine • All Papers OK", verified: true, status: "Available", photo: wmImg("Hero_Splendor_Classic_2014.jpg") },
  { id: "seed50-20", name: "Hero Super Splendor", brand: "Hero", year: 2019, price: 48500, oldP: 54000, cat: "bike", km: 33600, fuel: "Petrol", trans: "Manual", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Budget Friendly • Smooth Ride", verified: true, status: "Available", photo: wmImg("Hero_bike.jpg") },
  // Glamour (4) - Rs. 50,000 to 65,000
  { id: "seed50-21", name: "Hero Glamour 125", brand: "Hero", year: 2023, price: 63500, oldP: 69000, cat: "bike", km: 14900, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Stylish 125cc • Low KM", verified: true, status: "Available", photo: wmImg("Hero_Honda_Passion_motorcycle.jpg") },
  { id: "seed50-22", name: "Hero Glamour 125", brand: "Hero", year: 2022, price: 59000, oldP: 64500, cat: "bike", km: 19300, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Disc Brake • Clean Condition", verified: true, status: "Available", photo: wmImg("Hero_Honda_Passion_bike.jpg") },
  { id: "seed50-23", name: "Hero Glamour 125", brand: "Hero", year: 2020, price: 54000, oldP: 59500, cat: "bike", km: 26700, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Reliable Engine • Good Mileage", verified: true, status: "Available", photo: wmImg("Hero_Honda_Passion.jpg") },
  { id: "seed50-24", name: "Hero Glamour 125", brand: "Hero", year: 2019, price: 50500, oldP: 56000, cat: "bike", km: 31400, fuel: "Petrol", trans: "Manual", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Fresh Service • Ready to Ride", verified: true, status: "Available", photo: wmImg("Hero_passion_pro_bike_2014-05-30_14-18.jpg") },
  // Shine (3) - Rs. 52,000 to 68,000
  { id: "seed50-25", name: "Honda Shine 125", brand: "Honda", year: 2023, price: 66500, oldP: 72000, cat: "bike", km: 13800, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Silent Start • Excellent Mileage", verified: true, status: "Available", photo: wmImg("Honda_Shine.JPG") },
  { id: "seed50-26", name: "Honda Shine 125", brand: "Honda", year: 2021, price: 59500, oldP: 65000, cat: "bike", km: 23100, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Well Maintained • All Papers OK", verified: true, status: "Available", photo: wmImg("HondaMotors.jpg") },
  { id: "seed50-27", name: "Honda Shine 125", brand: "Honda", year: 2019, price: 52500, oldP: 58000, cat: "bike", km: 32400, fuel: "Petrol", trans: "Manual", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Smooth Honda Engine", verified: true, status: "Available", photo: wmImg("Cb223s.jpg") },
  // Pulsar 125 (3) - Rs. 55,000 to 70,000
  { id: "seed50-28", name: "Bajaj Pulsar 125", brand: "Bajaj", year: 2024, price: 69000, oldP: 75000, cat: "bike", km: 9800, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Sporty Commuter • Almost New", verified: true, status: "Available", photo: wmImg("Bajaj_pulsar_NS_125.jpg") },
  { id: "seed50-29", name: "Bajaj Pulsar 125", brand: "Bajaj", year: 2022, price: 62500, oldP: 68500, cat: "bike", km: 18500, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Disc Brake • Clean Body", verified: true, status: "Available", photo: wmImg("Bajaj_Pulsar_Ns_125.jpg") },
  { id: "seed50-30", name: "Bajaj Pulsar 125", brand: "Bajaj", year: 2020, price: 56000, oldP: 62000, cat: "bike", km: 26200, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Good Pickup & Mileage", verified: true, status: "Available", photo: wmImg("BAJAJ_Pulsar_NS160.jpg") },

  // 150cc Bikes (12)
  // Pulsar 150 (5) - Rs. 60,000 to 82,000
  { id: "seed50-31", name: "Bajaj Pulsar 150 Neon", brand: "Bajaj", year: 2023, price: 80500, oldP: 88000, cat: "bike", km: 12700, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • BS6 ABS • Neon Edition", verified: true, status: "Available", photo: wmImg("Pulsar_150_neon_BS6_ABS_2021_Badgering.jpg") },
  { id: "seed50-32", name: "Bajaj Pulsar 150 (Grey/Red)", brand: "Bajaj", year: 2022, price: 74500, oldP: 81000, cat: "bike", km: 18900, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Twin Disc • Grey/Red", verified: true, status: "Available", photo: wmImg("Bajaj_Pulsar_200_ns_grey_and_red.jpg") },
  { id: "seed50-33", name: "Bajaj Pulsar 150 (Black)", brand: "Bajaj", year: 2021, price: 69000, oldP: 75000, cat: "bike", km: 23400, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Classic Black • Smooth Engine", verified: true, status: "Available", photo: wmImg("Black_Bajaj_Pulsar_200.jpg") },
  { id: "seed50-34", name: "Bajaj Pulsar 150 (White/Black)", brand: "Bajaj", year: 2020, price: 64500, oldP: 71000, cat: "bike", km: 28600, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Fresh Service • Verified", verified: true, status: "Available", photo: wmImg("Bajaj_Pulsar_200_NS.jpg") },
  { id: "seed50-35", name: "Bajaj Pulsar 150", brand: "Bajaj", year: 2019, price: 60500, oldP: 66000, cat: "bike", km: 34200, fuel: "Petrol", trans: "Manual", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Strong Pickup • All Papers OK", verified: true, status: "Available", photo: wmImg("Bajaj_Pulsar_180_2010_model.jpg") },
  // Apache RTR 160 (4) - Rs. 65,000 to 88,000
  { id: "seed50-36", name: "TVS Apache RTR 160 4V", brand: "TVS", year: 2024, price: 87000, oldP: 95000, cat: "bike", km: 8900, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • 4V Race Tuned • Low KM", verified: true, status: "Available", photo: wmImg("TVS_Apache_RTR_160_4V_(53416).jpg") },
  { id: "seed50-37", name: "TVS Apache RTR 160", brand: "TVS", year: 2022, price: 79500, oldP: 86000, cat: "bike", km: 17200, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Dual Disc • Well Maintained", verified: true, status: "Available", photo: wmImg("Apache_RTR_160.jpg") },
  { id: "seed50-38", name: "TVS Apache RTR 160", brand: "TVS", year: 2021, price: 72000, oldP: 78500, cat: "bike", km: 22800, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Sharp Look • Service Done", verified: true, status: "Available", photo: wmImg("TVS_Apache_motorcycle.jpg") },
  { id: "seed50-39", name: "TVS Apache RTR 160", brand: "TVS", year: 2019, price: 66000, oldP: 72000, cat: "bike", km: 30500, fuel: "Petrol", trans: "Manual", owner: "2nd Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Great Performance • Verified", verified: true, status: "Available", photo: wmImg("TVS_Apache_RTR_200_4V_Front-Right_Profile.jpg") },
  // Unicorn 160 (3) - Rs. 68,000 to 85,000
  { id: "seed50-40", name: "Honda Unicorn 160 (Grey)", brand: "Honda", year: 2023, price: 84000, oldP: 91000, cat: "bike", km: 11600, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Space Grey • Mono Suspension", verified: true, status: "Available", photo: wmImg("Honda_Unicorn_(Space_Grey).jpg") },
  { id: "seed50-41", name: "Honda Unicorn 160 (Silver)", brand: "Honda", year: 2021, price: 76500, oldP: 83000, cat: "bike", km: 21900, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Silver • Smooth Long Ride", verified: true, status: "Available", photo: wmImg("Honda_Unicorn_Silver.jpg") },
  { id: "seed50-42", name: "Honda Unicorn 160", brand: "Honda", year: 2019, price: 68500, oldP: 75000, cat: "bike", km: 31200, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Comfortable Seat • All Papers OK", verified: true, status: "Available", photo: wmImg("Honda_Unicorn_150.jpg") },

  // Sports Bikes (8)
  // R15 (2) - Rs. 95,000 to 1,25,000
  { id: "seed50-43", name: "Yamaha R15 V4", brand: "Yamaha", year: 2023, price: 122000, oldP: 132000, cat: "bike", km: 10400, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Track Ready • Dual ABS", verified: true, status: "Available", photo: wmImg("Yamaha_R15_v4_bike.jpg") },
  { id: "seed50-44", name: "Yamaha R15 V3", brand: "Yamaha", year: 2020, price: 98500, oldP: 108000, cat: "bike", km: 22100, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • VVA Engine • Mint Look", verified: true, status: "Available", photo: wmImg("Yamaha_R15_V3.0.jpg") },
  // Duke 200 (1) - Rs. 1,10,000 to 1,40,000
  { id: "seed50-45", name: "KTM Duke 200", brand: "KTM", year: 2022, price: 128000, oldP: 139000, cat: "bike", km: 15600, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Liquid Cooled • Sharp Handling", verified: true, status: "Available", photo: wmImg("KTM_DUKE_200.jpg") },
  // Bullet 350 (2) - Rs. 95,000 to 1,30,000
  { id: "seed50-46", name: "Royal Enfield Bullet 350", brand: "Royal Enfield", year: 2023, price: 126000, oldP: 136000, cat: "bike", km: 13500, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Classic Thump • Low KM", verified: true, status: "Available", photo: wmImg("Enfield_Bullet_350,_Kathgodam,_India.jpg") },
  { id: "seed50-47", name: "Royal Enfield Bullet 350 Standard", brand: "Royal Enfield", year: 2020, price: 102000, oldP: 112000, cat: "bike", km: 24800, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Standard Black • Well Kept", verified: true, status: "Available", photo: wmImg("Bullet_standard_rewamp.jpg") },
  // Classic 350 (1) - Rs. 1,05,000 to 1,40,000
  { id: "seed50-48", name: "Royal Enfield Classic 350", brand: "Royal Enfield", year: 2022, price: 132000, oldP: 142000, cat: "bike", km: 14300, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Touring Ready • Dual ABS", verified: true, status: "Available", photo: wmImg("Royal_Enfield_Classic_350.jpg") },
  // FZ V3 (1) - Rs. 75,000 to 90,000
  { id: "seed50-49", name: "Yamaha FZ V3", brand: "Yamaha", year: 2022, price: 84500, oldP: 92000, cat: "bike", km: 17800, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Muscular Tank • Smooth Ride", verified: true, status: "Available", photo: wmImg("YAMAHA_FZ-S.jpg") },
  // MT 15 (1) - Rs. 95,000 to 1,15,000
  { id: "seed50-50", name: "Yamaha MT 15", brand: "Yamaha", year: 2022, price: 108000, oldP: 118000, cat: "bike", km: 14700, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Streetfighter • Single ABS", verified: true, status: "Available", photo: wmImg("2018_Yamaha_MT-15.jpg") }
];

const SEED_CARS_15 = [
  { id: "seedcar15-01", name: "Maruti Swift VXI (White)", brand: "Maruti Suzuki", year: 2019, price: 345000, oldP: 0, cat: "car", km: 45000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • White • Well Maintained • All Papers OK", verified: true, status: "Available", photo: wmImg("2019_Suzuki_Swift_GL_hatchback.jpg") },
  { id: "seedcar15-02", name: "Maruti Alto 800 LXI (Silver)", brand: "Maruti Suzuki", year: 2018, price: 155000, oldP: 0, cat: "car", km: 52000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Silver • Great Mileage • All Papers OK", verified: true, status: "Available", photo: wmImg("Alto800.jpg") },
  { id: "seedcar15-03", name: "Maruti WagonR VXI (Grey)", brand: "Maruti Suzuki", year: 2020, price: 310000, oldP: 0, cat: "car", km: 38000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Grey • Spacious Cabin • Service Done", verified: true, status: "Available", photo: wmImg("Maruti_Wagon_R_Front.JPG") },
  { id: "seedcar15-04", name: "Hyundai i10 Magna (Red)", brand: "Hyundai", year: 2017, price: 195000, oldP: 0, cat: "car", km: 60000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Red • Smooth Engine • Clean Interior", verified: true, status: "Available", photo: wmImg("2010_Hyundai_i10_Comfort_-_1248cc_1.2_(85PS)_Petrol_-_Electric_Red_-_12-12-2023,_Front_Left.jpg") },
  { id: "seedcar15-05", name: "Hyundai i20 Sportz (Blue)", brand: "Hyundai", year: 2019, price: 380000, oldP: 0, cat: "car", km: 42000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Blue • Premium Hatchback • Verified", verified: true, status: "Available", photo: wmImg("Hyundai_i20_112301.jpg") },
  { id: "seedcar15-06", name: "Maruti Baleno Delta (White)", brand: "Maruti Suzuki", year: 2021, price: 450000, oldP: 0, cat: "car", km: 30000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • White • Low KM • Well Maintained", verified: true, status: "Available", photo: wmImg("2019_Suzuki_Baleno_1.4_(Indonesia)_front_view.jpg") },
  { id: "seedcar15-07", name: "Tata Tiago XZ (Orange)", brand: "Tata", year: 2018, price: 230000, oldP: 0, cat: "car", km: 48000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Orange • Solid Build • All Papers OK", verified: true, status: "Available", photo: wmImg("TATA_MOTORS_TIAGO.jpg") },
  { id: "seedcar15-08", name: "Maruti Dzire VXI (Silver)", brand: "Maruti Suzuki", year: 2019, price: 395000, oldP: 0, cat: "car", km: 55000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Silver • Family Sedan • Fresh Service", verified: true, status: "Available", photo: wmImg("Maruti_Suzuki_Dzire_VXi_VVT_(front).JPG") },
  { id: "seedcar15-09", name: "Maruti Alto K10 (Red)", brand: "Maruti Suzuki", year: 2020, price: 250000, oldP: 0, cat: "car", km: 35000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Red • Peppy Engine • Low KM", verified: true, status: "Available", photo: wmImg("Suzuki_Alto_K10_GLX_2016.jpg") },
  { id: "seedcar15-10", name: "Hyundai Grand i10 (White)", brand: "Hyundai", year: 2018, price: 275000, oldP: 0, cat: "car", km: 50000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • White • Comfortable Drive • Verified", verified: true, status: "Available", photo: wmImg("20141018_Hyundai_Grand_i10_01.jpg") },
  { id: "seedcar15-11", name: "Maruti Celerio VXI (Grey)", brand: "Maruti Suzuki", year: 2019, price: 285000, oldP: 0, cat: "car", km: 40000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Grey • Easy City Drive • High Mileage", verified: true, status: "Available", photo: wmImg("Maruti_Suzuki_-_Celerio_VXi_-_WB_06_P_2535_-_Kolkata_20170915133425.jpg") },
  { id: "seedcar15-12", name: "Renault Kwid RXT (Yellow)", brand: "Renault", year: 2020, price: 220000, oldP: 0, cat: "car", km: 32000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Yellow • SUV-Inspired Look • Low KM", verified: true, status: "Available", photo: wmImg("Renault_Kwid_(53343921273).jpg") },
  { id: "seedcar15-13", name: "Tata Nexon XM (Blue)", brand: "Tata", year: 2020, price: 510000, oldP: 0, cat: "car", km: 38000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Blue • 5-Star Safety SUV • Well Kept", verified: true, status: "Available", photo: wmImg("Tata_Nexon_Blue_Dual_Tone.jpg") },
  { id: "seedcar15-14", name: "Maruti Ertiga VXI (White)", brand: "Maruti Suzuki", year: 2018, price: 540000, oldP: 0, cat: "car", km: 65000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • White • 7-Seater MPV • All Papers OK", verified: true, status: "Available", photo: wmImg("2024_Suzuki_Ertiga_1.5_GLX_Hybrid_in_Snow_White_Pearl,_front_right,_06-16-2024.jpg") },
  { id: "seedcar15-15", name: "Hyundai Creta SX (Black)", brand: "Hyundai", year: 2019, price: 710000, oldP: 0, cat: "car", km: 48000, fuel: "Petrol", trans: "Manual", owner: "1st Owner", loc: "Gohpur, Assam", desc: "Condition: Good • Black • Feature-Packed SUV • Verified", verified: true, status: "Available", photo: wmImg("Moscow,_Hyundai_Creta_(GS)_black,_Sept_2025_02.jpg") }
];

const APP_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MN BIKE HUB - Used Bikes, Scooters &amp; Cars in Gohpur</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
<style>
:root{
  --bg:#f4f5f7;
  --surface:#ffffff;
  --surface-alt:#f9fafb;
  --border:#e5e7eb;
  --border-strong:#d1d5db;
  --text:#111827;
  --muted:#6b7280;
  --accent:#e53935;
  --accent-dark:#c62828;
  --accent-soft:#fef2f2;
  --orange:#ff6d00;
  --green:#16a34a;
  --green-soft:#f0fdf4;
  --dark:#1a1d21;
  --radius:12px;
  --shadow:0 1px 3px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04);
  --shadow-lg:0 10px 30px rgba(0,0,0,.10);
}
*{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,Arial,sans-serif}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--text);line-height:1.45;padding-bottom:84px}
button,input,select,textarea{font:inherit}
a{color:inherit;text-decoration:none}

/* Announcement bar */
.topbar{background:var(--dark);color:#fff;font-size:12.5px;font-weight:600;padding:8px 0;overflow:hidden;white-space:nowrap;letter-spacing:.1px}
.topbar-track{display:inline-flex;align-items:center;width:max-content;animation:topbarScroll 22s linear infinite;will-change:transform}
.topbar:hover .topbar-track{animation-play-state:paused}
.topbar-item{display:inline-flex;align-items:center;padding:0 28px;gap:8px}
.topbar-gold{color:#fbbf24}
.topbar-dot{color:var(--orange);font-size:13px}
@keyframes topbarScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}

/* Sticky Header */
.site-header{background:var(--surface);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:40;box-shadow:0 2px 8px rgba(0,0,0,.04)}
.header-inner{max-width:1280px;margin:0 auto;padding:12px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;cursor:pointer;flex-shrink:0}
.brand-logo{width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,var(--accent),var(--orange));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;letter-spacing:-.5px;box-shadow:0 4px 10px rgba(229,57,53,.28);overflow:hidden;flex-shrink:0}
.brand-logo img{width:100%;height:100%;object-fit:cover;display:block}
.vphoto-cnt{position:absolute;bottom:8px;right:8px;background:rgba(17,24,39,.78);color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;z-index:2}
.gal-main{position:relative;border-radius:12px;overflow:hidden;background:#f3f4f6}
.gal-nav{position:absolute;top:50%;transform:translateY(-50%);background:rgba(17,24,39,.72);color:#fff;border:0;width:36px;height:36px;border-radius:999px;font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:3}
.gal-nav.prev{left:8px}.gal-nav.next{right:8px}.gal-nav:hover{background:rgba(17,24,39,.92)}
.gal-cnt{position:absolute;bottom:8px;right:8px;background:rgba(17,24,39,.78);color:#fff;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;z-index:3}
.gal-thumbs{display:flex;gap:7px;margin-top:9px;overflow-x:auto;padding-bottom:4px}
.gal-thumbs img{width:68px;height:48px;object-fit:cover;border-radius:7px;border:2px solid transparent;cursor:pointer;flex-shrink:0;opacity:.7;transition:.14s}
.gal-thumbs img.on,.gal-thumbs img:hover{border-color:var(--accent);opacity:1}
.vgal-admin{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:10px}
.vg-item{position:relative;border-radius:8px;overflow:hidden;border:1px solid var(--border);background:#fff}
.vg-item img{width:100%;height:70px;object-fit:cover;display:block}
.vg-x{position:absolute;top:3px;right:3px;width:21px;height:21px;border-radius:999px;border:0;background:rgba(220,38,38,.92);color:#fff;font-size:13px;font-weight:900;cursor:pointer;line-height:1}
.vg-cov{position:absolute;left:3px;bottom:3px;background:rgba(22,163,74,.92);color:#fff;font-size:9.5px;font-weight:800;padding:2px 5px;border-radius:4px}
.vg-mk{position:absolute;left:3px;bottom:3px;background:rgba(17,24,39,.78);color:#fff;font-size:9.5px;font-weight:700;padding:2px 5px;border-radius:4px;border:0;cursor:pointer}
.logo-adm-box{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px;border:2px dashed #cbd5e1;border-radius:11px;background:var(--surface-alt)}
.logo-adm-prev{width:56px;height:56px;border-radius:12px;background:linear-gradient(135deg,var(--accent),var(--orange));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;overflow:hidden;flex-shrink:0}
.logo-adm-prev img{width:100%;height:100%;object-fit:cover;display:block}
.brand-name{font-size:18px;font-weight:900;letter-spacing:-.4px;line-height:1.1}
.brand-name span{color:var(--accent)}
.brand-loc{font-size:11.5px;color:var(--muted);font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px}
.search-wrap{flex:1;min-width:210px;display:flex;align-items:center;background:var(--surface-alt);border:1.5px solid var(--border);border-radius:999px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.search-wrap:focus-within{border-color:var(--accent);background:#fff;box-shadow:0 0 0 3px rgba(229,57,53,.1)}
.search-wrap input{flex:1;border:0;outline:0;background:transparent;padding:10px 16px;font-size:14px;color:var(--text)}
.search-wrap button{border:0;background:var(--accent);color:#fff;padding:10px 18px;font-weight:700;font-size:13.5px;cursor:pointer;transition:background .15s}
.search-wrap button:hover{background:var(--accent-dark)}
.search-inner{position:relative;flex:1;display:flex;align-items:center;min-width:0}
.search-inner input{width:100%;position:relative;z-index:2;background:transparent}
.ph-rot{position:absolute;left:16px;right:8px;top:50%;transform:translateY(-50%);font-size:14px;color:var(--muted);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:1;transition:opacity .32s ease,transform .32s ease}
.ph-rot.out{opacity:0;transform:translateY(-115%)}
.ph-rot.in{opacity:0;transform:translateY(25%);transition:none}
.ph-rot.hide{opacity:0 !important}
.header-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
.hbtn{border:1px solid var(--border);background:#fff;color:var(--text);padding:8px 13px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s;white-space:nowrap}
.hbtn:hover{border-color:var(--border-strong);background:var(--surface-alt)}
.hbtn.primary{background:var(--accent);color:#fff;border-color:var(--accent)}
.hbtn.primary:hover{background:var(--accent-dark)}
.hbtn.green{background:var(--green-soft);color:var(--green);border-color:#bbf7d0}
.badge-count{background:var(--accent);color:#fff;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:800;min-width:18px;text-align:center}

/* Category subnav */
.cat-nav{background:#fff;border-bottom:1px solid var(--border)}
.cat-nav-inner{max-width:1280px;margin:0 auto;padding:0 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;overflow-x:auto}
.cat-tabs{display:flex;gap:4px}
.cat-tab{padding:11px 16px;font-size:13.5px;font-weight:700;color:var(--muted);border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap;transition:all .15s}
.cat-tab:hover{color:var(--text)}
.cat-tab.active{color:var(--accent);border-bottom-color:var(--accent)}
.offer-pill{font-size:12px;font-weight:700;color:#b45309;background:#fffbeb;border:1px solid #fde68a;padding:5px 12px;border-radius:999px;white-space:nowrap}

/* Hero Banner */
.hero{background:linear-gradient(120deg,#1a1d21 0%,#262b33 58%,#7f1d1d 100%);color:#fff;padding:28px 16px}
.hero-inner{max-width:1280px;margin:0 auto;display:grid;grid-template-columns:1.3fr .9fr;gap:24px;align-items:center}
.hero h1{font-size:30px;font-weight:900;letter-spacing:-.6px;line-height:1.15;margin-bottom:8px}
.hero p{color:#d1d5db;font-size:14.5px;max-width:580px;margin-bottom:18px}
.hero-btns{display:flex;flex-wrap:wrap;gap:10px}
.hero-cta{padding:11px 20px;border-radius:10px;border:0;font-weight:800;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.hero-cta.red{background:var(--accent);color:#fff}
.hero-cta.red:hover{background:var(--accent-dark)}
.hero-cta.outline{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.28)}
.hero-cta.outline:hover{background:rgba(255,255,255,.18)}
.hero-card{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px);border-radius:14px;padding:18px}
.hero-card h3{font-size:15px;font-weight:800;color:#fbbf24;margin-bottom:6px}
.hero-card p{font-size:13px;color:#f3f4f6;margin-bottom:12px}
.trust-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;font-weight:700;color:#e5e7eb}
.trust-item{background:rgba(0,0,0,.22);padding:8px 10px;border-radius:8px;display:flex;align-items:center;gap:6px}

/* Main Marketplace Layout */
.container{max-width:1280px;margin:20px auto;padding:0 16px}
.market-layout{display:grid;grid-template-columns:265px 1fr;gap:20px;align-items:start}

/* Filters Sidebar */
.sidebar{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:16px;position:sticky;top:86px;box-shadow:var(--shadow)}
.sidebar-head{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:14px}
.sidebar-head h2{font-size:15px;font-weight:800}
.clear-btn{border:0;background:transparent;color:var(--accent);font-size:12.5px;font-weight:700;cursor:pointer}
.fgroup{margin-bottom:15px;padding-bottom:14px;border-bottom:1px solid var(--border)}
.fgroup:last-child{border-bottom:0;margin-bottom:0;padding-bottom:0}
.fgroup label.ftitle{display:block;font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#374151;margin-bottom:8px}
.fgroup select{width:100%;padding:9px 10px;border:1px solid var(--border-strong);border-radius:8px;background:#fff;font-size:13.5px;color:var(--text)}
.chip-grid{display:flex;flex-wrap:wrap;gap:6px}
.fchip{padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:12.5px;font-weight:600;background:#fff;color:#374151;cursor:pointer;transition:all .12s}
.fchip:hover{border-color:var(--accent);color:var(--accent)}
.fchip.active{background:var(--accent-soft);border-color:var(--accent);color:var(--accent);font-weight:700}

/* Results Toolbar */
.toolbar{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;box-shadow:var(--shadow)}
.toolbar-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.results-count{font-size:15px;font-weight:800}
.results-count span{color:var(--muted);font-weight:600;font-size:13px;margin-left:4px}
.mobile-filter-btn{display:none;border:1px solid var(--border-strong);background:#fff;padding:7px 12px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer}
.sort-wrap{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--muted)}
.sort-wrap select{padding:7px 10px;border:1px solid var(--border-strong);border-radius:8px;background:#fff;font-size:13px;font-weight:700;color:var(--text)}

/* Vehicle Grid & Cards (carandbike style) */
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.vcard{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow);transition:transform .16s ease,box-shadow .16s ease,border-color .16s ease;display:flex;flex-direction:column}
.vcard:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg);border-color:#d1d5db}
.vimg-wrap{position:relative;aspect-ratio:16/10;background:#e5e7eb;overflow:hidden;cursor:pointer}
.vimg-wrap img{width:100%;height:100%;object-fit:cover;transition:transform .28s ease;display:block}
.vcard:hover .vimg-wrap img{transform:scale(1.04)}
.vbadges{position:absolute;top:10px;left:10px;display:flex;gap:6px;flex-wrap:wrap}
.vbadge{font-size:11px;font-weight:800;padding:4px 8px;border-radius:6px;letter-spacing:.2px;box-shadow:0 2px 6px rgba(0,0,0,.16)}
.vbadge.verified{background:var(--green);color:#fff}
.vbadge.off{background:var(--accent);color:#fff}
.vbadge.sold{background:#111827;color:#fff}
.vcat-pill{position:absolute;top:10px;right:10px;background:rgba(17,24,39,.78);color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;text-transform:uppercase;letter-spacing:.4px}
.vbody{padding:14px;display:flex;flex-direction:column;flex:1}
.vtitle{font-size:16px;font-weight:800;color:var(--text);line-height:1.25;margin-bottom:4px;cursor:pointer}
.vtitle:hover{color:var(--accent)}
.vsub{font-size:12.5px;color:var(--muted);margin-bottom:10px;min-height:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vspecs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.vspec{font-size:11.5px;font-weight:600;color:#374151;background:#f3f4f6;padding:4px 8px;border-radius:6px}
.vprice-row{margin-top:auto;padding-top:10px;border-top:1px solid var(--border);display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.vprice{font-size:20px;font-weight:900;color:var(--text)}
.vprice s{font-size:13px;color:var(--muted);font-weight:500;margin-left:5px}
.vemi{font-size:11.5px;color:var(--accent);font-weight:700}
.vloc{font-size:12px;color:var(--muted);margin:6px 0 11px;display:flex;align-items:center;gap:4px}
.vactions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.vbtn{padding:9px 10px;border-radius:8px;font-size:12.5px;font-weight:800;cursor:pointer;border:1px solid var(--border-strong);background:#fff;color:var(--text);transition:all .14s;text-align:center}
.vbtn:hover{background:#f9fafb}
.vbtn.buy{background:var(--accent);color:#fff;border-color:var(--accent)}
.vbtn.buy:hover{background:var(--accent-dark)}
.vbtn.ex{grid-column:1/-1;background:var(--green-soft);color:var(--green);border-color:#bbf7d0}
.vbtn.ex:hover{background:#dcfce7}
.vbtn:disabled{opacity:.5;cursor:not-allowed}

.empty-state{background:#fff;border:1px dashed var(--border-strong);border-radius:var(--radius);padding:48px 20px;text-align:center;color:var(--muted)}
.empty-state h3{color:var(--text);margin-bottom:6px}

/* Bottom floating bar (mobile friendly) */
.float-wa{position:fixed;bottom:16px;left:16px;background:linear-gradient(135deg,#25d366,#16a34a);color:#fff;border:0;padding:12px 18px;border-radius:999px;font-weight:800;font-size:13.5px;box-shadow:0 6px 20px rgba(37,211,102,.42);cursor:pointer;z-index:35;display:flex;align-items:center;gap:7px;transition:transform .16s ease;animation:waPulse 2.4s infinite}
.float-wa:hover{transform:translateY(-2px) scale(1.03)}
@keyframes waPulse{0%{box-shadow:0 6px 20px rgba(37,211,102,.45),0 0 0 0 rgba(37,211,102,.5)}70%{box-shadow:0 6px 20px rgba(37,211,102,.45),0 0 0 13px rgba(37,211,102,0)}100%{box-shadow:0 6px 20px rgba(37,211,102,.45),0 0 0 0 rgba(37,211,102,0)}}
.float-cart{position:fixed;bottom:16px;right:16px;background:var(--dark);color:#fff;border:0;padding:12px 18px;border-radius:999px;font-weight:800;font-size:13.5px;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;z-index:35;display:flex;align-items:center;gap:7px}

/* Footer */
.site-footer{background:#111827;color:#d1d5db;margin-top:36px;padding:30px 16px}
.footer-inner{max-width:1280px;margin:0 auto;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:24px;font-size:13.5px}
.footer-inner h4{color:#fff;font-size:15px;margin-bottom:8px}
.footer-inner p{color:#9ca3af;line-height:1.6}
.footer-bottom{max-width:1280px;margin:22px auto 0;padding-top:18px;border-top:1px solid #2d3748;font-size:12.5px;color:#9ca3af;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;line-height:1.5}
.footer-trust-line{max-width:1280px;margin:20px auto 0;padding:12px 16px 0;text-align:center;font-size:14px;font-weight:600;color:#e5e7eb;letter-spacing:.25px;line-height:1.6}
.footer-trust-line .trust-star{color:#fbbf24;font-size:15px;margin-right:3px;text-shadow:0 0 8px rgba(251,191,36,.45)}
.footer-trust-line .trust-sep{color:#6b7280;margin:0 8px}
.footer-copy-main{color:#cbd5e1;font-weight:500;letter-spacing:.2px}
.footer-copy-main strong{color:#ffffff;font-weight:800;letter-spacing:.3px}
.footer-copy-sub{font-size:11.5px;color:#94a3b8;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
.footer-since{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:rgba(255,109,0,.14);border:1px solid rgba(251,191,36,.35);color:#fbbf24;font-size:11px;font-weight:700;letter-spacing:.3px}

/* Modals */
.modal-backdrop{position:fixed;inset:0;background:rgba(17,24,39,.6);z-index:100;display:none;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px)}
.modal-backdrop.open{display:flex}
.modal{background:#fff;border-radius:16px;width:100%;max-width:720px;max-height:92vh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,.28);animation:pop .18s ease}
.modal.wide{max-width:960px}
@keyframes pop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.modal-head{padding:16px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;z-index:5}
.modal-head h2{font-size:18px;font-weight:900}
.modal-close{border:0;background:#f3f4f6;width:34px;height:34px;border-radius:999px;font-size:18px;cursor:pointer;font-weight:700;color:#374151}
.modal-close:hover{background:#e5e7eb}
.modal-body{padding:20px}

/* Forms inside modals */
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.form-field{display:flex;flex-direction:column;gap:4px}
.form-field.full{grid-column:1/-1}
.form-field label{font-size:12.5px;font-weight:700;color:#374151}
.form-field input,.form-field select,.form-field textarea{padding:10px 12px;border:1px solid var(--border-strong);border-radius:9px;font-size:14px;background:#fff;color:var(--text)}
.form-field input:focus,.form-field select:focus,.form-field textarea:focus{outline:0;border-color:var(--accent);box-shadow:0 0 0 3px rgba(229,57,53,.1)}
.photo-drop{border:2px dashed #86efac;background:#f0fdf4;border-radius:12px;padding:14px;text-align:center}
.photo-drop img{max-height:200px;max-width:100%;border-radius:10px;margin-top:10px;display:none;margin-left:auto;margin-right:auto}
.btn-submit{width:100%;padding:13px;border:0;border-radius:10px;background:var(--accent);color:#fff;font-size:15px;font-weight:800;cursor:pointer;margin-top:14px}
.btn-submit:hover{background:var(--accent-dark)}
.btn-submit.green{background:var(--green)}
.btn-submit.dark{background:var(--dark)}

/* Detail modal */
.detail-grid{display:grid;grid-template-columns:1.15fr 1fr;gap:20px}
.detail-img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:12px;background:#f3f4f6}
.spec-table{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}
.spec-cell{background:var(--surface-alt);border:1px solid var(--border);border-radius:9px;padding:9px 11px}
.spec-cell small{display:block;font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase}
.spec-cell b{font-size:13.5px;color:var(--text)}
.emi-box{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:12px;margin:12px 0;font-size:13px}
.emi-box strong{color:var(--accent);font-size:17px}

/* Payment cards */
.pay-opt{border:1.5px solid var(--border);border-radius:10px;padding:12px;margin:8px 0;cursor:pointer;font-weight:700;font-size:14px}
.pay-opt.active{border-color:var(--accent);background:var(--accent-soft)}
.cart-item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--border);border-radius:10px;margin-bottom:8px;gap:10px}
.cart-rm{border:0;background:#fee2e2;color:var(--accent);padding:5px 10px;border-radius:7px;font-weight:700;cursor:pointer;font-size:12px}

/* Admin Tabs & List */
.admin-tabs{display:flex;gap:6px;border-bottom:1px solid var(--border);margin-bottom:18px;overflow-x:auto}
.atab{padding:10px 16px;font-size:13.5px;font-weight:800;color:var(--muted);border:0;background:transparent;border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap}
.atab.active{color:var(--accent);border-bottom-color:var(--accent)}
.admin-list{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.arow{display:flex;gap:12px;align-items:center;border:1px solid var(--border);border-radius:12px;padding:10px;background:#fff}
.arow img{width:84px;height:56px;object-fit:cover;border-radius:8px;background:#f3f4f6;flex-shrink:0}
.arow-info{flex:1;min-width:0}
.arow-info b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.arow-info small{color:var(--muted);font-size:12px}
.arow-btns{display:flex;gap:6px;flex-shrink:0}
.abtn{border:1px solid var(--border-strong);background:#fff;padding:7px 11px;border-radius:8px;font-size:12.5px;font-weight:700;cursor:pointer}
.abtn.edit{background:#eff6ff;color:#1d4ed8;border-color:#bfdbfe}
.abtn.del{background:#fef2f2;color:#dc2626;border-color:#fecaca}
.toast{position:fixed;top:76px;right:16px;background:var(--dark);color:#fff;padding:11px 16px;border-radius:10px;font-size:13.5px;font-weight:700;box-shadow:var(--shadow-lg);z-index:200;display:none}

/* Countdown Timer (Hero Card) */
.ny-cd{margin:12px 0 14px;padding:16px 14px;border-radius:14px;background:linear-gradient(145deg,rgba(15,10,32,.55),rgba(0,0,0,.38));border:1px solid rgba(251,191,36,.48);box-shadow:0 8px 24px rgba(0,0,0,.22),inset 0 0 18px rgba(251,191,36,.08)}
.ny-cd-head{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:14px;font-weight:700;color:#fde68a;margin-bottom:12px;letter-spacing:.4px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ny-cd-head #cdHeadline{font-family:'Cinzel','Playfair Display',Georgia,serif;font-style:normal;font-size:12px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#fef08a}
.ny-cd-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ny-cd-box{background:rgba(255,255,255,.1);border:1px solid rgba(251,191,36,.3);border-radius:10px;padding:12px 6px;text-align:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}
.ny-cd-num{display:block;font-family:'Cinzel','Playfair Display',Georgia,serif;font-size:clamp(26px,5.6vw,34px);font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#fffdf0 0%,#fde68a 52%,#f59e0b 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 8px rgba(245,158,11,.35))}
.ny-cd-lbl{display:block;font-family:'Cinzel',Georgia,serif;font-size:11px;color:#fde68a;font-weight:700;text-transform:uppercase;letter-spacing:1.1px;margin-top:5px}
.ny-cd-live{font-family:'Cinzel','Playfair Display',Georgia,serif;font-size:20px;font-weight:900;color:#fbbf24;text-align:center;padding:10px 0;letter-spacing:.6px}

/* Spin & Win Button + Modal */
.hero-cta.gold{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;box-shadow:0 6px 18px rgba(245,158,11,.35)}
.hero-cta.gold:hover{filter:brightness(1.06)}
.spin-stage{display:flex;flex-direction:column;align-items:center;gap:14px;padding:6px 0}
.spin-wrap{position:relative;width:300px;max-width:86vw;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center}
.spin-pointer{position:absolute;top:-8px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:26px solid #dc2626;z-index:4;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
#spinCanvas{width:100%;height:100%;border-radius:50%;box-shadow:0 12px 30px rgba(0,0,0,.22);border:6px solid #1f2937}
.spin-hub{position:absolute;width:68px;height:68px;border-radius:50%;border:4px solid #fff;background:linear-gradient(135deg,#e53935,#ff6d00);color:#fff;font-size:13px;font-weight:900;letter-spacing:.5px;cursor:pointer;z-index:3;box-shadow:0 6px 16px rgba(0,0,0,.3);transition:transform .14s}
.spin-hub:hover:not(:disabled){transform:scale(1.06)}
.spin-hub:disabled{opacity:.7;cursor:not-allowed}
.spin-result{width:100%;max-width:380px;text-align:center;background:var(--surface-alt);border:1.5px solid #fbbf24;border-radius:14px;padding:16px}
.spin-result h3{font-size:18px;font-weight:900;color:var(--accent);margin-bottom:4px}
.spin-code{display:inline-block;margin:8px 0 12px;padding:6px 14px;border-radius:999px;background:#fef3c7;color:#92400e;border:1px dashed #d97706;font-size:13.5px;font-weight:900;letter-spacing:1px}
.btn-submit.wa{background:linear-gradient(135deg,#25d366,#16a34a);margin-top:4px}

/* Customer Reviews */
.reviews-section{max-width:1280px;margin:28px auto 0;padding:0 16px}
.reviews-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.reviews-head h2{font-size:21px;font-weight:900;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rev-avg{font-size:12.5px;font-weight:800;background:#fffbeb;color:#b45309;border:1px solid #fde68a;padding:4px 10px;border-radius:999px}
.reviews-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.review-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:16px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:8px}
.review-stars{color:#f59e0b;font-size:15px;letter-spacing:1px}
.review-text{font-size:13.5px;color:var(--text);line-height:1.55;flex:1}
.review-meta{padding-top:10px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted)}
.review-meta b{color:var(--text);font-size:13px;display:block}
.review-veh{background:var(--surface-alt);border:1px solid var(--border);padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;color:var(--text);white-space:nowrap}
.star-picker{display:flex;gap:6px}
.star-btn{border:1px solid var(--border);background:var(--surface-alt);font-size:22px;padding:4px 10px;border-radius:8px;cursor:pointer;color:#9ca3af;transition:.12s}
.star-btn.on{color:#f59e0b;border-color:#fbbf24;background:#fffbeb}
.abtn.ok{background:#f0fdf4;color:#15803d;border-color:#bbf7d0}

/* Theme Toggle & Dark Mode */
.theme-btn{min-width:38px;justify-content:center;padding:8px 10px}
html[data-theme="dark"]{
  --bg:#0b1120;
  --surface:#111827;
  --surface-alt:#1e293b;
  --border:#263244;
  --border-strong:#334155;
  --text:#f1f5f9;
  --muted:#94a3b8;
  --accent-soft:rgba(229,57,53,.16);
  --green-soft:rgba(22,163,74,.16);
  --shadow:0 2px 8px rgba(0,0,0,.35);
  --shadow-lg:0 12px 32px rgba(0,0,0,.55);
}
html[data-theme="dark"] .site-header,
html[data-theme="dark"] .cat-nav,
html[data-theme="dark"] .modal,
html[data-theme="dark"] .modal-head,
html[data-theme="dark"] .empty-state,
html[data-theme="dark"] .arow{background:var(--surface)}
html[data-theme="dark"] .search-wrap:focus-within,
html[data-theme="dark"] .hbtn,
html[data-theme="dark"] .fgroup select,
html[data-theme="dark"] .fchip,
html[data-theme="dark"] .mobile-filter-btn,
html[data-theme="dark"] .sort-wrap select,
html[data-theme="dark"] .vbtn,
html[data-theme="dark"] .modal-close,
html[data-theme="dark"] .form-field input,
html[data-theme="dark"] .form-field select,
html[data-theme="dark"] .form-field textarea,
html[data-theme="dark"] .abtn{background:var(--surface-alt);color:var(--text);border-color:var(--border-strong)}
html[data-theme="dark"] .hbtn.primary{background:var(--accent);color:#fff;border-color:var(--accent)}
html[data-theme="dark"] .hbtn.green{background:var(--green-soft);color:#4ade80;border-color:rgba(74,222,128,.35)}
html[data-theme="dark"] .vbtn.buy{background:var(--accent);color:#fff;border-color:var(--accent)}
html[data-theme="dark"] .vbtn.ex{background:var(--green-soft);color:#4ade80;border-color:rgba(74,222,128,.35)}
html[data-theme="dark"] .vbtn:hover,
html[data-theme="dark"] .hbtn:hover{background:#293548}
html[data-theme="dark"] .vspec{background:#1e293b;color:#cbd5e1}
html[data-theme="dark"] .vimg-wrap{background:#1e293b}
html[data-theme="dark"] .fgroup label.ftitle,
html[data-theme="dark"] .form-field label,
html[data-theme="dark"] .modal-close{color:#e2e8f0}
html[data-theme="dark"] .offer-pill,
html[data-theme="dark"] .rev-avg,
html[data-theme="dark"] .star-btn.on{background:rgba(245,158,11,.16);color:#fcd34d;border-color:rgba(251,191,36,.38)}
html[data-theme="dark"] .photo-drop{background:rgba(22,163,74,.12);border-color:rgba(74,222,128,.4)}
html[data-theme="dark"] .emi-box{background:rgba(229,57,53,.14);border-color:rgba(229,57,53,.35)}
html[data-theme="dark"] .cart-rm,
html[data-theme="dark"] .abtn.del{background:rgba(220,38,38,.18);color:#fca5a5;border-color:rgba(220,38,38,.35)}
html[data-theme="dark"] .abtn.edit{background:rgba(59,130,246,.18);color:#93c5fd;border-color:rgba(59,130,246,.35)}
html[data-theme="dark"] .abtn.ok{background:rgba(22,163,74,.18);color:#86efac;border-color:rgba(22,163,74,.35)}
html[data-theme="dark"] .spin-code{background:rgba(245,158,11,.18);color:#fcd34d;border-color:rgba(251,191,36,.5)}
html[data-theme="dark"] #upiBox{background:rgba(245,158,11,.14)!important;border-color:rgba(251,191,36,.35)!important;color:#fde68a}
html[data-theme="dark"] .float-cart{background:#1e293b;border:1px solid #334155}
html[data-theme="dark"] .site-footer{background:#070b14;border-top:1px solid #1e293b}
html[data-theme="dark"] .toast{background:#1e293b;border:1px solid #334155}

/* Responsive */
@media (max-width:1024px){
  .reviews-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .hero-inner{grid-template-columns:1fr}
  .footer-inner{grid-template-columns:1fr 1fr}
}
@media (max-width:820px){
  .market-layout{grid-template-columns:1fr}
  .sidebar{display:none;position:fixed;inset:0;z-index:90;border-radius:0;overflow-y:auto;top:0}
  .sidebar.mobile-open{display:block}
  .mobile-filter-btn{display:inline-flex;align-items:center;gap:5px}
  .detail-grid{grid-template-columns:1fr}
  .form-grid{grid-template-columns:1fr}
  .offer-pill{display:none}
}
@media (max-width:560px){
  .grid,.reviews-grid{grid-template-columns:1fr}
  .header-inner{gap:8px;padding:10px 12px;justify-content:space-between}
  .brand-logo{width:36px;height:36px;font-size:15px}
  .brand-name{font-size:15.5px}
  .header-actions{gap:5px}
  .hbtn{padding:7px 9px;font-size:12px}
  .hbtn.primary{padding:7px 11px}
  .search-wrap{order:3;flex-basis:100%}
  .hero h1{font-size:23px}
  .hbtn span.lbl{display:none}
  .hbtn.primary span.lbl{display:inline}
  .footer-inner{grid-template-columns:1fr}
  .arow{flex-wrap:wrap}
}
/* Happy New Year 2027 Full-Screen Celebration Splash */
.ny27-overlay{position:fixed;inset:0;z-index:9999;background:radial-gradient(ellipse at 50% 38%,#1b1035 0%,#0b0d1f 52%,#04050c 100%);display:flex;align-items:center;justify-content:center;padding:24px 16px;overflow:hidden;opacity:1;transition:opacity .6s ease,visibility .6s ease}
.ny27-overlay.ny27-hide{opacity:0;visibility:hidden;pointer-events:none}
#ny27Canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.ny27-content{position:relative;z-index:2;max-width:680px;width:100%;text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;padding:28px 20px;border-radius:28px;background:rgba(8,10,24,.34);backdrop-filter:blur(4px);border:1px solid rgba(251,191,36,.28);box-shadow:0 0 60px rgba(245,158,11,.16),inset 0 0 30px rgba(255,215,0,.06);animation:ny27Pop .7s cubic-bezier(.16,.95,.3,1.2) both}
.ny27-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 16px;border-radius:999px;background:rgba(251,191,36,.16);border:1px solid rgba(253,224,71,.48);color:#fde68a;font-family:'Cinzel',Georgia,serif;font-size:12px;font-weight:700;letter-spacing:2.2px;text-transform:uppercase;text-shadow:0 0 12px rgba(251,191,36,.5)}
.ny27-title{margin:0;font-family:'Cinzel','Playfair Display',Georgia,serif;font-size:clamp(34px,9vw,72px);font-weight:900;line-height:1.08;letter-spacing:2.5px;text-transform:uppercase;background:linear-gradient(110deg,#fff3b0 0%,#fbbf24 22%,#f59e0b 45%,#fff8dc 55%,#fbbf24 78%,#fef08a 100%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(251,191,36,.65)) drop-shadow(0 4px 24px rgba(245,158,11,.45));animation:ny27Shimmer 3.2s linear infinite}
.ny27-sub{margin:0;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:clamp(16px,3.8vw,22px);font-weight:700;color:#fef3c7;letter-spacing:.6px;text-shadow:0 2px 14px rgba(0,0,0,.75),0 0 16px rgba(251,191,36,.28);line-height:1.4}
.ny27-divider{width:92px;height:3px;border-radius:999px;background:linear-gradient(90deg,transparent,#fbbf24,#fef08a,#fbbf24,transparent);margin:2px 0;box-shadow:0 0 14px rgba(251,191,36,.65)}
.ny27-prog{margin-top:10px;width:min(240px,78%);height:4px;border-radius:999px;background:rgba(255,255,255,.16);overflow:hidden}
.ny27-prog span{display:block;height:100%;width:100%;background:linear-gradient(90deg,#f59e0b,#fef08a,#fbbf24);border-radius:999px;transform-origin:left;animation:ny27Prog 4.5s linear forwards}
.ny27-anar-base{position:absolute;bottom:0;width:36px;height:20px;border-radius:50% 50% 0 0;background:radial-gradient(ellipse at 50% 100%,rgba(255,244,190,.95),rgba(251,146,60,.55) 55%,transparent 80%);filter:blur(3px);pointer-events:none;z-index:1}
.ny27-anar-left{left:14%;transform:translateX(-50%)}
.ny27-anar-right{right:14%;transform:translateX(50%)}
@keyframes ny27Shimmer{0%{background-position:0% center}100%{background-position:220% center}}
@keyframes ny27Pop{0%{opacity:0;transform:scale(.82) translateY(20px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes ny27Prog{0%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@media(max-width:560px){.ny27-content{padding:22px 14px;border-radius:22px}.ny27-anar-left{left:12%}.ny27-anar-right{right:12%}}
</style>
</head>
<body>

<div class="ny27-overlay" id="ny27Overlay" role="dialog" aria-modal="true" aria-label="Happy New Year 2027 Celebration" onclick="closeNy2027()">
  <canvas id="ny27Canvas"></canvas>
  <div class="ny27-anar-base ny27-anar-left" aria-hidden="true"></div>
  <div class="ny27-anar-base ny27-anar-right" aria-hidden="true"></div>
  <div class="ny27-content">
    <div class="ny27-badge">✨ Celebrate 2027 ✨</div>
    <h1 class="ny27-title">HAPPY NEW YEAR 2027</h1>
    <div class="ny27-divider"></div>
    <p class="ny27-sub">MN BIKE HUB - Wishing You A Happy New Year</p>
    <div class="ny27-prog" aria-hidden="true"><span></span></div>
  </div>
</div>

<div class="topbar" id="topbarText">
  <div class="topbar-track">
    <span class="topbar-item"><span class="topbar-gold">🎉 Happy New Year 2027!</span> Wishing you a joyful &amp; prosperous year ahead from MN BIKE HUB ✨</span>
    <span class="topbar-dot">●</span>
    <span class="topbar-item"><span class="topbar-gold">🎉 নৱবৰ্ষ ২০২৭-ৰ আন্তৰিক শুভেচ্ছা!</span> আপোনাৰ নতুন বছৰ সুখ, শান্তি আৰু সমৃদ্ধিৰে ভৰি পৰক — MN BIKE HUB ✨</span>
    <span class="topbar-dot">●</span>
    <span class="topbar-item" aria-hidden="true"><span class="topbar-gold">🎉 Happy New Year 2027!</span> Wishing you a joyful &amp; prosperous year ahead from MN BIKE HUB ✨</span>
    <span class="topbar-dot" aria-hidden="true">●</span>
    <span class="topbar-item" aria-hidden="true"><span class="topbar-gold">🎉 নৱবৰ্ষ ২০২৭-ৰ আন্তৰিক শুভেচ্ছা!</span> আপোনাৰ নতুন বছৰ সুখ, শান্তি আৰু সমৃদ্ধিৰে ভৰি পৰক — MN BIKE HUB ✨</span>
    <span class="topbar-dot" aria-hidden="true">●</span>
  </div>
</div>

<header class="site-header">
  <div class="header-inner">
    <div class="brand" onclick="resetHome()">
      <div class="brand-logo" id="logoBadge">MN</div>
      <div>
        <div class="brand-name" id="headerShopName">MN <span>BIKE HUB</span></div>
        <div class="brand-loc">📍 <span id="headerCity">Gohpur, Assam</span></div>
      </div>
    </div>

    <div class="search-wrap">
      <div class="search-inner">
        <input id="searchInput" type="text" aria-label="Search bikes, scooty, cars" oninput="applyFilters();syncSearchPh()" onfocus="syncSearchPh()" onblur="syncSearchPh()">
        <span class="ph-rot" id="phRot">Search Bikes... 🏍️</span>
      </div>
      <button onclick="applyFilters()">Search</button>
    </div>

    <div class="header-actions">
      <button class="hbtn theme-btn" id="themeToggle" type="button" aria-label="Toggle dark mode" title="Dark / Light Mode" onclick="toggleTheme()">🌙</button>
      <button class="hbtn green" onclick="openExchange()">🔄 <span class="lbl">Sell / Exchange</span></button>
      <button class="hbtn" onclick="openCheckout()">🛒 <span class="lbl">Cart</span> <span class="badge-count" id="cartCountTop">0</span></button>
      <button class="hbtn primary" onclick="openAdmin()">🔐 <span class="lbl">Admin</span></button>
    </div>
  </div>
</header>

<nav class="cat-nav">
  <div class="cat-nav-inner">
    <div class="cat-tabs" id="catTabs">
      <div class="cat-tab active" data-cat="all" onclick="setCategory('all')">All Vehicles</div>
      <div class="cat-tab" data-cat="bike" onclick="setCategory('bike')">Used Bikes</div>
      <div class="cat-tab" data-cat="scooty" onclick="setCategory('scooty')">Used Scooters</div>
      <div class="cat-tab" data-cat="car" onclick="setCategory('car')">Used Cars</div>
    </div>
    <div class="offer-pill" id="offerPill">New Year Bumper Offer</div>
  </div>
</nav>

<section class="hero">
  <div class="hero-inner">
    <div>
      <h1 id="heroTitle">Buy &amp; Exchange Used Bikes, Scooters &amp; Cars</h1>
      <p id="heroSub">Handpicked, quality-checked vehicles in Gohpur with transparent pricing, instant exchange value &amp; home delivery.</p>
      <div class="hero-btns">
        <button class="hero-cta red" onclick="document.getElementById('listingsSection').scrollIntoView({behavior:'smooth'})">Browse Inventory</button>
        <button class="hero-cta gold" onclick="openSpinWheel()">🎁 Spin &amp; Win Offer</button>
        <button class="hero-cta outline" onclick="openExchange()">🔄 Exchange Old Vehicle</button>
        <button class="hero-cta outline" onclick="openWhatsApp()">💬 WhatsApp Us</button>
      </div>
    </div>
    <div class="hero-card">
      <h3 id="offerTitle">New Year Bumper Offer</h3>
      <p id="offerText">Extra Rs.5,000 Exchange Bonus • Delivery Only Fuel Charge • Direct WhatsApp Booking</p>
      <div class="ny-cd" id="nyCountdown">
        <div class="ny-cd-head">
          <span>🎆 New Year 2027 Countdown</span>
          <span id="cdHeadline">Loading...</span>
        </div>
        <div class="ny-cd-grid" id="cdGrid">
          <div class="ny-cd-box"><span class="ny-cd-num" id="cdDays">00</span><span class="ny-cd-lbl">Days</span></div>
          <div class="ny-cd-box"><span class="ny-cd-num" id="cdHours">00</span><span class="ny-cd-lbl">Hours</span></div>
          <div class="ny-cd-box"><span class="ny-cd-num" id="cdMins">00</span><span class="ny-cd-lbl">Min</span></div>
          <div class="ny-cd-box"><span class="ny-cd-num" id="cdSecs">00</span><span class="ny-cd-lbl">Sec</span></div>
        </div>
      </div>
      <div class="trust-grid">
        <div class="trust-item">✅ Quality Checked</div>
        <div class="trust-item">🔄 Easy Exchange</div>
        <div class="trust-item">🚚 Home Delivery</div>
        <div class="trust-item">💯 Direct Deal</div>
      </div>
    </div>
  </div>
</section>

<main class="container" id="listingsSection">
  <div class="market-layout">
    <aside class="sidebar" id="filterSidebar">
      <div class="sidebar-head">
        <h2>Filters</h2>
        <div style="display:flex;gap:10px;align-items:center">
          <button class="clear-btn" onclick="clearFilters()">Clear All</button>
          <button class="mobile-filter-btn" onclick="toggleMobileFilters()">Done</button>
        </div>
      </div>

      <div class="fgroup">
        <label class="ftitle">Vehicle Type</label>
        <div class="chip-grid" id="filterCatChips">
          <button class="fchip active" data-val="all" onclick="setCategory('all')">All</button>
          <button class="fchip" data-val="bike" onclick="setCategory('bike')">Bikes</button>
          <button class="fchip" data-val="scooty" onclick="setCategory('scooty')">Scooters</button>
          <button class="fchip" data-val="car" onclick="setCategory('car')">Cars</button>
        </div>
      </div>

      <div class="fgroup">
        <label class="ftitle">Budget</label>
        <select id="filterBudget" onchange="applyFilters()">
          <option value="all">Any Budget</option>
          <option value="0-50000">Under Rs.50,000</option>
          <option value="50000-100000">Rs.50,000 – Rs.1,00,000</option>
          <option value="100000-200000">Rs.1,00,000 – Rs.2,00,000</option>
          <option value="200000-99999999">Above Rs.2,00,000</option>
        </select>
      </div>

      <div class="fgroup">
        <label class="ftitle">Brand</label>
        <select id="filterBrand" onchange="applyFilters()">
          <option value="all">All Brands</option>
        </select>
      </div>

      <div class="fgroup">
        <label class="ftitle">Model Year</label>
        <select id="filterYear" onchange="applyFilters()">
          <option value="all">Any Year</option>
          <option value="2022+">2022 &amp; Newer</option>
          <option value="2019-2021">2019 – 2021</option>
          <option value="0-2018">2018 &amp; Older</option>
        </select>
      </div>

      <div class="fgroup">
        <label class="ftitle">Fuel Type</label>
        <select id="filterFuel" onchange="applyFilters()">
          <option value="all">All Fuel Types</option>
          <option value="Petrol">Petrol</option>
          <option value="Diesel">Diesel</option>
          <option value="Electric">Electric</option>
          <option value="CNG">CNG</option>
        </select>
      </div>

      <div class="fgroup">
        <label class="ftitle">Ownership</label>
        <select id="filterOwner" onchange="applyFilters()">
          <option value="all">Any Owner</option>
          <option value="1st Owner">1st Owner</option>
          <option value="2nd Owner">2nd Owner</option>
          <option value="3rd Owner">3rd Owner</option>
        </select>
      </div>
    </aside>

    <section>
      <div class="toolbar">
        <div class="toolbar-left">
          <button class="mobile-filter-btn" onclick="toggleMobileFilters()">⚙️ Filters</button>
          <div class="results-count" id="resultsCount">Loading vehicles...</div>
        </div>
        <div class="sort-wrap">
          <label for="sortSelect">Sort:</label>
          <select id="sortSelect" onchange="applyFilters()">
            <option value="newest">Featured / Latest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="year-desc">Year: Newest First</option>
            <option value="km-asc">KM Driven: Low to High</option>
          </select>
        </div>
      </div>

      <div id="productGrid" class="grid"></div>
      <div id="emptyState" class="empty-state" style="display:none">
        <h3>No matching vehicles found</h3>
        <p>Try clearing filters or search with a different name.</p>
        <button class="hbtn primary" style="margin-top:12px" onclick="clearFilters()">Reset Filters</button>
      </div>
    </section>
  </div>
</main>

<footer class="site-footer">
  <div class="footer-inner">
    <div>
      <h4 id="footerShopName">MN BIKE HUB</h4>
      <p id="footerTagline">Trusted Pre-Owned Bikes, Scooters &amp; Cars in Gohpur, Assam.</p>
      <p id="footerAddress" style="margin-top:8px">Dubia, Gohpur, Biswanath, Assam - 784178</p>
    </div>
    <div>
      <h4>Contact</h4>
      <p>💬 <a id="footerWaLink" href="https://wa.me/918876819857" target="_blank" rel="noopener" onclick="openWhatsApp();return false">WhatsApp: <span id="footerWaNum">8876819857</span></a></p>
      <p style="margin-top:6px">✉️ <a id="footerEmailLink" href="mailto:gjitu19@gmail.com">gjitu19@gmail.com</a></p>
    </div>
    <div>
      <h4>Quick Links</h4>
      <p><a href="#" onclick="setCategory('bike');return false">Used Bikes</a></p>
      <p style="margin-top:4px"><a href="#" onclick="setCategory('scooty');return false">Used Scooters</a></p>
      <p style="margin-top:4px"><a href="#" onclick="setCategory('car');return false">Used Cars</a></p>
      <p style="margin-top:4px"><a href="#" onclick="openExchange();return false">Sell / Exchange Vehicle</a></p>
      <p style="margin-top:4px"><a href="#" onclick="openAdmin();return false">Admin Login</a></p>
    </div>
  </div>
  <div class="footer-trust-line"><span class="trust-star">★</span> 4.9 Rating <span class="trust-sep">|</span> Since 2021 - 5000+ Happy Customers <span class="trust-sep">|</span> MN BIKE HUB, Gohpur</div>
  <div class="footer-bottom">
    <div class="footer-copy-main" id="footerCopy">Copyright &copy; 2021 <strong>MN BIKE HUB</strong> &bull; Gohpur, Assam. All Rights Reserved.</div>
    <div class="footer-copy-sub"><span>Trusted Pre-Owned Bikes, Scooters &amp; Cars</span><span class="footer-since">Since 2021</span></div>
  </div>
</footer>

<button class="float-wa" aria-label="Chat on WhatsApp" onclick="openWhatsApp()">💬 WhatsApp</button>
<button class="float-cart" onclick="openCheckout()">🛒 Cart (<span id="cartCountFloat">0</span>)</button>
<div class="toast" id="toast"></div>

<!-- Spin & Win Modal -->
<div class="modal-backdrop" id="spinModal" onclick="backdropClose(event,'spinModal')">
  <div class="modal">
    <div class="modal-head">
      <h2>🎁 Spin &amp; Win Offer</h2>
      <button class="modal-close" onclick="closeModal('spinModal')">×</button>
    </div>
    <div class="modal-body">
      <div class="spin-stage">
        <p style="font-size:13.5px;color:var(--muted);text-align:center">Spin kori special offer jitok! Proti customer-e 1 bar spin koribo paribo.</p>
        <div class="spin-wrap">
          <div class="spin-pointer"></div>
          <canvas id="spinCanvas" width="360" height="360"></canvas>
          <button type="button" class="spin-hub" id="spinBtn" onclick="doSpinWheel()">SPIN</button>
        </div>
        <div class="spin-result" id="spinResult" style="display:none">
          <h3 id="spinWinTitle">Congratulations!</h3>
          <p id="spinWinText" style="font-size:13.5px;color:var(--muted)"></p>
          <div class="spin-code" id="spinWinCode"></div>
          <button type="button" class="btn-submit wa" onclick="claimWheelOffer()">💬 Claim Offer on WhatsApp</button>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Write Review Modal -->
<div class="modal-backdrop" id="reviewModal" onclick="backdropClose(event,'reviewModal')">
  <div class="modal">
    <div class="modal-head">
      <h2>⭐ Verified Buyer Review</h2>
      <button class="modal-close" onclick="closeModal('reviewModal')">×</button>
    </div>
    <div class="modal-body">
      <div style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.45;margin-bottom:12px">
        🔒 <b>Verified Buyers Only:</b> Only customers who have purchased a vehicle from <b>MN BIKE HUB</b> can submit a review. Enter the one-time <b>Purchase Code</b> received after your purchase.
        <div style="margin-top:6px"><a href="#" onclick="requestBuyerCodeWa();return false" style="color:#b45309;font-weight:800;text-decoration:underline">Already purchased? Request your Purchase Code on WhatsApp →</a></div>
      </div>
      <div id="revErr" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:8px;padding:9px 11px;font-size:12.5px;font-weight:700;margin-bottom:10px"></div>
      <div class="form-grid">
        <div class="form-field full">
          <label>Verified Purchase Code *</label>
          <input id="revCode" placeholder="e.g. MN-4829" style="text-transform:uppercase;font-weight:800;letter-spacing:1px">
        </div>
        <div class="form-field full">
          <label>Your Rating *</label>
          <div class="star-picker" id="revStarPicker">
            <button type="button" class="star-btn on" data-r="1" onclick="setRevStar(1)">★</button>
            <button type="button" class="star-btn on" data-r="2" onclick="setRevStar(2)">★</button>
            <button type="button" class="star-btn on" data-r="3" onclick="setRevStar(3)">★</button>
            <button type="button" class="star-btn on" data-r="4" onclick="setRevStar(4)">★</button>
            <button type="button" class="star-btn on" data-r="5" onclick="setRevStar(5)">★</button>
          </div>
        </div>
        <div class="form-field"><label>Your Name *</label><input id="revName" placeholder="Your full name"></div>
        <div class="form-field"><label>City / Village</label><input id="revCity" placeholder="e.g. Gohpur"></div>
        <div class="form-field full"><label>Vehicle Bought (Optional)</label><input id="revVehicle" placeholder="e.g. Royal Enfield Classic 350"></div>
        <div class="form-field full"><label>Your Review *</label><textarea id="revText" rows="3" placeholder="Example: Bohut bhal bike paisu, service aru price bohut bhal!"></textarea></div>
      </div>
      <button type="button" class="btn-submit" onclick="submitCustomerReview()">Submit Verified Review</button>
    </div>
  </div>
</div>

<!-- Vehicle Detail Modal -->
<div class="modal-backdrop" id="detailModal" onclick="backdropClose(event,'detailModal')">
  <div class="modal wide">
    <div class="modal-head">
      <h2 id="detailTitle">Vehicle Details</h2>
      <button class="modal-close" onclick="closeModal('detailModal')">×</button>
    </div>
    <div class="modal-body" id="detailBody"></div>
  </div>
</div>

<!-- Checkout / Cart Modal -->
<div class="modal-backdrop" id="checkoutModal" onclick="backdropClose(event,'checkoutModal')">
  <div class="modal">
    <div class="modal-head">
      <h2>Your Cart &amp; Booking</h2>
      <button class="modal-close" onclick="closeModal('checkoutModal')">×</button>
    </div>
    <div class="modal-body">
      <div id="cartItemsList"></div>
      <div style="display:flex;justify-content:space-between;font-weight:900;font-size:17px;padding:10px 0;border-top:1px solid var(--border);margin-bottom:12px">
        <span>Total</span><span id="cartTotal">Rs.0</span>
      </div>
      <div class="form-grid">
        <div class="form-field"><label>Full Name *</label><input id="cname" placeholder="Your full name"></div>
        <div class="form-field"><label>Phone Number *</label><input id="cphone" placeholder="10-digit phone number"></div>
        <div class="form-field full"><label>Delivery Address *</label><textarea id="caddr" rows="2" placeholder="Village / Town, Landmark"></textarea></div>
        <div class="form-field"><label>Pin Code</label><input id="cpin" placeholder="784178"></div>
        <div class="form-field"><label>City / District</label><input id="ccity" placeholder="Gohpur"></div>
      </div>
      <div style="margin-top:14px">
        <label style="font-size:12.5px;font-weight:800;color:#374151">Payment Method</label>
        <div class="pay-opt active" id="payCOD" onclick="setPay('COD')">Cash on Delivery (COD)</div>
        <div class="pay-opt" id="payUPI" onclick="setPay('UPI Advance')">UPI Advance (<span id="payUpiId">8011040016@ybl</span>)</div>
        <div id="upiBox" style="display:none;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:12px;font-size:13px">
          <b>UPI ID:</b> <span id="upiText">8011040016@ybl</span><br>
          <a id="upiLink" href="upi://pay?pa=8011040016@ybl&pn=MN%20BIKE%20HUB&cu=INR" style="color:var(--accent);font-weight:800">Open UPI App to Pay →</a>
        </div>
      </div>
      <button class="btn-submit" onclick="placeOrder()">Book / Order on WhatsApp</button>
    </div>
  </div>
</div>

<!-- Exchange Modal -->
<div class="modal-backdrop" id="exchangeModal" onclick="backdropClose(event,'exchangeModal')">
  <div class="modal">
    <div class="modal-head">
      <h2>🔄 Sell / Exchange Your Old Vehicle</h2>
      <button class="modal-close" onclick="closeModal('exchangeModal')">×</button>
    </div>
    <div class="modal-body">
      <p style="font-size:13.5px;color:var(--muted);margin-bottom:14px">Upload a photo of your old bike/scooty/car to get the best exchange value and extra discount.</p>
      <div class="form-grid">
        <div class="form-field"><label>Your Name *</label><input id="exName" placeholder="Tumar Naam"></div>
        <div class="form-field"><label>Phone Number *</label><input id="exPhone" placeholder="Phone Number"></div>
        <div class="form-field"><label>Old Vehicle Name *</label><input id="exOldBike" placeholder="e.g. Honda Shine / Pulsar 150"></div>
        <div class="form-field"><label>Model Year *</label><input id="exModel" placeholder="e.g. 2018"></div>
        <div class="form-field"><label>Condition</label>
          <select id="exCond"><option>Good Condition</option><option>Average Condition</option><option>Needs Repair</option></select>
        </div>
        <div class="form-field"><label>Vehicle You Want</label><input id="exWant" placeholder="e.g. Classic 350"></div>
        <div class="form-field full">
          <div class="photo-drop">
            <label style="font-weight:800;color:var(--green);display:block;margin-bottom:6px">📸 Upload Old Vehicle Photo *</label>
            <input type="file" id="exPhoto" accept="image/*" onchange="handlePhotoPick(this,'exPreview','exStatus','ex')">
            <img id="exPreview" alt="Preview">
            <div id="exStatus" style="font-size:12px;color:var(--muted);margin-top:6px">No photo selected</div>
          </div>
        </div>
        <div class="form-field full"><label>Extra Note</label><textarea id="exMsg" rows="2" placeholder="KM driven, documents status, etc."></textarea></div>
      </div>
      <button class="btn-submit green" onclick="submitExchange()">Submit Exchange Request</button>
    </div>
  </div>
</div>

<!-- Admin Panel Modal -->
<div class="modal-backdrop" id="adminModal" onclick="backdropClose(event,'adminModal')">
  <div class="modal wide">
    <div class="modal-head">
      <h2>🔐 Admin Control Panel</h2>
      <div style="display:flex;gap:8px;align-items:center">
        <button id="adminLogoutBtn" class="abtn" style="display:none" onclick="adminLogout()">Logout</button>
        <button class="modal-close" onclick="closeModal('adminModal')">×</button>
      </div>
    </div>
    <div class="modal-body">
      <!-- Login -->
      <div id="adminLoginView" style="max-width:380px;margin:16px auto;text-align:center">
        <h3 style="margin-bottom:6px">Sign in to manage your website</h3>
        <p style="font-size:13px;color:var(--muted);margin-bottom:14px">Add, edit, or delete vehicles, change prices, banners &amp; contact info.</p>
        <div class="form-field" style="text-align:left">
          <label>Admin Password</label>
          <input id="adminPassInput" type="password" placeholder="Enter admin password" onkeydown="if(event.key==='Enter')adminLogin()">
        </div>
        <button class="btn-submit dark" onclick="adminLogin()">Login</button>
      </div>

      <!-- Dashboard -->
      <div id="adminDashView" style="display:none">
        <div class="admin-tabs">
          <button class="atab active" data-tab="vehicles" onclick="switchAdminTab('vehicles')">Vehicles (<span id="adminVehCount">0</span>)</button>
          <button class="atab" data-tab="settings" onclick="switchAdminTab('settings')">Site Text &amp; Contact</button>
          <button class="atab" data-tab="exchanges" onclick="switchAdminTab('exchanges')">Exchange Requests</button>
          <button class="atab" data-tab="reviews" onclick="switchAdminTab('reviews')">Reviews</button>
        </div>

        <!-- Tab 1: Vehicles -->
        <div id="tab-vehicles">
          <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:16px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
              <h3 id="vehFormHeading" style="font-size:16px">➕ Add New Vehicle</h3>
              <button class="abtn" id="cancelEditBtn" style="display:none" onclick="resetVehForm()">Cancel Edit</button>
            </div>
            <input type="hidden" id="editVehId">
            <div class="form-grid">
              <div class="form-field"><label>Vehicle Name *</label><input id="vName" placeholder="e.g. Royal Enfield Classic 350"></div>
              <div class="form-field"><label>Brand</label><input id="vBrand" placeholder="e.g. Royal Enfield, Honda, Maruti"></div>
              <div class="form-field"><label>Category</label>
                <select id="vCat"><option value="bike">Bike</option><option value="scooty">Scooty</option><option value="car">Car</option></select>
              </div>
              <div class="form-field"><label>Model Year</label><input id="vYear" type="number" placeholder="e.g. 2019"></div>
              <div class="form-field"><label>Selling Price (Rs.) *</label><input id="vPrice" type="number" placeholder="e.g. 85000"></div>
              <div class="form-field"><label>Old / Market Price (Rs.)</label><input id="vOldP" type="number" placeholder="e.g. 95000"></div>
              <div class="form-field"><label>KM Driven</label><input id="vKm" type="number" placeholder="e.g. 18000"></div>
              <div class="form-field"><label>Fuel Type</label>
                <select id="vFuel"><option>Petrol</option><option>Diesel</option><option>Electric</option><option>CNG</option></select>
              </div>
              <div class="form-field"><label>Transmission</label>
                <select id="vTrans"><option>Manual</option><option>Automatic</option></select>
              </div>
              <div class="form-field"><label>Ownership</label>
                <select id="vOwner"><option>1st Owner</option><option>2nd Owner</option><option>3rd Owner</option></select>
              </div>
              <div class="form-field"><label>Location</label><input id="vLoc" placeholder="Dubia, Gohpur"></div>
              <div class="form-field"><label>Status</label>
                <select id="vStatus"><option value="Available">Available</option><option value="Sold">Sold</option></select>
              </div>
              <div class="form-field full"><label>Details / Condition</label><textarea id="vDesc" rows="2" placeholder="Color, condition, RC/Insurance status..."></textarea></div>
              <div class="form-field full">
                <label>Add Photo URL (optional — max 5 photos total)</label>
                <div style="display:flex;gap:8px">
                  <input id="vPhotoUrl" placeholder="https://example.com/photo.jpg" style="flex:1">
                  <button type="button" class="abtn edit" onclick="addVehPhotoUrl()" style="white-space:nowrap">+ Add URL</button>
                </div>
              </div>
              <div class="form-field full">
                <div class="photo-drop">
                  <label style="font-weight:800;color:var(--green);display:block;margin-bottom:6px">📸 Upload 3–5 Photos (Select multiple • Auto-compressed)</label>
                  <input type="file" id="vPhotoFile" accept="image/*" multiple onchange="handleMultiVehPhotos(this)">
                  <div id="vPhotoStatus" style="font-size:12px;color:var(--muted);margin-top:6px">0 / 5 photos added (first photo is Cover)</div>
                  <div id="vGalleryAdmin" class="vgal-admin"></div>
                </div>
              </div>
              <div class="form-field full" style="flex-direction:row;align-items:center;gap:8px">
                <input type="checkbox" id="vVerified" checked style="width:18px;height:18px">
                <label for="vVerified" style="margin:0;cursor:pointer">Show "Verified" badge on listing</label>
              </div>
            </div>
            <button class="btn-submit green" id="saveVehBtn" onclick="saveVehicle()">✅ Save Vehicle</button>
          </div>

          <h3 style="margin-top:20px;font-size:15px">Manage All Vehicles</h3>
          <div id="adminVehList" class="admin-list"></div>
        </div>

        <!-- Tab 2: Site Settings -->
        <div id="tab-settings" style="display:none">
          <div class="form-grid">
            <div class="form-field full">
              <label>Shop Logo (Upload Photo or keep Short Text)</label>
              <div class="logo-adm-box">
                <div class="logo-adm-prev" id="sLogoPrev">MN</div>
                <div style="flex:1;min-width:190px;display:flex;flex-direction:column;gap:7px">
                  <input type="file" id="sLogoFile" accept="image/*" onchange="handleLogoPick(this)">
                  <div style="display:flex;gap:7px;flex-wrap:wrap">
                    <input id="sLogoUrl" placeholder="Or paste Logo Image URL" oninput="handleLogoUrl()" style="flex:1;min-width:140px">
                    <button type="button" class="abtn del" onclick="clearLogoPhoto()">Remove Photo</button>
                  </div>
                  <small id="sLogoStatus" style="color:var(--muted)">Upload your custom MNBIKEHUB logo photo (auto-compressed).</small>
                </div>
              </div>
            </div>
            <div class="form-field"><label>Logo Short Text (if no photo)</label><input id="sLogoText" maxlength="4" placeholder="MN" oninput="renderLogoPrev()"></div>
            <div class="form-field"><label>Shop Name</label><input id="sShopName"></div>
            <div class="form-field"><label>City / Region</label><input id="sCity"></div>
            <div class="form-field full"><label>Tagline</label><input id="sTagline"></div>
            <div class="form-field full"><label>Full Shop Address</label><input id="sAddress"></div>
            <div class="form-field"><label>Phone Number</label><input id="sPhone"></div>
            <div class="form-field"><label>WhatsApp Number (with 91)</label><input id="sWhatsapp" placeholder="918876819857"></div>
            <div class="form-field"><label>Email / Gmail</label><input id="sEmail" type="email" placeholder="gjitu19@gmail.com"></div>
            <div class="form-field"><label>UPI ID (for Checkout only)</label><input id="sUpi"></div>
            <div class="form-field"><label>New Admin Password (leave blank to keep)</label><input id="sNewPass" type="password" placeholder="Leave blank to keep current"></div>
            <div class="form-field full"><label>Top Announcement Strip</label><input id="sTopbar"></div>
            <div class="form-field full"><label>Hero Headline</label><input id="sHeroTitle"></div>
            <div class="form-field full"><label>Hero Subtitle</label><textarea id="sHeroSub" rows="2"></textarea></div>
            <div class="form-field"><label>Offer Banner Title</label><input id="sOfferTitle"></div>
            <div class="form-field"><label>Offer Banner Text</label><input id="sOfferText"></div>
            <div class="form-field full"><label>Spin Wheel Offers (comma-separated)</label><input id="sWheelPrizes" placeholder="Free Helmet, ₹500 Off, Free 1st Service, ₹1,000 Off, ₹2,000 Exchange Bonus, Free Polish & Wash"></div>
          </div>
          <button class="btn-submit" onclick="saveSettings()">Save Website Settings</button>
        </div>

        <!-- Tab 3: Exchange Requests -->
        <div id="tab-exchanges" style="display:none">
          <div id="adminExList" class="admin-list"></div>
        </div>

        <!-- Tab 4: Customer Reviews -->
        <div id="tab-reviews" style="display:none">
          <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:16px">
            <h3 style="font-size:15.5px;margin-bottom:4px">➕ Add Verified Customer Review (Admin)</h3>
            <p style="font-size:12px;color:var(--muted);margin-bottom:10px">Admin can publish a review anytime without a Purchase Code.</p>
            <div class="form-grid">
              <div class="form-field"><label>Customer Name *</label><input id="arName" placeholder="e.g. Rahul Das"></div>
              <div class="form-field"><label>Rating</label><select id="arRating"><option value="5">5 Stars</option><option value="4">4 Stars</option><option value="3">3 Stars</option><option value="2">2 Stars</option><option value="1">1 Star</option></select></div>
              <div class="form-field"><label>City / Village</label><input id="arCity" placeholder="e.g. Gohpur"></div>
              <div class="form-field"><label>Vehicle Bought</label><input id="arVehicle" placeholder="e.g. Hero Splendor+"></div>
              <div class="form-field full"><label>Review *</label><textarea id="arText" rows="2" placeholder="Customer feedback..."></textarea></div>
            </div>
            <button type="button" class="btn-submit green" onclick="addAdminReview()">Publish Review</button>
          </div>

          <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:16px;margin-top:14px">
            <h3 style="font-size:15.5px;margin-bottom:4px">🔑 Verified Buyer Codes (For Customers)</h3>
            <p style="font-size:12px;color:var(--muted);margin-bottom:10px">Customers can ONLY write a review after buying if you give them one of these one-time codes.</p>
            <div class="form-grid">
              <div class="form-field"><label>Buyer Name</label><input id="bcName" placeholder="e.g. Bikash Bora"></div>
              <div class="form-field"><label>Buyer Phone (WhatsApp)</label><input id="bcPhone" placeholder="e.g. 9876543210"></div>
              <div class="form-field full"><label>Vehicle Purchased</label><input id="bcVehicle" placeholder="e.g. Honda Activa 6G"></div>
            </div>
            <button type="button" class="btn-submit" onclick="generateBuyerCode()">+ Generate Purchase Code</button>
            <div id="adminBuyerCodes" class="admin-list" style="margin-top:12px"></div>
          </div>

          <div id="adminRevList" class="admin-list" style="margin-top:14px"></div>
        </div>
      </div>
    </div>
  </div>
</div>

<script>
let products = [];
let site = {
  shopName: "MN BIKE HUB",
  tagline: "Trusted Pre-Owned Bikes, Scooters & Cars",
  city: "Gohpur, Assam",
  address: "Dubia, Gohpur, Biswanath, Assam - 784178",
  phone: "8876819857",
  whatsapp: "918876819857",
  email: "gjitu19@gmail.com",
  upi: "8011040016@ybl",
  topbarText: "EXCHANGE OFFER: Exchange your old bike/scooty & get extra Rs.5,000 discount",
  heroTitle: "Buy & Exchange Used Bikes, Scooters & Cars",
  heroSub: "Handpicked, quality-checked vehicles in Gohpur with transparent pricing, instant exchange value & home delivery.",
  offerTitle: "New Year Bumper Offer",
  offerText: "Extra Rs.5,000 Exchange Bonus • Delivery Only Fuel Charge • Direct WhatsApp Booking",
  wheelPrizes: "Free Helmet, ₹500 Off, Free 1st Service, ₹1,000 Off, ₹2,000 Exchange Bonus, Free Polish & Wash"
};
let cart = [];
let payMethod = "COD";
let currentCat = "all";
let adminPass = sessionStorage.getItem("mn_admin_pass") || "";
let vehPhotoData = "";
let vehPhotos = [];
let logoDraft = "";
let detailGallery = [];
let detailIdx = 0;
let exPhotoData = "";

const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='400'%3E%3Crect fill='%23e5e7eb' width='640' height='400'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%236b7280' font-family='Arial' font-size='22'%3ENo Photo Available%3C/text%3E%3C/svg%3E";

function esc(str){
  return String(str == null ? "" : str)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

function fmtPrice(n){
  const num = Number(n) || 0;
  return "Rs." + num.toLocaleString("en-IN");
}

function calcEmi(price, downPct = 0.2, months = 24, rateAnnual = 12){
  const p = Math.max(0, (Number(price) || 0) * (1 - downPct));
  const r = rateAnnual / 12 / 100;
  if (p <= 0 || months <= 0) return 0;
  return Math.round(p * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1));
}

function showToast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(window._tt);
  window._tt = setTimeout(() => { t.style.display = "none"; }, 2800);
}

function openModal(id){ document.getElementById(id).classList.add("open"); }
function closeModal(id){ document.getElementById(id).classList.remove("open"); }
function backdropClose(e, id){ if (e.target.id === id) closeModal(id); }

function toggleMobileFilters(){
  document.getElementById("filterSidebar").classList.toggle("mobile-open");
}

function applySiteSettings(){
  document.title = site.shopName + " - Used Bikes, Scooters & Cars in " + site.city;
  const parts = String(site.shopName || "MN BIKE HUB").split(" ");
  const first = parts[0] || "MN";
  const rest = parts.slice(1).join(" ");
  const lTxt = (site.logoText || first.slice(0, 2) || "MN").toUpperCase();
  const lEl = document.getElementById("logoBadge");
  if (site.logoImg) {
    lEl.innerHTML = '<img src="' + esc(site.logoImg) + '" alt="Logo" onerror="this.parentElement.textContent=\\'' + esc(lTxt) + '\\'">';
  } else {
    lEl.textContent = lTxt;
  }
  document.getElementById("headerShopName").innerHTML = esc(first) + (rest ? " <span>" + esc(rest) + "</span>" : "");
  document.getElementById("headerCity").textContent = site.city || "";
  // Keep the scrolling English + Assamese Happy New Year 2027 marquee intact
  // document.getElementById("topbarText").textContent = site.topbarText || "";
  document.getElementById("heroTitle").textContent = site.heroTitle || "";
  document.getElementById("heroSub").textContent = site.heroSub || "";
  document.getElementById("offerTitle").textContent = site.offerTitle || "";
  document.getElementById("offerText").textContent = site.offerText || "";
  document.getElementById("offerPill").textContent = site.offerTitle || "Special Offer";
  document.getElementById("footerShopName").textContent = site.shopName || "";
  document.getElementById("footerTagline").textContent = site.tagline || "";
  document.getElementById("footerAddress").textContent = site.address || "";
  const waDigits = String(site.whatsapp || site.phone || "918876819857").replace(/\\D/g, "");
  const waHrefDigits = waDigits.length === 10 ? "91" + waDigits : waDigits;
  const waDisplay = waDigits.length === 12 && waDigits.startsWith("91") ? waDigits.slice(2) : (site.phone || waDigits);
  const waLink = document.getElementById("footerWaLink");
  if (waLink) waLink.href = "https://wa.me/" + waHrefDigits;
  const waNum = document.getElementById("footerWaNum");
  if (waNum) waNum.textContent = waDisplay;
  const emailLink = document.getElementById("footerEmailLink");
  if (emailLink) {
    const emailVal = String(site.email || "").trim();
    emailLink.textContent = emailVal;
    emailLink.href = emailVal ? "mailto:" + emailVal : "#";
    if (emailLink.parentElement) emailLink.parentElement.style.display = emailVal ? "" : "none";
  }
  const copyShop = esc(site.shopName || "MN BIKE HUB");
  const copyCity = esc(site.city || "");
  document.getElementById("footerCopy").innerHTML = "Copyright &copy; 2021 <strong>" + copyShop + "</strong>" + (copyCity ? " &bull; " + copyCity : "") + ". All Rights Reserved.";
  document.getElementById("payUpiId").textContent = site.upi || "";
  document.getElementById("upiText").textContent = site.upi || "";
  document.getElementById("upiLink").href = "upi://pay?pa=" + encodeURIComponent(site.upi || "") + "&pn=" + encodeURIComponent(site.shopName || "MN BIKE HUB") + "&cu=INR";
}

async function initData(){
  try {
    const [sRes, pRes] = await Promise.all([fetch("/api/settings"), fetch("/api/products")]);
    if (sRes.ok) {
      const s = await sRes.json();
      site = { ...site, ...s };
      applySiteSettings();
    }
    if (pRes.ok) {
      products = await pRes.json();
      populateBrandFilter();
      applyFilters();
      if (adminPass) renderAdminVehicles();
    }
  } catch (e) {
    document.getElementById("resultsCount").textContent = "Failed to load inventory";
  }
}

function populateBrandFilter(){
  const sel = document.getElementById("filterBrand");
  const cur = sel.value;
  const brands = [...new Set(products.map(p => (p.brand || "").trim()).filter(Boolean))].sort();
  sel.innerHTML = '<option value="all">All Brands</option>' + brands.map(b => '<option value="' + esc(b) + '">' + esc(b) + '</option>').join("");
  if (brands.includes(cur)) sel.value = cur;
}

function setCategory(cat){
  currentCat = cat;
  document.querySelectorAll("#catTabs .cat-tab").forEach(el => el.classList.toggle("active", el.dataset.cat === cat));
  document.querySelectorAll("#filterCatChips .fchip").forEach(el => el.classList.toggle("active", el.dataset.val === cat));
  applyFilters();
}

function clearFilters(){
  document.getElementById("searchInput").value = "";
  syncSearchPh();
  document.getElementById("filterBudget").value = "all";
  document.getElementById("filterBrand").value = "all";
  document.getElementById("filterYear").value = "all";
  document.getElementById("filterFuel").value = "all";
  document.getElementById("filterOwner").value = "all";
  document.getElementById("sortSelect").value = "newest";
  setCategory("all");
}

function resetHome(){
  clearFilters();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function applyFilters(){
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const budget = document.getElementById("filterBudget").value;
  const brand = document.getElementById("filterBrand").value;
  const yearF = document.getElementById("filterYear").value;
  const fuel = document.getElementById("filterFuel").value;
  const owner = document.getElementById("filterOwner").value;
  const sort = document.getElementById("sortSelect").value;

  let list = products.filter(p => {
    if (currentCat !== "all" && p.cat !== currentCat) return false;
    if (q) {
      const hay = (p.name + " " + p.brand + " " + p.desc + " " + p.loc + " " + p.cat + " " + p.year).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (budget !== "all") {
      const [min, max] = budget.split("-").map(Number);
      if (p.price < min || p.price > max) return false;
    }
    if (brand !== "all" && (p.brand || "") !== brand) return false;
    if (yearF !== "all") {
      const y = Number(p.year) || 0;
      if (yearF === "2022+" && y < 2022) return false;
      if (yearF === "2019-2021" && (y < 2019 || y > 2021)) return false;
      if (yearF === "0-2018" && (y === 0 || y > 2018)) return false;
    }
    if (fuel !== "all" && (p.fuel || "") !== fuel) return false;
    if (owner !== "all" && (p.owner || "") !== owner) return false;
    return true;
  });

  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "year-desc") list.sort((a, b) => (b.year || 0) - (a.year || 0));
  else if (sort === "km-asc") list.sort((a, b) => (a.km || 0) - (b.km || 0));

  renderGrid(list);
}

function renderGrid(list){
  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const count = document.getElementById("resultsCount");
  const label = currentCat === "all" ? "Vehicles" : (currentCat === "bike" ? "Bikes" : currentCat === "scooty" ? "Scooters" : "Cars");
  count.innerHTML = list.length + " Used " + label + "<span>in " + esc(site.city) + "</span>";

  if (!list.length) {
    grid.innerHTML = "";
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";

  grid.innerHTML = list.map(p => {
    const off = p.oldP > p.price && p.price > 0 ? Math.round(((p.oldP - p.price) / p.oldP) * 100) : 0;
    const isSold = p.status === "Sold";
    const emi = calcEmi(p.price);
    const title = (p.year ? p.year + " " : "") + p.name;
    const img = p.photo || FALLBACK_IMG;
    const specs = [];
    if (p.km > 0) specs.push(p.km.toLocaleString("en-IN") + " km");
    if (p.fuel) specs.push(p.fuel);
    if (p.owner) specs.push(p.owner);
    if (p.trans) specs.push(p.trans);

    return '<article class="vcard">' +
      '<div class="vimg-wrap" onclick="openDetail(\\'' + esc(p.id) + '\\')">' +
        '<img src="' + esc(img) + '" alt="' + esc(title) + '" loading="lazy" onerror="this.src=FALLBACK_IMG">' +
        '<div class="vbadges">' +
          (isSold ? '<span class="vbadge sold">SOLD OUT</span>' : (p.verified ? '<span class="vbadge verified">✓ Verified</span>' : '')) +
          (!isSold && off > 0 ? '<span class="vbadge off">' + off + '% OFF</span>' : '') +
        '</div>' +
        '<span class="vcat-pill">' + esc(p.cat) + '</span>' +
        ((Array.isArray(p.photos) && p.photos.length > 1) ? '<span class="vphoto-cnt">📷 ' + p.photos.length + '</span>' : '') +
      '</div>' +
      '<div class="vbody">' +
        '<div class="vtitle" onclick="openDetail(\\'' + esc(p.id) + '\\')">' + esc(title) + '</div>' +
        '<div class="vsub">' + esc(p.desc || (p.brand ? p.brand + " • Well Maintained" : "Well Maintained")) + '</div>' +
        '<div class="vspecs">' + specs.map(s => '<span class="vspec">' + esc(s) + '</span>').join("") + '</div>' +
        '<div class="vprice-row">' +
          '<div class="vprice">' + fmtPrice(p.price) + (p.oldP > p.price ? ' <s>' + fmtPrice(p.oldP) + '</s>' : '') + '</div>' +
          (emi > 0 ? '<div class="vemi">EMI ~' + fmtPrice(emi) + '/mo</div>' : '') +
        '</div>' +
        '<div class="vloc">📍 ' + esc(p.loc || site.city) + '</div>' +
        '<div class="vactions">' +
          '<button class="vbtn" onclick="openDetail(\\'' + esc(p.id) + '\\')">View Details</button>' +
          '<button class="vbtn buy" ' + (isSold ? 'disabled' : '') + ' onclick="buyNowById(\\'' + esc(p.id) + '\\')">' + (isSold ? 'Sold' : 'Book / Buy') + '</button>' +
          '<button class="vbtn ex" onclick="openExchangeWith(\\'' + esc(p.name) + '\\')">🔄 Exchange With This</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join("");
}

function findProduct(id){ return products.find(p => String(p.id) === String(id)); }

function setDetailImg(idx){
  if (!detailGallery.length) return;
  detailIdx = (idx + detailGallery.length) % detailGallery.length;
  const img = document.getElementById("detailMainImg");
  if (img) img.src = detailGallery[detailIdx];
  const cnt = document.getElementById("detailGalCnt");
  if (cnt) cnt.textContent = (detailIdx + 1) + " / " + detailGallery.length;
  const thumbs = document.querySelectorAll("#detailThumbs img");
  thumbs.forEach(function(el, i){ el.classList.toggle("on", i === detailIdx); });
}

function openDetail(id){
  const p = findProduct(id);
  if (!p) return;
  const title = (p.year ? p.year + " " : "") + p.name;
  const off = p.oldP > p.price && p.price > 0 ? Math.round(((p.oldP - p.price) / p.oldP) * 100) : 0;
  const isSold = p.status === "Sold";
  detailGallery = (Array.isArray(p.photos) && p.photos.length) ? p.photos.slice() : (p.photo ? [p.photo] : [FALLBACK_IMG]);
  detailIdx = 0;
  const multi = detailGallery.length > 1;
  const galHtml =
    '<div class="gal-main">' +
      '<img id="detailMainImg" class="detail-img" src="' + esc(detailGallery[0]) + '" alt="' + esc(title) + '" onerror="this.src=FALLBACK_IMG">' +
      (multi ? '<button type="button" class="gal-nav prev" onclick="setDetailImg(detailIdx-1)">‹</button><button type="button" class="gal-nav next" onclick="setDetailImg(detailIdx+1)">›</button><span id="detailGalCnt" class="gal-cnt">1 / ' + detailGallery.length + '</span>' : '') +
    '</div>' +
    (multi ? '<div id="detailThumbs" class="gal-thumbs">' + detailGallery.map(function(u, i){ return '<img src="' + esc(u) + '" class="' + (i === 0 ? 'on' : '') + '" onclick="setDetailImg(' + i + ')" onerror="this.src=FALLBACK_IMG">'; }).join("") + '</div>' : '');
  document.getElementById("detailTitle").textContent = title;
  document.getElementById("detailBody").innerHTML =
    '<div class="detail-grid">' +
      '<div>' +
        galHtml +
        '<div style="margin-top:12px;font-size:14px;color:#374151;line-height:1.6"><b>Condition &amp; Notes:</b><br>' + esc(p.desc || "Well maintained vehicle, inspect and test ride available at our showroom.") + '</div>' +
      '</div>' +
      '<div>' +
        '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">' +
          '<span style="font-size:28px;font-weight:900">' + fmtPrice(p.price) + '</span>' +
          (p.oldP > p.price ? '<s style="color:var(--muted);font-size:15px">' + fmtPrice(p.oldP) + '</s>' : '') +
          (off > 0 ? '<span class="vbadge off">' + off + '% OFF</span>' : '') +
        '</div>' +
        '<div class="emi-box">' +
          'Estimated EMI: <strong id="emiVal">' + fmtPrice(calcEmi(p.price)) + '/month</strong><br>' +
          '<div style="margin-top:6px;display:flex;align-items:center;gap:8px">' +
            '<span style="font-size:12px">Tenure:</span>' +
            '<select id="emiMonths" onchange="updateDetailEmi(' + p.price + ')" style="padding:4px 8px;border:1px solid #fca5a5;border-radius:6px">' +
              '<option value="12">12 Months</option><option value="24" selected>24 Months</option><option value="36">36 Months</option>' +
            '</select>' +
            '<span style="font-size:11px;color:var(--muted)">(20% down payment approx.)</span>' +
          '</div>' +
        '</div>' +
        '<div class="spec-table">' +
          '<div class="spec-cell"><small>Brand</small><b>' + esc(p.brand || "-") + '</b></div>' +
          '<div class="spec-cell"><small>Model Year</small><b>' + esc(p.year || "-") + '</b></div>' +
          '<div class="spec-cell"><small>KM Driven</small><b>' + (p.km > 0 ? p.km.toLocaleString("en-IN") + " km" : "-") + '</b></div>' +
          '<div class="spec-cell"><small>Fuel Type</small><b>' + esc(p.fuel || "-") + '</b></div>' +
          '<div class="spec-cell"><small>Transmission</small><b>' + esc(p.trans || "-") + '</b></div>' +
          '<div class="spec-cell"><small>Ownership</small><b>' + esc(p.owner || "-") + '</b></div>' +
          '<div class="spec-cell"><small>Location</small><b>' + esc(p.loc || site.city) + '</b></div>' +
          '<div class="spec-cell"><small>Status</small><b>' + esc(p.status || "Available") + '</b></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          '<button class="vbtn" ' + (isSold ? 'disabled' : '') + ' onclick="addCartById(\\'' + esc(p.id) + '\\')">+ Add to Cart</button>' +
          '<button class="vbtn buy" ' + (isSold ? 'disabled' : '') + ' onclick="closeModal(\\'detailModal\\');buyNowById(\\'' + esc(p.id) + '\\')">' + (isSold ? 'Sold Out' : 'Buy Now') + '</button>' +
          '<button class="vbtn ex" onclick="closeModal(\\'detailModal\\');openExchangeWith(\\'' + esc(p.name) + '\\')">🔄 Exchange With This Vehicle</button>' +
          '<button class="vbtn" style="grid-column:1/-1;background:#25d366;color:#fff;border-color:#25d366" onclick="waVehicle(\\'' + esc(title) + '\\',' + p.price + ')">💬 Ask on WhatsApp</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  openModal("detailModal");
}

function updateDetailEmi(price){
  const m = Number(document.getElementById("emiMonths").value) || 24;
  document.getElementById("emiVal").textContent = fmtPrice(calcEmi(price, 0.2, m)) + "/month";
}

function updateCartBadges(){
  document.getElementById("cartCountTop").textContent = cart.length;
  document.getElementById("cartCountFloat").textContent = cart.length;
}

function addCartById(id){
  const p = findProduct(id);
  if (!p) return;
  cart.push({ id: p.id, name: (p.year ? p.year + " " : "") + p.name, price: p.price });
  updateCartBadges();
  showToast(p.name + " added to cart!");
}

function buyNowById(id){
  const p = findProduct(id);
  if (!p) return;
  cart = [{ id: p.id, name: (p.year ? p.year + " " : "") + p.name, price: p.price }];
  updateCartBadges();
  openCheckout();
}

function removeCartItem(idx){
  cart.splice(idx, 1);
  updateCartBadges();
  renderCart();
}

function renderCart(){
  const box = document.getElementById("cartItemsList");
  if (!cart.length) {
    box.innerHTML = '<div style="text-align:center;color:var(--muted);padding:16px">Your cart is empty. Add a vehicle first.</div>';
    document.getElementById("cartTotal").textContent = "Rs.0";
    return;
  }
  let total = 0;
  box.innerHTML = cart.map((c, i) => {
    total += Number(c.price) || 0;
    return '<div class="cart-item"><div><b>' + esc(c.name) + '</b><br><small style="color:var(--muted)">' + fmtPrice(c.price) + '</small></div><button class="cart-rm" onclick="removeCartItem(' + i + ')">Remove</button></div>';
  }).join("");
  document.getElementById("cartTotal").textContent = fmtPrice(total);
}

function openCheckout(){
  renderCart();
  openModal("checkoutModal");
}

function setPay(v){
  payMethod = v;
  document.getElementById("payCOD").classList.toggle("active", v === "COD");
  document.getElementById("payUPI").classList.toggle("active", v === "UPI Advance");
  document.getElementById("upiBox").style.display = v === "UPI Advance" ? "block" : "none";
}

function placeOrder(){
  if (!cart.length) { showToast("Add a vehicle first!"); return; }
  const n = document.getElementById("cname").value.trim();
  const ph = document.getElementById("cphone").value.trim();
  const ad = document.getElementById("caddr").value.trim();
  const pin = document.getElementById("cpin").value.trim();
  const city = document.getElementById("ccity").value.trim();
  if (!n || !ph || !ad) { alert("Please enter Name, Phone & Address."); return; }
  const total = cart.reduce((s, c) => s + (Number(c.price) || 0), 0);
  const msg = "NEW BOOKING - " + site.shopName + "\\n" +
    "Vehicle: " + cart.map(c => c.name + " (" + fmtPrice(c.price) + ")").join(", ") + "\\n" +
    "Total: " + fmtPrice(total) + "\\n" +
    "Name: " + n + "\\nPhone: " + ph + "\\nAddress: " + ad +
    (pin ? "\\nPin: " + pin : "") + (city ? "\\nCity: " + city : "") +
    "\\nPayment: " + payMethod;
  window.open("https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
  closeModal("checkoutModal");
  showToast("Order opened on WhatsApp!");
}

function openWhatsApp(){
  window.open("https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent("Hi " + site.shopName + ", I want details about used vehicles."), "_blank");
}

function waVehicle(title, price){
  const msg = "Hi " + site.shopName + ", I am interested in: " + title + " (" + fmtPrice(price) + "). Is it available?";
  window.open("https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
}

/* Photo compression helper (keeps KV fast & small) */
function compressImage(file, maxW = 900, quality = 0.72){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = e => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handlePhotoPick(input, previewId, statusId, target){
  const f = input.files[0];
  if (!f) return;
  const st = document.getElementById(statusId);
  st.textContent = "Compressing photo...";
  try {
    const dataUrl = await compressImage(f, 900, 0.72);
    const kb = Math.round((dataUrl.length * 0.75) / 1024);
    if (target === "veh") vehPhotoData = dataUrl;
    else exPhotoData = dataUrl;
    const img = document.getElementById(previewId);
    img.src = dataUrl;
    img.style.display = "block";
    st.textContent = "✅ Photo ready (" + kb + " KB)";
  } catch (err) {
    st.textContent = "Could not process image.";
  }
}

function previewUrlPhoto(){
  const url = document.getElementById("vPhotoUrl").value.trim();
  const img = document.getElementById("vPreview");
  const st = document.getElementById("vPhotoStatus");
  if (url && /^https?:\\/\\//i.test(url)) {
    vehPhotoData = "";
    img.src = url;
    img.style.display = "block";
    st.textContent = "Using photo URL";
  }
}

/* Exchange */
function openExchange(){ openModal("exchangeModal"); }
function openExchangeWith(name){
  document.getElementById("exWant").value = name || "";
  openModal("exchangeModal");
}

async function submitExchange(){
  const name = document.getElementById("exName").value.trim();
  const phone = document.getElementById("exPhone").value.trim();
  const oldBike = document.getElementById("exOldBike").value.trim();
  const model = document.getElementById("exModel").value.trim();
  const cond = document.getElementById("exCond").value;
  const want = document.getElementById("exWant").value.trim();
  const msg2 = document.getElementById("exMsg").value.trim();
  if (!name || !phone || !oldBike) { alert("Please enter Name, Phone & Old Vehicle Name."); return; }
  if (!exPhotoData) { alert("Please upload a photo of your old vehicle."); return; }
  try {
    const res = await fetch("/api/exchange", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: String(Date.now()), name, phone, oldBike, model, cond, want, msg: msg2, photo: exPhotoData, date: new Date().toLocaleString("en-IN") })
    });
    if (!res.ok) throw new Error("Failed");
    const waMsg = "NEW EXCHANGE REQUEST\\nName: " + name + "\\nPhone: " + phone + "\\nOld Vehicle: " + oldBike + " " + model + "\\nCondition: " + cond + (want ? "\\nWants: " + want : "") + (msg2 ? "\\nNote: " + msg2 : "");
    window.open("https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(waMsg), "_blank");
    closeModal("exchangeModal");
    showToast("Exchange request submitted!");
  } catch (e) {
    alert("Could not save exchange request. Please try again.");
  }
}

/* Admin Panel */
function openAdmin(){
  openModal("adminModal");
  if (adminPass) {
    showAdminDash();
  } else {
    document.getElementById("adminLoginView").style.display = "block";
    document.getElementById("adminDashView").style.display = "none";
    document.getElementById("adminLogoutBtn").style.display = "none";
  }
}

async function adminLogin(){
  const pass = document.getElementById("adminPassInput").value;
  if (!pass) { alert("Enter password"); return; }
  try {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "X-Admin-Password": pass }
    });
    if (!res.ok) { alert("Wrong password!"); return; }
    adminPass = pass;
    sessionStorage.setItem("mn_admin_pass", pass);
    document.getElementById("adminPassInput").value = "";
    showAdminDash();
    showToast("Admin login successful!");
  } catch (e) {
    alert("Login failed. Try again.");
  }
}

function adminLogout(){
  adminPass = "";
  sessionStorage.removeItem("mn_admin_pass");
  document.getElementById("adminLoginView").style.display = "block";
  document.getElementById("adminDashView").style.display = "none";
  document.getElementById("adminLogoutBtn").style.display = "none";
}

function showAdminDash(){
  document.getElementById("adminLoginView").style.display = "none";
  document.getElementById("adminDashView").style.display = "block";
  document.getElementById("adminLogoutBtn").style.display = "inline-block";
  fillSettingsForm();
  renderAdminVehicles();
  loadAdminExchanges();
}

function switchAdminTab(tab){
  document.querySelectorAll(".atab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.getElementById("tab-vehicles").style.display = tab === "vehicles" ? "block" : "none";
  document.getElementById("tab-settings").style.display = tab === "settings" ? "block" : "none";
  document.getElementById("tab-exchanges").style.display = tab === "exchanges" ? "block" : "none";
  document.getElementById("tab-reviews").style.display = tab === "reviews" ? "block" : "none";
  if (tab === "exchanges") loadAdminExchanges();
  if (tab === "reviews") loadAdminReviews();
}

function renderAdminVehicles(){
  document.getElementById("adminVehCount").textContent = products.length;
  const box = document.getElementById("adminVehList");
  if (!products.length) {
    box.innerHTML = '<div style="color:var(--muted);padding:12px">No vehicles yet. Add your first vehicle above!</div>';
    return;
  }
  box.innerHTML = products.map(p =>
    '<div class="arow">' +
      '<img src="' + esc(p.photo || FALLBACK_IMG) + '" alt="" onerror="this.src=FALLBACK_IMG">' +
      '<div class="arow-info">' +
        '<b>' + esc((p.year ? p.year + " " : "") + p.name) + '</b>' +
        '<small>' + fmtPrice(p.price) + ' • ' + esc(p.cat) + ' • ' + esc(p.status || "Available") + (p.km ? ' • ' + p.km.toLocaleString("en-IN") + ' km' : '') + '</small>' +
      '</div>' +
      '<div class="arow-btns">' +
        '<button class="abtn edit" onclick="editVehicle(\\'' + esc(p.id) + '\\')">Edit</button>' +
        '<button class="abtn del" onclick="deleteVehicle(\\'' + esc(p.id) + '\\')">Delete</button>' +
      '</div>' +
    '</div>'
  ).join("");
}

function renderVehGallery(){
  const box = document.getElementById("vGalleryAdmin");
  const st = document.getElementById("vPhotoStatus");
  if (!box) return;
  if (st) st.textContent = vehPhotos.length + " / 5 photos added" + (vehPhotos.length ? " (first photo is Cover)" : " — select 3–5 photos or add URL");
  box.innerHTML = vehPhotos.map(function(u, i){
    return '<div class="vg-item">' +
      '<img src="' + esc(u) + '" alt="Photo ' + (i + 1) + '" onerror="this.src=FALLBACK_IMG">' +
      '<button type="button" class="vg-x" onclick="removeVehPhoto(' + i + ')" title="Remove">×</button>' +
      (i === 0 ? '<span class="vg-cov">COVER</span>' : '<button type="button" class="vg-mk" onclick="makeVehCover(' + i + ')">Cover</button>') +
    '</div>';
  }).join("");
}

function removeVehPhoto(i){
  vehPhotos.splice(i, 1);
  vehPhotoData = vehPhotos[0] || "";
  renderVehGallery();
}

function makeVehCover(i){
  if (i <= 0 || i >= vehPhotos.length) return;
  const picked = vehPhotos.splice(i, 1)[0];
  vehPhotos.unshift(picked);
  vehPhotoData = vehPhotos[0] || "";
  renderVehGallery();
}

function addVehPhotoUrl(){
  const inp = document.getElementById("vPhotoUrl");
  const url = inp.value.trim();
  if (!url || !/^https?:\\/\\//i.test(url)) { alert("Please paste a valid http/https image URL."); return; }
  if (vehPhotos.length >= 5) { alert("Maximum 5 photos allowed per vehicle."); return; }
  if (!vehPhotos.includes(url)) vehPhotos.push(url);
  vehPhotoData = vehPhotos[0] || "";
  inp.value = "";
  renderVehGallery();
}

async function handleMultiVehPhotos(input){
  const files = Array.from(input.files || []);
  if (!files.length) return;
  const st = document.getElementById("vPhotoStatus");
  const slots = 5 - vehPhotos.length;
  if (slots <= 0) {
    alert("Maximum 5 photos already added. Remove one to add another.");
    input.value = "";
    return;
  }
  const batch = files.slice(0, slots);
  st.textContent = "Compressing " + batch.length + " photo(s)...";
  for (let i = 0; i < batch.length; i++) {
    try {
      const dataUrl = await compressImage(batch[i], 880, 0.68);
      vehPhotos.push(dataUrl);
    } catch (e) {}
  }
  if (files.length > slots) showToast("Max 5 photos kept per vehicle.");
  vehPhotoData = vehPhotos[0] || "";
  input.value = "";
  renderVehGallery();
}

function renderLogoPrev(){
  const prev = document.getElementById("sLogoPrev");
  const txt = (document.getElementById("sLogoText")?.value || site.logoText || "MN").trim().toUpperCase();
  if (!prev) return;
  if (logoDraft) {
    prev.innerHTML = '<img src="' + esc(logoDraft) + '" alt="Logo" onerror="this.parentElement.textContent=\\'' + esc(txt) + '\\'">';
  } else {
    prev.textContent = txt || "MN";
  }
}

async function handleLogoPick(input){
  const f = input.files[0];
  if (!f) return;
  const st = document.getElementById("sLogoStatus");
  if (st) st.textContent = "Compressing logo...";
  try {
    const dataUrl = await compressImage(f, 300, 0.82);
    logoDraft = dataUrl;
    document.getElementById("sLogoUrl").value = "";
    renderLogoPrev();
    if (st) st.textContent = "✅ Logo ready — click Save Website Settings!";
  } catch (e) {
    if (st) st.textContent = "Could not process logo image.";
  }
}

function handleLogoUrl(){
  const url = document.getElementById("sLogoUrl").value.trim();
  const st = document.getElementById("sLogoStatus");
  if (url && /^https?:\\/\\//i.test(url)) {
    logoDraft = url;
    renderLogoPrev();
    if (st) st.textContent = "Using logo image URL — click Save!";
  }
}

function clearLogoPhoto(){
  logoDraft = "";
  const fu = document.getElementById("sLogoFile");
  const uu = document.getElementById("sLogoUrl");
  if (fu) fu.value = "";
  if (uu) uu.value = "";
  renderLogoPrev();
  const st = document.getElementById("sLogoStatus");
  if (st) st.textContent = "Photo removed (using short text). Click Save!";
}

function resetVehForm(){
  document.getElementById("editVehId").value = "";
  document.getElementById("vehFormHeading").textContent = "➕ Add New Vehicle";
  document.getElementById("saveVehBtn").textContent = "✅ Save Vehicle";
  document.getElementById("cancelEditBtn").style.display = "none";
  ["vName","vBrand","vYear","vPrice","vOldP","vKm","vLoc","vDesc","vPhotoUrl"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("vCat").value = "bike";
  document.getElementById("vFuel").value = "Petrol";
  document.getElementById("vTrans").value = "Manual";
  document.getElementById("vOwner").value = "1st Owner";
  document.getElementById("vStatus").value = "Available";
  document.getElementById("vVerified").checked = true;
  document.getElementById("vPhotoFile").value = "";
  vehPhotoData = "";
  vehPhotos = [];
  renderVehGallery();
}

function editVehicle(id){
  const p = findProduct(id);
  if (!p) return;
  document.getElementById("editVehId").value = p.id;
  document.getElementById("vehFormHeading").textContent = "✏️ Edit Vehicle: " + p.name;
  document.getElementById("saveVehBtn").textContent = "💾 Update Vehicle";
  document.getElementById("cancelEditBtn").style.display = "inline-block";
  document.getElementById("vName").value = p.name || "";
  document.getElementById("vBrand").value = p.brand || "";
  document.getElementById("vCat").value = p.cat || "bike";
  document.getElementById("vYear").value = p.year || "";
  document.getElementById("vPrice").value = p.price || "";
  document.getElementById("vOldP").value = p.oldP || "";
  document.getElementById("vKm").value = p.km || "";
  document.getElementById("vFuel").value = p.fuel || "Petrol";
  document.getElementById("vTrans").value = p.trans || "Manual";
  document.getElementById("vOwner").value = p.owner || "1st Owner";
  document.getElementById("vLoc").value = p.loc || site.city;
  document.getElementById("vStatus").value = p.status || "Available";
  document.getElementById("vDesc").value = p.desc || "";
  document.getElementById("vVerified").checked = p.verified !== false;
  document.getElementById("vPhotoFile").value = "";
  document.getElementById("vPhotoUrl").value = "";
  vehPhotos = (Array.isArray(p.photos) && p.photos.length) ? p.photos.slice(0, 5) : (p.photo ? [p.photo] : []);
  vehPhotoData = vehPhotos[0] || "";
  renderVehGallery();
  document.getElementById("adminModal").querySelector(".modal").scrollTo({ top: 0, behavior: "smooth" });
}

async function saveVehicle(){
  const id = document.getElementById("editVehId").value;
  const name = document.getElementById("vName").value.trim();
  const price = Number(document.getElementById("vPrice").value) || 0;
  const pendingUrl = document.getElementById("vPhotoUrl").value.trim();
  if (pendingUrl && /^https?:\\/\\//i.test(pendingUrl) && vehPhotos.length < 5 && !vehPhotos.includes(pendingUrl)) {
    vehPhotos.push(pendingUrl);
  }
  const photo = vehPhotos[0] || "";
  if (!name || !price) { alert("Please enter Vehicle Name and Selling Price."); return; }

  const payload = {
    id: id || String(Date.now()),
    name,
    brand: document.getElementById("vBrand").value.trim(),
    cat: document.getElementById("vCat").value,
    year: Number(document.getElementById("vYear").value) || 0,
    price,
    oldP: Number(document.getElementById("vOldP").value) || 0,
    km: Number(document.getElementById("vKm").value) || 0,
    fuel: document.getElementById("vFuel").value,
    trans: document.getElementById("vTrans").value,
    owner: document.getElementById("vOwner").value,
    loc: document.getElementById("vLoc").value.trim() || site.city,
    status: document.getElementById("vStatus").value,
    desc: document.getElementById("vDesc").value.trim(),
    verified: document.getElementById("vVerified").checked,
    photo,
    photos: vehPhotos.slice(0, 5)
  };

  const btn = document.getElementById("saveVehBtn");
  btn.disabled = true;
  btn.textContent = "Saving...";
  try {
    const res = await fetch("/api/products", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
      body: JSON.stringify(payload)
    });
    if (res.status === 401) { adminLogout(); alert("Session expired. Login again."); return; }
    if (!res.ok) throw new Error("Save failed");
    await initData();
    resetVehForm();
    showToast(id ? "Vehicle updated!" : "Vehicle added!");
  } catch (e) {
    alert("Could not save vehicle.");
  } finally {
    btn.disabled = false;
    btn.textContent = document.getElementById("editVehId").value ? "💾 Update Vehicle" : "✅ Save Vehicle";
  }
}

async function deleteVehicle(id){
  if (!confirm("Delete this vehicle permanently?")) return;
  try {
    const res = await fetch("/api/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
      body: JSON.stringify({ id })
    });
    if (res.status === 401) { adminLogout(); return; }
    if (!res.ok) throw new Error("Delete failed");
    await initData();
    showToast("Vehicle deleted.");
  } catch (e) {
    alert("Failed to delete vehicle.");
  }
}

function fillSettingsForm(){
  document.getElementById("sShopName").value = site.shopName || "";
  document.getElementById("sCity").value = site.city || "";
  document.getElementById("sTagline").value = site.tagline || "";
  document.getElementById("sAddress").value = site.address || "";
  document.getElementById("sPhone").value = site.phone || "";
  document.getElementById("sWhatsapp").value = site.whatsapp || "";
  document.getElementById("sEmail").value = site.email || "";
  document.getElementById("sUpi").value = site.upi || "";
  document.getElementById("sTopbar").value = site.topbarText || "";
  document.getElementById("sHeroTitle").value = site.heroTitle || "";
  document.getElementById("sHeroSub").value = site.heroSub || "";
  document.getElementById("sOfferTitle").value = site.offerTitle || "";
  document.getElementById("sOfferText").value = site.offerText || "";
  document.getElementById("sWheelPrizes").value = site.wheelPrizes || "";
  document.getElementById("sLogoText").value = site.logoText || "MN";
  logoDraft = site.logoImg || "";
  document.getElementById("sLogoUrl").value = (logoDraft && !logoDraft.startsWith("data:")) ? logoDraft : "";
  document.getElementById("sLogoFile").value = "";
  renderLogoPrev();
  document.getElementById("sNewPass").value = "";
}

async function saveSettings(){
  const newPass = document.getElementById("sNewPass").value.trim();
  const payload = {
    shopName: document.getElementById("sShopName").value.trim(),
    city: document.getElementById("sCity").value.trim(),
    tagline: document.getElementById("sTagline").value.trim(),
    address: document.getElementById("sAddress").value.trim(),
    phone: document.getElementById("sPhone").value.trim(),
    whatsapp: document.getElementById("sWhatsapp").value.trim(),
    email: document.getElementById("sEmail").value.trim(),
    upi: document.getElementById("sUpi").value.trim(),
    topbarText: document.getElementById("sTopbar").value.trim(),
    heroTitle: document.getElementById("sHeroTitle").value.trim(),
    heroSub: document.getElementById("sHeroSub").value.trim(),
    offerTitle: document.getElementById("sOfferTitle").value.trim(),
    offerText: document.getElementById("sOfferText").value.trim(),
    wheelPrizes: document.getElementById("sWheelPrizes").value.trim(),
    logoText: (document.getElementById("sLogoText").value.trim() || "MN").toUpperCase(),
    logoImg: logoDraft
  };
  if (newPass) payload.adminPass = newPass;

  try {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
      body: JSON.stringify(payload)
    });
    if (res.status === 401) { adminLogout(); return; }
    if (!res.ok) throw new Error("Failed");
    if (newPass) {
      adminPass = newPass;
      sessionStorage.setItem("mn_admin_pass", newPass);
    }
    const data = await res.json();
    site = { ...site, ...(data.settings || payload) };
    applySiteSettings();
    document.getElementById("sNewPass").value = "";
    showToast("Website settings saved!");
  } catch (e) {
    alert("Failed to save settings.");
  }
}

async function loadAdminExchanges(){
  const box = document.getElementById("adminExList");
  box.innerHTML = '<div style="color:var(--muted);padding:12px">Loading exchange requests...</div>';
  try {
    const res = await fetch("/api/exchange", { headers: { "X-Admin-Password": adminPass } });
    if (res.status === 401) { adminLogout(); return; }
    const list = await res.json();
    if (!list.length) {
      box.innerHTML = '<div style="color:var(--muted);padding:12px">No exchange requests yet.</div>';
      return;
    }
    box.innerHTML = list.map(e =>
      '<div class="arow" style="align-items:flex-start">' +
        '<img src="' + esc(e.photo || FALLBACK_IMG) + '" alt="" style="width:110px;height:80px">' +
        '<div class="arow-info">' +
          '<b>' + esc(e.name) + ' • ' + esc(e.phone) + '</b>' +
          '<small>Old: ' + esc(e.oldBike) + ' (' + esc(e.model) + ') • ' + esc(e.cond) + '</small><br>' +
          (e.want ? '<small>Wants: ' + esc(e.want) + '</small><br>' : '') +
          (e.msg ? '<small>Note: ' + esc(e.msg) + '</small><br>' : '') +
          '<small>' + esc(e.date || "") + '</small>' +
        '</div>' +
        '<div class="arow-btns" style="flex-direction:column">' +
          '<a class="abtn edit" href="https://wa.me/' + esc(String(e.phone || "").replace(/\\D/g,"").length === 10 ? "91" + String(e.phone).replace(/\\D/g,"") : String(e.phone || "").replace(/\\D/g,"")) + '" target="_blank">WhatsApp</a>' +
          (e.id ? '<button class="abtn del" onclick="deleteExchange(\\'' + esc(e.id) + '\\')">Delete</button>' : '') +
        '</div>' +
      '</div>'
    ).join("");
  } catch (e) {
    box.innerHTML = '<div style="color:var(--accent);padding:12px">Failed to load exchange requests.</div>';
  }
}

async function deleteExchange(id){
  if (!confirm("Delete this exchange request?")) return;
  const res = await fetch("/api/exchange", {
    method: "DELETE",
    headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
    body: JSON.stringify({ id })
  });
  if (res.ok) { loadAdminExchanges(); showToast("Exchange request deleted."); }
}

const searchPhList = [
  "Search Bikes... 🏍️",
  "Search Scooty... 🛵",
  "Search Cars... 🚗",
  "Search Classic 350... 🏍️",
  "Search Activa 6G... 🛵",
  "Search Alto / Swift... 🚗"
];
let searchPhIdx = 0;
function syncSearchPh(){
  const inp = document.getElementById("searchInput");
  const ph = document.getElementById("phRot");
  if (!inp || !ph) return;
  const hide = inp.value.length > 0 || document.activeElement === inp;
  ph.classList.toggle("hide", hide);
}
function startSearchPh(){
  const ph = document.getElementById("phRot");
  if (!ph) return;
  setInterval(function(){
    const inp = document.getElementById("searchInput");
    if (!inp || inp.value.length > 0 || document.activeElement === inp) return;
    ph.classList.add("out");
    setTimeout(function(){
      searchPhIdx = (searchPhIdx + 1) % searchPhList.length;
      ph.textContent = searchPhList[searchPhIdx];
      ph.classList.remove("out");
      ph.classList.add("in");
      void ph.offsetWidth;
      ph.classList.remove("in");
    }, 320);
  }, 2200);
}
startSearchPh();

let ny27Raf = null;
let ny27Running = false;
let ny27Timer = null;
function closeNy2027(){
  ny27Running = false;
  if (ny27Timer) { clearTimeout(ny27Timer); ny27Timer = null; }
  if (ny27Raf) { cancelAnimationFrame(ny27Raf); ny27Raf = null; }
  const ov = document.getElementById("ny27Overlay");
  if (ov) ov.classList.add("ny27-hide");
  document.body.style.overflow = "";
}
function startNy2027(){
  const ov = document.getElementById("ny27Overlay");
  const cv = document.getElementById("ny27Canvas");
  if (!ov || !cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  document.body.style.overflow = "hidden";
  ny27Running = true;
  ny27Timer = setTimeout(closeNy2027, 4500);

  let W = 0, H = 0, dpr = 1;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.floor(W * dpr);
    cv.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", function(){ if (ny27Running) resize(); });

  const fwColors = ["#fbbf24","#fef08a","#f97316","#ef4444","#ec4899","#22d3ee","#4ade80","#ffffff","#a78bfa"];
  const cfColors = ["#fbbf24","#ef4444","#22d3ee","#4ade80","#f472b6","#fb923c","#ffffff","#c084fc"];
  const rockets = [];
  const sparks = [];
  const anarSparks = [];
  const confetti = [];

  const cfCount = Math.min(85, Math.max(40, Math.floor(W / 14)));
  for (let i = 0; i < cfCount; i++) {
    confetti.push({
      x: Math.random() * W,
      y: Math.random() * H,
      w: 5 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      vy: 1.2 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.8,
      ang: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.14,
      sway: Math.random() * Math.PI * 2,
      col: cfColors[i % cfColors.length]
    });
  }

  function spawnBurst(x, y, baseCol, count){
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const sp = 1.6 + Math.random() * 4.8;
      const c = Math.random() < 0.25 ? "#fef08a" : (Math.random() < 0.18 ? "#ffffff" : baseCol);
      sparks.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.016,
        size: 1.6 + Math.random() * 2.2,
        col: c,
        grav: 0.055 + Math.random() * 0.025
      });
    }
  }

  function launchRocket(){
    const tx = W * (0.1 + Math.random() * 0.8);
    const ty = H * (0.12 + Math.random() * 0.34);
    rockets.push({
      x: tx + (Math.random() - 0.5) * 80,
      y: H + 8,
      vx: (tx - (tx + (Math.random() - 0.5) * 40)) * 0.012,
      vy: -(9.5 + Math.random() * 4.2),
      ty: ty,
      col: fwColors[Math.floor(Math.random() * fwColors.length)]
    });
  }

  function emitAnar(cx){
    const perFrame = W < 560 ? 3 : 4;
    for (let i = 0; i < perFrame; i++) {
      const spread = (Math.random() - 0.5) * 0.42;
      const speed = 5.5 + Math.random() * (W < 560 ? 6.2 : 8.5);
      const r = Math.random();
      const col = r < 0.35 ? "#ffffff" : (r < 0.72 ? "#fde047" : (r < 0.9 ? "#fb923c" : "#f97316"));
      anarSparks.push({
        x: cx + (Math.random() - 0.5) * 8,
        y: H - 2,
        vx: Math.sin(spread) * speed,
        vy: -Math.cos(spread) * speed,
        alpha: 1,
        decay: 0.016 + Math.random() * 0.02,
        size: 1.3 + Math.random() * 2.1,
        col: col
      });
    }
  }

  // Opening festive bursts right away
  spawnBurst(W * 0.25, H * 0.26, "#fbbf24", 36);
  spawnBurst(W * 0.75, H * 0.22, "#ef4444", 36);
  spawnBurst(W * 0.5, H * 0.18, "#22d3ee", 32);

  let tick = 0;
  function frame(){
    if (!ny27Running) return;
    tick++;
    ctx.fillStyle = "rgba(6, 7, 20, 0.22)";
    ctx.fillRect(0, 0, W, H);

    // Launch sky rockets & crackers periodically
    if (tick % 32 === 0) launchRocket();
    if (tick % 58 === 0) {
      const cx = W * (0.14 + Math.random() * 0.72);
      const cy = H * (0.12 + Math.random() * 0.42);
      spawnBurst(cx, cy, fwColors[Math.floor(Math.random() * fwColors.length)], W < 560 ? 28 : 42);
    }

    // Rockets rising
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      rk.x += rk.vx;
      rk.y += rk.vy;
      rk.vy += 0.08;
      ctx.beginPath();
      ctx.arc(rk.x, rk.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "#fef08a";
      ctx.fill();
      if (rk.y <= rk.ty || rk.vy >= -0.8) {
        spawnBurst(rk.x, rk.y, rk.col, W < 560 ? 32 : 48);
        rockets.splice(i, 1);
      }
    }

    // Anar fountains (left & right corners)
    const leftAnarX = W < 560 ? W * 0.12 : W * 0.14;
    const rightAnarX = W < 560 ? W * 0.88 : W * 0.86;
    emitAnar(leftAnarX);
    emitAnar(rightAnarX);

    for (let i = anarSparks.length - 1; i >= 0; i--) {
      const p = anarSparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.992;
      p.alpha -= p.decay;
      if (p.alpha <= 0 || p.y > H + 10) { anarSparks.splice(i, 1); continue; }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Firework & cracker sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.975;
      s.vy = s.vy * 0.975 + s.grav;
      s.alpha -= s.decay;
      if (s.alpha <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling confetti
    ctx.globalAlpha = 0.92;
    for (let i = 0; i < confetti.length; i++) {
      const c = confetti[i];
      c.sway += 0.04;
      c.x += c.vx + Math.sin(c.sway) * 0.7;
      c.y += c.vy;
      c.ang += c.spin;
      if (c.y > H + 12) { c.y = -12; c.x = Math.random() * W; }
      if (c.x < -12) c.x = W + 12;
      if (c.x > W + 12) c.x = -12;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.ang);
      ctx.fillStyle = c.col;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ny27Raf = requestAnimationFrame(frame);
  }
  ny27Raf = requestAnimationFrame(frame);
}
/* Theme: Dark / Light Mode */
function applyTheme(t){
  const dark = t === "dark";
  if (dark) document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = dark ? "☀️" : "🌙";
}
function initTheme(){
  let saved = "light";
  try { saved = localStorage.getItem("mn_theme") || "light"; } catch (e) {}
  applyTheme(saved);
}
function toggleTheme(){
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  try { localStorage.setItem("mn_theme", next); } catch (e) {}
  applyTheme(next);
}

/* New Year 2027 Countdown Timer (IST) */
function startNewYearCountdown(){
  const target = Date.parse("2027-01-01T00:00:00+05:30");
  function pad(n){ return String(n).padStart(2, "0"); }
  function tick(){
    const box = document.getElementById("nyCountdown");
    const grid = document.getElementById("cdGrid");
    const head = document.getElementById("cdHeadline");
    if (!box || !grid || !head) return;
    const diff = target - Date.now();
    if (diff <= 0) {
      head.textContent = "Live Now!";
      grid.outerHTML = '<div class="ny-cd-live" id="cdGrid">🎉 Happy New Year 2027! 🎊</div>';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const dEl = document.getElementById("cdDays");
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMins");
    const sEl = document.getElementById("cdSecs");
    if (dEl) dEl.textContent = pad(d);
    if (hEl) hEl.textContent = pad(h);
    if (mEl) mEl.textContent = pad(m);
    if (sEl) sEl.textContent = pad(s);
    head.textContent = d > 0 ? (d + (d === 1 ? " Day Left!" : " Days Left!")) : "Tonight at 12 AM!";
  }
  tick();
  setInterval(tick, 1000);
}

/* Customer Reviews */
let revRating = 5;
function setRevStar(n){
  revRating = n;
  document.querySelectorAll("#revStarPicker .star-btn").forEach(b => {
    b.classList.toggle("on", Number(b.dataset.r) <= n);
  });
}
function openReviewModal(){
  setRevStar(5);
  const codeEl = document.getElementById("revCode");
  const errEl = document.getElementById("revErr");
  if (codeEl) codeEl.value = "";
  if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
  document.getElementById("revName").value = "";
  document.getElementById("revCity").value = "";
  document.getElementById("revVehicle").value = "";
  document.getElementById("revText").value = "";
  openModal("reviewModal");
}
function requestBuyerCodeWa(){
  const msg = "Hi " + site.shopName + ", I purchased a vehicle from your showroom. Please share my Verified Purchase Code so I can write a review.";
  window.open("https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
}
function starsText(n){
  const r = Math.min(5, Math.max(1, Math.round(Number(n) || 5)));
  return "★".repeat(r) + "☆".repeat(5 - r);
}
function renderPublicReviews(list){
  const grid = document.getElementById("reviewsGrid");
  const empty = document.getElementById("reviewsEmpty");
  const avgEl = document.getElementById("revAvg");
  if (!grid || !empty || !avgEl) return;
  if (!Array.isArray(list) || !list.length) {
    grid.innerHTML = "";
    empty.style.display = "block";
    avgEl.style.display = "none";
    return;
  }
  empty.style.display = "none";
  const avg = list.reduce((s, r) => s + (Number(r.rating) || 5), 0) / list.length;
  avgEl.textContent = "★ " + avg.toFixed(1) + " / 5 (" + list.length + ")";
  avgEl.style.display = "inline-flex";
  grid.innerHTML = list.map(r =>
    '<div class="review-card">' +
      '<div class="review-stars">' + starsText(r.rating) + ' <span style="color:#16a34a;font-size:11px;font-weight:800;margin-left:6px">✓ Verified Buyer</span></div>' +
      '<div class="review-text">"' + esc(r.text) + '"</div>' +
      '<div class="review-meta">' +
        '<div><b>' + esc(r.name) + '</b><span>' + esc([r.city, r.date].filter(Boolean).join(" • ")) + '</span></div>' +
        (r.vehicle ? '<span class="review-veh">' + esc(r.vehicle) + '</span>' : '') +
      '</div>' +
    '</div>'
  ).join("");
}
async function loadPublicReviews(){
  try {
    const res = await fetch("/api/reviews");
    if (res.ok) renderPublicReviews(await res.json());
  } catch (e) {}
}
async function submitCustomerReview(){
  const buyerCode = (document.getElementById("revCode").value || "").trim().toUpperCase();
  const name = document.getElementById("revName").value.trim();
  const city = document.getElementById("revCity").value.trim();
  const vehicle = document.getElementById("revVehicle").value.trim();
  const text = document.getElementById("revText").value.trim();
  const errEl = document.getElementById("revErr");
  function showErr(m){
    if (errEl) { errEl.textContent = m; errEl.style.display = "block"; }
    else alert(m);
  }
  if (errEl) errEl.style.display = "none";
  if (!buyerCode) { showErr("Please enter your Verified Purchase Code. Only customers who bought a vehicle can submit a review."); return; }
  if (!name || !text) { showErr("Please enter your name and review."); return; }
  try {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyerCode, name, city, vehicle, text, rating: revRating })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showErr(data.error || "Only verified buyers can submit a review.");
      return;
    }
    closeModal("reviewModal");
    showToast("Thank you! Your verified review will appear after admin approval.");
  } catch (e) {
    showErr("Could not submit review. Please try again.");
  }
}
async function loadBuyerCodes(){
  const box = document.getElementById("adminBuyerCodes");
  if (!box) return;
  try {
    const res = await fetch("/api/buyer-codes", { headers: { "X-Admin-Password": adminPass } });
    if (res.status === 401) { adminLogout(); return; }
    const list = await res.json();
    if (!Array.isArray(list) || !list.length) {
      box.innerHTML = '<div style="color:var(--muted);padding:8px;font-size:12.5px">No Purchase Codes generated yet.</div>';
      return;
    }
    box.innerHTML = list.map(c =>
      '<div class="arow" style="align-items:center">' +
        '<div class="arow-info">' +
          '<b style="letter-spacing:.6px">' + esc(c.code) + (c.used ? ' <span style="color:#6b7280;font-size:11.5px">(Used)</span>' : ' <span style="color:#16a34a;font-size:11.5px">(Available)</span>') + '</b>' +
          '<small>' + esc([c.name, c.phone, c.vehicle, c.date].filter(Boolean).join(" • ") || "Buyer") + '</small>' +
        '</div>' +
        '<div class="arow-btns">' +
          (!c.used ? '<button class="abtn ok" onclick="copyBuyerCode(\\'' + esc(c.code) + '\\')">Copy</button>' : '') +
          (!c.used ? '<button class="abtn" style="background:#dcfce7;color:#15803d;border-color:#bbf7d0" onclick="waBuyerCode(\\'' + esc(c.code) + '\\',\\'' + esc(c.phone || "") + '\\',\\'' + esc(c.name || "") + '\\',\\'' + esc(c.vehicle || "") + '\\')">WhatsApp</button>' : '') +
          '<button class="abtn del" onclick="deleteBuyerCode(\\'' + esc(c.code) + '\\')">Delete</button>' +
        '</div>' +
      '</div>'
    ).join("");
  } catch (e) {
    box.innerHTML = '<div style="color:var(--accent);padding:8px;font-size:12.5px">Failed to load Purchase Codes.</div>';
  }
}
async function generateBuyerCode(){
  const name = document.getElementById("bcName").value.trim();
  const phone = document.getElementById("bcPhone").value.trim();
  const vehicle = document.getElementById("bcVehicle").value.trim();
  const res = await fetch("/api/buyer-codes", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
    body: JSON.stringify({ name, phone, vehicle })
  });
  if (res.status === 401) { adminLogout(); return; }
  if (res.ok) {
    const data = await res.json();
    document.getElementById("bcName").value = "";
    document.getElementById("bcPhone").value = "";
    document.getElementById("bcVehicle").value = "";
    showToast("Code generated: " + (data.item ? data.item.code : ""));
    loadBuyerCodes();
  }
}
function copyBuyerCode(code){
  if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
  showToast("Copied: " + code);
}
function waBuyerCode(code, phone, name, vehicle){
  const digits = String(phone || "").replace(/\\D/g, "");
  const waNum = digits.length === 10 ? ("91" + digits) : digits;
  const msg = "Thank you" + (name ? " " + name : "") + " for purchasing" + (vehicle ? " " + vehicle : " a vehicle") + " from " + site.shopName + "!\\n" +
    "Your one-time Verified Buyer Review Code is: " + code + "\\n" +
    "Please share your honest review on our website!";
  window.open("https://wa.me/" + (waNum || "") + "?text=" + encodeURIComponent(msg), "_blank");
}
async function deleteBuyerCode(code){
  if (!confirm("Delete Purchase Code " + code + "?")) return;
  const res = await fetch("/api/buyer-codes", {
    method: "DELETE",
    headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
    body: JSON.stringify({ code })
  });
  if (res.status === 401) { adminLogout(); return; }
  if (res.ok) {
    showToast("Purchase Code deleted.");
    loadBuyerCodes();
  }
}
async function loadAdminReviews(){
  loadBuyerCodes();
  const box = document.getElementById("adminRevList");
  if (!box) return;
  box.innerHTML = '<div style="color:var(--muted);padding:12px">Loading reviews...</div>';
  try {
    const res = await fetch("/api/reviews?all=1", { headers: { "X-Admin-Password": adminPass } });
    if (res.status === 401) { adminLogout(); return; }
    const list = await res.json();
    if (!list.length) {
      box.innerHTML = '<div style="color:var(--muted);padding:12px">No reviews yet. Add your first verified customer review above!</div>';
      return;
    }
    box.innerHTML = list.map(r =>
      '<div class="arow" style="align-items:flex-start">' +
        '<div class="arow-info">' +
          '<b>' + esc(r.name) + ' • ' + starsText(r.rating) + (r.approved ? ' <span style="color:#16a34a;font-size:11.5px">(Approved)</span>' : ' <span style="color:#d97706;font-size:11.5px">(Pending)</span>') + (r.buyerCode ? ' <span style="color:#2563eb;font-size:11px">[' + esc(r.buyerCode) + ']</span>' : ' <span style="color:#6b7280;font-size:11px">[Admin]</span>') + '</b>' +
          '<small>' + esc(r.text) + '</small><br>' +
          '<small>' + esc([r.vehicle, r.city, r.date].filter(Boolean).join(" • ")) + '</small>' +
        '</div>' +
        '<div class="arow-btns" style="flex-direction:column">' +
          '<button class="abtn ok" onclick="toggleReviewApprove(\\'' + esc(r.id) + '\\',' + (r.approved ? 'false' : 'true') + ')">' + (r.approved ? 'Hide' : 'Approve') + '</button>' +
          '<button class="abtn del" onclick="deleteAdminReview(\\'' + esc(r.id) + '\\')">Delete</button>' +
        '</div>' +
      '</div>'
    ).join("");
  } catch (e) {
    box.innerHTML = '<div style="color:var(--accent);padding:12px">Failed to load reviews.</div>';
  }
}
async function addAdminReview(){
  const name = document.getElementById("arName").value.trim();
  const rating = Number(document.getElementById("arRating").value) || 5;
  const city = document.getElementById("arCity").value.trim();
  const vehicle = document.getElementById("arVehicle").value.trim();
  const text = document.getElementById("arText").value.trim();
  if (!name || !text) { alert("Customer name and review are required."); return; }
  const res = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
    body: JSON.stringify({ name, rating, city, vehicle, text, approved: true })
  });
  if (res.status === 401) { adminLogout(); return; }
  if (res.ok) {
    document.getElementById("arName").value = "";
    document.getElementById("arCity").value = "";
    document.getElementById("arVehicle").value = "";
    document.getElementById("arText").value = "";
    showToast("Review published!");
    loadAdminReviews();
    loadPublicReviews();
  }
}
async function toggleReviewApprove(id, approved){
  const res = await fetch("/api/reviews", {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
    body: JSON.stringify({ id, approved })
  });
  if (res.status === 401) { adminLogout(); return; }
  if (res.ok) {
    showToast(approved ? "Review approved!" : "Review hidden.");
    loadAdminReviews();
    loadPublicReviews();
  }
}
async function deleteAdminReview(id){
  if (!confirm("Delete this review?")) return;
  const res = await fetch("/api/reviews", {
    method: "DELETE",
    headers: { "Content-Type": "application/json", "X-Admin-Password": adminPass },
    body: JSON.stringify({ id })
  });
  if (res.status === 401) { adminLogout(); return; }
  if (res.ok) {
    showToast("Review deleted.");
    loadAdminReviews();
    loadPublicReviews();
  }
}

/* Spin & Win Wheel */
const WHEEL_COLORS = ["#e53935", "#f59e0b", "#16a34a", "#2563eb", "#9333ea", "#ea580c", "#0d9488", "#db2777"];
let wheelAngle = 0;
let wheelSpinning = false;
let wheelWin = null;
function getWheelPrizes(){
  const raw = String(site.wheelPrizes || "").split(",").map(s => s.trim()).filter(Boolean);
  return raw.length >= 2 ? raw.slice(0, 10) : ["Free Helmet", "₹500 Off", "Free 1st Service", "₹1,000 Off", "₹2,000 Exchange Bonus", "Free Polish & Wash"];
}
function drawSpinWheel(ang){
  const cv = document.getElementById("spinCanvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const prizes = getWheelPrizes();
  const n = prizes.length;
  const arc = (Math.PI * 2) / n;
  const cx = cv.width / 2, cy = cv.height / 2, r = cx - 4;
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < n; i++) {
    const start = ang + i * arc;
    const end = start + arc;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    const label = prizes[i].length > 18 ? prizes[i].slice(0, 17) + "…" : prizes[i];
    ctx.fillText(label, r - 18, 6);
    ctx.restore();
  }
}
function showWheelResult(win){
  wheelWin = win;
  const box = document.getElementById("spinResult");
  const btn = document.getElementById("spinBtn");
  if (!box) return;
  document.getElementById("spinWinTitle").textContent = "🎉 You Won: " + win.prize + "!";
  document.getElementById("spinWinText").textContent = "Show or send this offer code on WhatsApp when you buy or exchange a vehicle at " + (site.shopName || "MN BIKE HUB") + ".";
  document.getElementById("spinWinCode").textContent = "CODE: " + win.code;
  box.style.display = "block";
  if (btn) { btn.disabled = true; btn.textContent = "DONE"; }
}
function openSpinWheel(){
  openModal("spinModal");
  drawSpinWheel(wheelAngle);
  try {
    const saved = localStorage.getItem("mn_wheel_win");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.prize && parsed.code) {
        showWheelResult(parsed);
        return;
      }
    }
  } catch (e) {}
  const btn = document.getElementById("spinBtn");
  const res = document.getElementById("spinResult");
  if (btn) { btn.disabled = false; btn.textContent = "SPIN"; }
  if (res) res.style.display = "none";
}
function doSpinWheel(){
  if (wheelSpinning) return;
  try {
    if (localStorage.getItem("mn_wheel_win")) return;
  } catch (e) {}
  const prizes = getWheelPrizes();
  const n = prizes.length;
  const arc = (Math.PI * 2) / n;
  const winIdx = Math.floor(Math.random() * n);
  // Pointer is at top (-PI/2); compute angle so center of winIdx aligns with -PI/2
  const sliceCenter = winIdx * arc + arc / 2;
  const targetMod = (-Math.PI / 2 - sliceCenter) % (Math.PI * 2);
  const currentMod = wheelAngle % (Math.PI * 2);
  let delta = targetMod - currentMod;
  while (delta < 0) delta += Math.PI * 2;
  const totalSpin = Math.PI * 2 * 6 + delta;
  const startAngle = wheelAngle;
  const duration = 4200;
  const t0 = performance.now();
  wheelSpinning = true;
  const btn = document.getElementById("spinBtn");
  if (btn) btn.disabled = true;

  function step(now){
    const p = Math.min(1, (now - t0) / duration);
    const ease = 1 - Math.pow(1 - p, 3);
    wheelAngle = startAngle + totalSpin * ease;
    drawSpinWheel(wheelAngle);
    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      wheelSpinning = false;
      const code = "MNBH-" + (1000 + Math.floor(Math.random() * 9000));
      const win = { prize: prizes[winIdx], code };
      try { localStorage.setItem("mn_wheel_win", JSON.stringify(win)); } catch (e) {}
      showWheelResult(win);
      showToast("🎉 Congratulations! You won " + win.prize + "!");
    }
  }
  requestAnimationFrame(step);
}
function claimWheelOffer(){
  if (!wheelWin) return;
  const msg = "Hi " + (site.shopName || "MN BIKE HUB") + "! I spun the lucky wheel and won: " + wheelWin.prize + "\\nOffer Code: " + wheelWin.code + "\\nPlease share details to claim it.";
  window.open("https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
}

initTheme();
startNewYearCountdown();
startNy2027();

initData();
loadPublicReviews();
</script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      // Auth check
      if (url.pathname === "/api/auth" && request.method === "POST") {
        const ok = await isAuthorized(request, env);
        return ok ? jsonResponse({ ok: true }) : jsonResponse({ error: "Unauthorized" }, 401);
      }

      // Public Settings
      if (url.pathname === "/api/settings" && request.method === "GET") {
        const s = await getSettings(env);
        return jsonResponse(publicSettings(s));
      }

      // Update Settings (admin)
      if (url.pathname === "/api/settings" && request.method === "PUT") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const body = await request.json();
        const current = await getSettings(env);
        const allowed = [
          "shopName", "tagline", "city", "address", "phone", "whatsapp", "email", "upi",
          "topbarText", "heroTitle", "heroSub", "offerTitle", "offerText",
          "logoText", "logoImg", "wheelPrizes"
        ];
        const next = { ...current, contactMigrated2026: true };
        for (const k of allowed) {
          if (typeof body[k] === "string") next[k] = body[k].trim();
        }
        if (typeof body.adminPass === "string" && body.adminPass.trim().length >= 3) {
          next.adminPass = body.adminPass.trim();
        }
        await env.MN_KV.put("settings", JSON.stringify(next));
        return jsonResponse({ ok: true, settings: publicSettings(next) });
      }

      // Products GET (append 50 seed bikes and 15 seed cars ONCE without deleting any existing bike/scooty/car)
      if (url.pathname === "/api/products" && request.method === "GET") {
        let list = (await env.MN_KV.get("products", "json")) || [];
        if (!Array.isArray(list)) list = [];
        const seeded50 = await env.MN_KV.get("seed_50_bikes_v1");
        if (!seeded50) {
          const existingIds = new Set(list.map(p => String(p && p.id)));
          const toAdd = SEED_BIKES_50.filter(b => !existingIds.has(String(b.id)));
          if (toAdd.length) {
            list = [...list, ...toAdd];
            await env.MN_KV.put("products", JSON.stringify(list));
          }
          await env.MN_KV.put("seed_50_bikes_v1", "1");
        }
        const seededCars15 = await env.MN_KV.get("seed_15_cars_v1");
        if (!seededCars15) {
          const existingIds = new Set(list.map(p => String(p && p.id)));
          const toAddCars = SEED_CARS_15.filter(c => !existingIds.has(String(c.id)));
          if (toAddCars.length) {
            list = [...list, ...toAddCars];
            await env.MN_KV.put("products", JSON.stringify(list));
          }
          await env.MN_KV.put("seed_15_cars_v1", "1");
        }
        return jsonResponse(list.map(normalizeProduct));
      }

      // Products POST (create, admin)
      if (url.pathname === "/api/products" && request.method === "POST") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const raw = await request.json();
        const item = normalizeProduct({ ...raw, id: raw.id || String(Date.now()) });
        if (!item.name || !item.price) return jsonResponse({ error: "Name and price are required" }, 400);
        const list = (await env.MN_KV.get("products", "json")) || [];
        list.unshift(item);
        await env.MN_KV.put("products", JSON.stringify(list));
        return jsonResponse({ ok: true, item });
      }

      // Products PUT (edit, admin)
      if (url.pathname === "/api/products" && request.method === "PUT") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const raw = await request.json();
        const item = normalizeProduct(raw);
        if (!item.id || !item.name || !item.price) return jsonResponse({ error: "Invalid product data" }, 400);
        const list = (await env.MN_KV.get("products", "json")) || [];
        const idx = list.findIndex(p => String(p.id) === String(item.id));
        if (idx === -1) return jsonResponse({ error: "Product not found" }, 404);
        list[idx] = item;
        await env.MN_KV.put("products", JSON.stringify(list));
        return jsonResponse({ ok: true, item });
      }

      // Products DELETE (admin)
      if (url.pathname === "/api/products" && request.method === "DELETE") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const { id } = await request.json();
        let list = (await env.MN_KV.get("products", "json")) || [];
        list = list.filter(p => String(p.id) !== String(id));
        await env.MN_KV.put("products", JSON.stringify(list));
        return jsonResponse({ ok: true });
      }

      // Exchange POST (public customer submission)
      if (url.pathname === "/api/exchange" && request.method === "POST") {
        const d = await request.json();
        const list = (await env.MN_KV.get("exchanges", "json")) || [];
        list.unshift({
          id: String(d.id || Date.now()),
          name: String(d.name || "").trim(),
          phone: String(d.phone || "").trim(),
          oldBike: String(d.oldBike || "").trim(),
          model: String(d.model || "").trim(),
          cond: String(d.cond || "Good Condition").trim(),
          want: String(d.want || "").trim(),
          msg: String(d.msg || "").trim(),
          photo: String(d.photo || ""),
          date: String(d.date || new Date().toLocaleString("en-IN"))
        });
        await env.MN_KV.put("exchanges", JSON.stringify(list));
        return jsonResponse({ ok: true });
      }

      // Exchange GET (admin)
      if (url.pathname === "/api/exchange" && request.method === "GET") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const list = (await env.MN_KV.get("exchanges", "json")) || [];
        return jsonResponse(list);
      }

      // Exchange DELETE (admin)
      if (url.pathname === "/api/exchange" && request.method === "DELETE") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const { id } = await request.json();
        let list = (await env.MN_KV.get("exchanges", "json")) || [];
        list = list.filter(e => String(e.id) !== String(id));
        await env.MN_KV.put("exchanges", JSON.stringify(list));
        return jsonResponse({ ok: true });
      }

      // Reviews GET (public returns approved only; admin with ?all=1 returns all)
      if (url.pathname === "/api/reviews" && request.method === "GET") {
        const list = (await env.MN_KV.get("reviews", "json")) || [];
        const all = Array.isArray(list) ? list : [];
        if (url.searchParams.get("all") === "1") {
          if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
          return jsonResponse(all);
        }
        return jsonResponse(all.filter(r => r && r.approved === true));
      }

      // Reviews POST (verified buyer code required for customers; admin can publish anytime without a code)
      if (url.pathname === "/api/reviews" && request.method === "POST") {
        const d = await request.json();
        const name = String(d.name || "").trim().slice(0, 60);
        const text = String(d.text || "").trim().slice(0, 500);
        const vehicle = String(d.vehicle || "").trim().slice(0, 80);
        const city = String(d.city || "").trim().slice(0, 60);
        const rating = Math.min(5, Math.max(1, Math.round(Number(d.rating) || 5)));
        if (!name || !text) return jsonResponse({ error: "Name and review are required" }, 400);
        const isAdmin = await isAuthorized(request, env);
        let usedBuyerCode = "";
        if (!isAdmin) {
          const suppliedCode = String(d.buyerCode || "").trim().toUpperCase();
          if (!suppliedCode) {
            return jsonResponse({ error: "Only verified buyers can submit a review. Please enter your Purchase Code." }, 403);
          }
          const codes = (await env.MN_KV.get("buyer_codes", "json")) || [];
          const codeList = Array.isArray(codes) ? codes : [];
          const cIdx = codeList.findIndex(c => String(c.code || "").toUpperCase() === suppliedCode);
          if (cIdx === -1) {
            return jsonResponse({ error: "Invalid Purchase Code. Only customers who have bought a vehicle can submit a review." }, 403);
          }
          if (codeList[cIdx].used) {
            return jsonResponse({ error: "This Purchase Code has already been used to submit a review." }, 403);
          }
          usedBuyerCode = suppliedCode;
          codeList[cIdx] = { ...codeList[cIdx], used: true, usedAt: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) };
          await env.MN_KV.put("buyer_codes", JSON.stringify(codeList));
        }
        const approved = isAdmin && d.approved === true;
        const list = (await env.MN_KV.get("reviews", "json")) || [];
        const item = {
          id: String(Date.now() + "-" + Math.floor(Math.random() * 1000)),
          name,
          text,
          vehicle,
          city,
          rating,
          approved,
          verifiedBuyer: true,
          buyerCode: usedBuyerCode,
          date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        };
        list.unshift(item);
        await env.MN_KV.put("reviews", JSON.stringify(list));
        return jsonResponse({ ok: true, review: item });
      }

      // Reviews PUT (admin approve/unapprove)
      if (url.pathname === "/api/reviews" && request.method === "PUT") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const d = await request.json();
        const id = String(d.id || "");
        if (!id) return jsonResponse({ error: "Review id required" }, 400);
        const list = (await env.MN_KV.get("reviews", "json")) || [];
        const idx = list.findIndex(r => String(r.id) === id);
        if (idx === -1) return jsonResponse({ error: "Review not found" }, 404);
        list[idx] = { ...list[idx], approved: Boolean(d.approved) };
        await env.MN_KV.put("reviews", JSON.stringify(list));
        return jsonResponse({ ok: true, review: list[idx] });
      }

      // Reviews DELETE (admin)
      if (url.pathname === "/api/reviews" && request.method === "DELETE") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const { id } = await request.json();
        let list = (await env.MN_KV.get("reviews", "json")) || [];
        list = list.filter(r => String(r.id) !== String(id));
        await env.MN_KV.put("reviews", JSON.stringify(list));
        return jsonResponse({ ok: true });
      }

      // Verified Buyer Codes GET (admin)
      if (url.pathname === "/api/buyer-codes" && request.method === "GET") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const list = (await env.MN_KV.get("buyer_codes", "json")) || [];
        return jsonResponse(Array.isArray(list) ? list : []);
      }

      // Verified Buyer Codes POST (admin generates a one-time review code)
      if (url.pathname === "/api/buyer-codes" && request.method === "POST") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const d = await request.json();
        const list = (await env.MN_KV.get("buyer_codes", "json")) || [];
        const codeList = Array.isArray(list) ? list : [];
        let code = "";
        for (let attempt = 0; attempt < 10; attempt++) {
          const rnd = Math.floor(1000 + Math.random() * 9000);
          const candidate = "MN-" + rnd;
          if (!codeList.some(c => String(c.code || "").toUpperCase() === candidate)) {
            code = candidate;
            break;
          }
        }
        if (!code) code = "MN-" + String(Date.now()).slice(-6);
        const item = {
          code,
          name: String(d.name || "").trim().slice(0, 60),
          phone: String(d.phone || "").trim().slice(0, 20),
          vehicle: String(d.vehicle || "").trim().slice(0, 80),
          used: false,
          date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        };
        codeList.unshift(item);
        await env.MN_KV.put("buyer_codes", JSON.stringify(codeList));
        return jsonResponse({ ok: true, item });
      }

      // Verified Buyer Codes DELETE (admin)
      if (url.pathname === "/api/buyer-codes" && request.method === "DELETE") {
        if (!(await isAuthorized(request, env))) return jsonResponse({ error: "Unauthorized" }, 401);
        const { code } = await request.json();
        const target = String(code || "").trim().toUpperCase();
        let list = (await env.MN_KV.get("buyer_codes", "json")) || [];
        list = (Array.isArray(list) ? list : []).filter(c => String(c.code || "").toUpperCase() !== target);
        await env.MN_KV.put("buyer_codes", JSON.stringify(list));
        return jsonResponse({ ok: true });
      }

      // Serve UI
      return new Response(APP_HTML, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    } catch (err) {
      console.error(JSON.stringify({ level: "error", path: url.pathname, message: err.message }));
      return jsonResponse({ error: "Internal server error" }, 500);
    }
  }
};
