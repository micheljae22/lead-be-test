function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function scrapeLeadsMock(query) {
  const city = query.split("in").slice(1).join("in").trim() || "your area";

  const names = [
    "Cafe Aroma",
    "Bluebird Coffee",
    "Sunset Bakery",
    "Green Leaf Bistro",
    "Oceanview Restaurant",
    "City Lights Cafe",
    "Spice Route Kitchen",
    "Daily Grind",
    "Golden Spoon",
    "Heritage Tea House",
  ];

  const cats = ["Cafe", "Restaurant", "Bakery", "Tea House"];

  const count = 5 + Math.floor(Math.random() * 6); // 5-10

  const leads = Array.from({ length: count }).map((_, i) => {
    const name = names[(i + Math.floor(Math.random() * names.length)) % names.length];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16);

    const hasEmail = Math.random() > 0.2;
    const hasPhone = Math.random() > 0.1;

    return {
      name,
      phone: hasPhone ? `+94 11${String(100000 + i).slice(-6)}` : "",
      website: `${slug}.com`,
      email: hasEmail ? `info@${slug}.com` : "",
      address: `${pick(["Galle Road", "Union Place", "Duplication Rd", "Main St"])} — ${city}`,
      category: pick(cats),
      source: "mock",
    };
  });

  return leads;
}
