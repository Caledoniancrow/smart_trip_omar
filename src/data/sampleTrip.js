import { createId, nowIso } from "../utils/helpers";

const SAMPLE_DAYS = [
  {
    title: "Unscheduled Ideas",
    kind: "ideas",
    activities: [
      [
        "Khan el-Khalili evening walk",
        "Spice market, lanterns and mint tea",
        120,
        300,
        ["Food", "Shopping"],
      ],
      [
        "Nubian village visit",
        "Boat to the west bank of Aswan",
        180,
        650,
        ["Sightseeing", "Transit"],
      ],
    ],
  },
  {
    title: "Day 1: Arrival in Cairo",
    kind: "day",
    activities: [
      ["Airport transfer", "Pre-booked car to Zamalek", 60, 450, ["Transit"]],
      ["Check in at Nile view hotel", "Two nights, breakfast included", 30, 5200, ["Hotel"]],
      ["Koshary dinner downtown", "Near Tahrir Square", 75, 180, ["Food"]],
    ],
  },
  {
    title: "Day 2: Giza and Old Cairo",
    kind: "day",
    activities: [
      ["Giza pyramids and Sphinx", "Arrive at opening time", 300, 1400, ["Sightseeing"]],
      ["Grand Egyptian Museum", "Tutankhamun galleries", 240, 1700, ["Sightseeing"]],
      ["Coptic Cairo walk", "Hanging Church and old lanes", 150, 0, ["Sightseeing"]],
      ["Night train to Luxor", "Sleeper cabin for two", 90, 3800, ["Transit", "Hotel"]],
    ],
  },
  {
    title: "Day 3: Luxor East Bank",
    kind: "day",
    activities: [
      ["Karnak Temple", "Hypostyle hall in the morning light", 180, 600, ["Sightseeing"]],
      ["Lunch by the corniche", "Grilled fish and rice", 60, 350, ["Food"]],
    ],
  },
  {
    title: "Day 4: Valley of the Kings",
    kind: "day",
    activities: [
      ["Valley of the Kings", "Three tombs with the standard ticket", 210, 750, ["Sightseeing"]],
      ["Temple of Hatshepsut", "Short drive from the valley", 90, 440, ["Sightseeing"]],
    ],
  },
  {
    title: "Day 5: Aswan",
    kind: "day",
    activities: [
      ["Train to Aswan", "First-class seats", 210, 900, ["Transit"]],
      ["Felucca sunset sail", "Around Elephantine Island", 90, 600, ["Sightseeing"]],
    ],
  },
  {
    title: "Day 6: Philae and home",
    kind: "day",
    activities: [],
  },
];

const SEED_PLACES = [
  "Cairo Tower",
  "Al-Azhar Park",
  "Citadel of Saladin",
  "Egyptian Museum",
  "Islamic Cairo",
  "Luxor Temple",
  "Karnak evening walk",
  "Dendera Temple",
  "Edfu Temple",
  "Kom Ombo Temple",
  "Philae Temple",
  "Abu Simbel",
  "Aswan souk",
  "Elephantine Island",
  "Botanical Island",
];

const SEED_KINDS = [
  ["Visit", "Sightseeing", 90, 400],
  ["Lunch near", "Food", 60, 250],
  ["Taxi to", "Transit", 40, 150],
  ["Gifts at", "Shopping", 45, 300],
  ["Rest stop at", "Hotel", 120, 900],
];

function makeCard(title, notes, duration, cost, tags, columnId, at) {
  return {
    id: createId(),
    title,
    notes,
    duration,
    cost,
    tags,
    columnId,
    version: 1,
    lastModifiedAt: at,
  };
}

function makeColumn(title, kind, at) {
  return {
    id: createId(),
    title,
    kind,
    archived: false,
    cardIds: [],
    version: 1,
    lastModifiedAt: at,
  };
}

export function createSampleTrip() {
  const at = nowIso();
  const cards = {};
  const columns = SAMPLE_DAYS.map((day) => {
    const column = makeColumn(day.title, day.kind, at);
    day.activities.forEach(([title, notes, duration, cost, tags]) => {
      const card = makeCard(title, notes, duration, cost, tags, column.id, at);
      cards[card.id] = card;
      column.cardIds.push(card.id);
    });
    return column;
  });
  return { trip: { title: "Egypt in 6 days", budget: 25000 }, columns, cards };
}

export function createSeedTrip(total = 520) {
  const at = nowIso();
  const cards = {};
  const columns = SAMPLE_DAYS.map((day) => makeColumn(day.title, day.kind, at));
  for (let index = 0; index < total; index += 1) {
    const [verb, tag, minutes, price] = SEED_KINDS[index % SEED_KINDS.length];
    const place = SEED_PLACES[index % SEED_PLACES.length];
    const column = columns[index % columns.length];
    const duration = minutes + (index % 4) * 15;
    const cost = price + (index % 7) * 35;
    const card = makeCard(
      `${verb} ${place}`,
      `Option ${index + 1} for the trip`,
      duration,
      cost,
      [tag],
      column.id,
      at,
    );
    cards[card.id] = card;
    column.cardIds.push(card.id);
  }
  return { trip: { title: "Egypt in 6 days (500+ activities)", budget: 250000 }, columns, cards };
}
