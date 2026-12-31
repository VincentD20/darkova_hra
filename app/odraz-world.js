// One 32 px grid drives walking, scene geometry and the pocket map.
// The rectangles are overlapping terraces, not room bounding boxes.
export const cityNames = {
  lumen: "Kino LUMEN",
  hall: "Radnice",
  city: "Metropolis",
  tunnels: "Podzemí",
  chamber: "Komplex Vyvolených",
};
export function level(ch) {
  if (ch >= 16 && ch !== 20) return "chamber";
  if ([5, 11, 12].includes(ch)) return "tunnels";
  return "city";
}
export function mapKey(deck, ch) {
  return deck === "city" ? (ch >= 19 ? "cityFall" : ch >= 8 ? "citySplit" : "city") : deck;
}
export const booths = [
  [27, 11],
  [35, 14],
  [44, 14],
  [52, 10],
  [28, 20],
  [49, 21],
  [38, 23],
];
export function passage(deck, ch, { cinema, hall } = {}) {
  if (hall && (ch === 9 || ch === 13)) {
    if (deck === "hall") return;
    if (deck === "city")
      return [
        "Radnice",
        27,
        14,
        ch === 9
          ? "Projděte hlavním vchodem. U městské rady se tvoří fronta."
          : "Vraťte se na radnici. Začíná veřejné slyšení.",
        "hall",
        39,
        27,
      ];
  }
  if (deck === "hall")
    return [
      "Schody na náměstí",
      39,
      27,
      ch === 10
        ? "Mira nechala u vrátného vzkaz. Čeká vás doma."
        : "Zhasla světla. Vyjděte ven a zjistěte, kam přenést záložní článek.",
      "city",
      27,
      14,
    ];
  if (cinema && (ch === 6 || ch === 7)) {
    if (deck === "lumen") return;
    if (deck === "city")
      return [
        "Kino LUMEN",
        58,
        6,
        "Rin našel starou promítačku v kulturní čtvrti. Vejdi do kina u archivu.",
        "lumen",
        39,
        28,
      ];
  }
  if (deck === "lumen")
    return [
      "Východ z kina",
      39,
      28,
      "Vrať se na ulici. Z náměstí se ozývá hlášení o zastavené dopravě.",
      "city",
      58,
      6,
    ];
  const target = level(ch);
  if (target === deck) return;
  if (deck === "city")
    return [
      "Vstup pod depem",
      62,
      29,
      "Pod depem NEXUM vede servisní schodiště. Sejdi po něm do podzemí.",
      "tunnels",
      66,
      25,
    ];
  if (deck === "chamber")
    return ["Evakuační výtah", 38, 28, "Použij evakuační výtah do servisního dvora.", "city", 33, 26];
  if (target === "city")
    return ["Výtah do města", 66, 25, "Vrať se výtahem na povrch. Výstup je u starého depa.", "city", 62, 29];
  return ["Skrytý průchod", 7, 8, "Jdi podle plánku do západní šachty a odemkni průchod.", "chamber", 38, 28];
}

const surface = [
  [
    "homes",
    "Přístavní čtvrť",
    [
      [3, 3, 18, 8],
      [6, 2, 15, 4],
      [12, 7, 23, 11],
      [19, 4, 25, 8],
      [4, 8, 7, 11],
      [16, 10, 19, 15],
    ],
  ],
  [
    "water",
    "Molo",
    [
      [1, 6, 6, 7],
      [1, 10, 6, 11],
      [10, 8, 11, 11],
      [22, 9, 24, 12],
    ],
  ],
  [
    "arts",
    "Kulturní distrikt",
    [
      [34, 4, 46, 9],
      [39, 2, 52, 7],
      [49, 4, 69, 10],
      [57, 2, 65, 6],
      [66, 7, 74, 10],
      [49, 10, 53, 14],
      [38, 10, 41, 12],
    ],
  ],
  [
    "civic",
    "Náměstí obnovy",
    [
      [5, 15, 24, 20],
      [9, 13, 16, 19],
      [15, 14, 30, 22],
      [23, 12, 32, 20],
      [30, 15, 35, 19],
      [26, 22, 29, 25],
      [8, 19, 11, 23],
    ],
  ],
  [
    "corp",
    "Korporátní distrikt",
    [
      [43, 14, 58, 21],
      [48, 13, 55, 18],
      [55, 16, 74, 20],
      [62, 13, 70, 21],
      [65, 21, 68, 25],
    ],
  ],
  [
    "tech",
    "Technologické centrum",
    [
      [7, 25, 22, 30],
      [14, 23, 24, 29],
      [17, 27, 34, 31],
      [25, 25, 38, 28],
      [35, 24, 41, 26],
    ],
  ],
  [
    "depot",
    "Staré depo",
    [
      [49, 26, 69, 30],
      [52, 24, 61, 28],
      [58, 27, 65, 31],
      [68, 25, 74, 28],
    ],
  ],
  [
    "bridge",
    "Mosty",
    [
      [26, 6, 33, 8],
      [36, 16, 42, 18],
      [42, 25, 48, 26],
      [8, 24, 11, 24],
      [39, 13, 40, 15],
      [34, 15, 39, 15],
    ],
  ],
];
const underground = [
  [
    "under",
    "Dopravní šachta",
    [
      [58, 21, 69, 27],
      [63, 18, 71, 24],
      [46, 23, 59, 25],
      [45, 19, 49, 26],
      [40, 24, 47, 28],
    ],
  ],
  [
    "under",
    "Staré potrubí",
    [
      [45, 16, 47, 20],
      [44, 12, 57, 16],
      [54, 8, 56, 13],
      [27, 14, 46, 16],
      [17, 12, 31, 15],
      [14, 9, 18, 13],
      [6, 6, 15, 10],
      [8, 9, 10, 16],
      [8, 16, 15, 18],
      [14, 17, 16, 24],
      [16, 22, 30, 24],
      [28, 21, 32, 26],
    ],
  ],
  [
    "hide",
    "Rinův úkryt",
    [
      [22, 4, 34, 10],
      [24, 3, 31, 9],
      [25, 9, 28, 12],
      [32, 6, 41, 9],
      [36, 9, 38, 14],
    ],
  ],
  [
    "relic",
    "Ztracený archiv",
    [
      [51, 4, 63, 8],
      [58, 6, 68, 10],
      [61, 9, 65, 13],
      [64, 14, 66, 18],
    ],
  ],
  [
    "relic",
    "Čerpací stanice",
    [
      [30, 19, 40, 24],
      [32, 23, 40, 28],
      [34, 26, 44, 28],
    ],
  ],
];
const complex = [
  [
    "council",
    "Zasedací síň",
    [
      [27, 11, 49, 19],
      [30, 8, 46, 22],
      [33, 7, 43, 23],
      [36, 22, 40, 29],
      [34, 27, 42, 30],
    ],
  ],
  [
    "cryo",
    "Kryogenní křídlo",
    [
      [13, 12, 27, 15],
      [8, 8, 19, 19],
      [6, 11, 17, 16],
      [12, 17, 21, 22],
      [20, 18, 29, 20],
    ],
  ],
  [
    "core",
    "Jádro HARMONY",
    [
      [49, 14, 57, 17],
      [55, 10, 69, 20],
      [58, 7, 65, 22],
      [66, 12, 72, 17],
      [49, 11, 60, 12],
    ],
  ],
  [
    "relic",
    "Pozorovatelna",
    [
      [36, 4, 40, 7],
      [29, 2, 46, 5],
      [42, 4, 51, 6],
    ],
  ],
];
const cinema = [
  [
    "auditorium",
    "Velký sál",
    [
      [24, 7, 48, 22],
      [27, 6, 46, 9],
      [45, 10, 53, 18],
      [30, 21, 49, 24],
    ],
  ],
  [
    "film",
    "Střižna",
    [
      [20, 9, 29, 14],
      [23, 14, 30, 21],
    ],
  ],
  [
    "booth",
    "Projekční kabina",
    [
      [47, 7, 55, 12],
      [49, 16, 54, 23],
      [46, 20, 50, 24],
    ],
  ],
  [
    "foyer",
    "Foyer",
    [
      [36, 23, 42, 27],
      [33, 26, 47, 29],
      [34, 27, 38, 30],
    ],
  ],
];
const council = [
  [
    "marble",
    "Zasedací sál",
    [
      [31, 7, 47, 21],
      [33, 6, 45, 22],
      [36, 5, 42, 8],
      [28, 10, 49, 17],
      [34, 20, 45, 24],
    ],
  ],
  [
    "canalDesk",
    "Západní přepážka",
    [
      [22, 10, 31, 16],
      [24, 8, 28, 11],
      [24, 16, 30, 19],
      [28, 18, 33, 21],
    ],
  ],
  [
    "clockDesk",
    "Východní galerie",
    [
      [47, 14, 54, 22],
      [49, 12, 52, 15],
      [46, 20, 52, 24],
    ],
  ],
  [
    "steps",
    "Vstupní schodiště",
    [
      [37, 22, 43, 26],
      [34, 25, 45, 28],
      [35, 28, 40, 29],
    ],
  ],
];
export const councilMembers = [
  ["Jon", "Svoboda", 31, 13, 32, 14],
  ["Leda", "Poznání", 33, 10, 34, 11],
  ["Teren", "Bezpečí", 38, 9, 38, 10],
  ["Arel", "Spravedlnost", 43, 10, 42, 11],
  ["Oren", "Pokrok", 45, 13, 44, 14],
  ["Sima", "Soucit", 44, 18, 43, 18],
  ["Běla", "Jednota", 32, 18, 33, 18],
];
const decor = {
  hall: [
    ["notice", 26, 11, 0],
    ["notice", 51, 16, 1],
    ["desk", 39, 8],
    ["desk", 35, 9],
    ["desk", 43, 9],
    ["case", 23, 14],
    ["case", 29, 10],
    ["case", 53, 21],
    ["case", 49, 23],
    ["tree", 32, 8],
    ["tree", 45, 7],
    ["tree", 25, 18],
    ["tree", 50, 13],
    ["tree", 34, 26],
    ["tree", 44, 27],
    ...[
      [33, 13],
      [36, 14],
      [42, 14],
      [45, 13],
      [33, 16],
      [36, 17],
      [42, 17],
      [45, 16],
      [35, 20],
      [43, 20],
    ].map(([x, y]) => ["seats", x, y]),
  ],
  lumen: [
    ...booths.map(([x, y], i) => ["projector", x, y - 1, i]),
    ...[12, 16, 18, 20].flatMap((y) => [32, 36, 42, 46].map((x) => ["seats", x, y])),
    ["case", 23, 10],
    ["case", 23, 13],
    ["case", 25, 19],
    ["case", 53, 18],
    ["desk", 41, 8],
    ["desk", 45, 27],
    ["tree", 34, 27],
    ["tree", 51, 16],
    ["tree", 29, 8],
  ],
  city: [
    ["home", 6, 4],
    ["home", 10, 3],
    ["home", 14, 3],
    ["cafe", 21, 5],
    ["tree", 13, 9],
    ["tree", 18, 6],
    ["tree", 23, 10],
    ["tree", 17, 3],
    ["case", 38, 5],
    ["case", 41, 4],
    ["case", 45, 4],
    ["case", 45, 7],
    ["case", 57, 8],
    ["case", 59, 4],
    ["tree", 51, 6],
    ["tree", 54, 9],
    ["tree", 66, 8],
    ["studio", 63, 6],
    ["tree", 9, 15],
    ["tree", 13, 14],
    ["tree", 22, 16],
    ["tree", 25, 20],
    ["tree", 31, 14],
    ["tree", 29, 19],
    ["tree", 15, 19],
    ["tree", 6, 19],
    ["cafe", 11, 20],
    ["clinic", 8, 17],
    ["pool", 21, 19],
    ["tower", 48, 15],
    ["tower", 53, 15],
    ["tower", 65, 14],
    ["tree", 47, 20],
    ["tree", 54, 19],
    ["tree", 69, 18],
    ["tree", 71, 17],
    ["desk", 62, 18],
    ["solar", 13, 26],
    ["solar", 16, 26],
    ["solar", 19, 26],
    ["tree", 10, 27],
    ["power", 25, 28],
    ["power", 30, 28],
    ["tree", 35, 25],
    ["solar", 20, 29],
    ["train", 53, 27],
    ["train", 58, 27],
    ["tree", 68, 29],
    ["tree", 71, 26],
    ["box", 55, 25],
    ["box", 68, 27],
    ...[
      [33, 25],
      [37, 7],
      [50, 18],
      [14, 17],
      [66, 4],
      [25, 13],
      [64, 28],
    ].map(([x, y], role) => ["work", x, y, role]),
    ["lift", 63, 30],
  ],
  tunnels: [
    ["lift", 67, 26],
    ["box", 61, 24],
    ["box", 46, 15],
    ["box", 16, 11],
    ["power", 37, 23],
    ["power", 34, 23],
    ["desk", 30, 7],
    ["box", 25, 5],
    ["box", 33, 8],
    ["case", 55, 6],
    ["case", 59, 6],
    ["case", 63, 9],
    ["case", 65, 9],
    ["power", 42, 26],
  ],
  chamber: [
    ...[10, 13, 16].flatMap((x) => [
      ["pod", x, 11],
      ["pod", x, 16],
    ]),
    ["pod", 19, 19],
    ["orb", 63, 14],
    ["desk", 42, 4],
    ["lift", 40, 29],
    ...councilMembers.map(([, , x, y], seat) => ["chair", x, y, seat]),
  ],
};
const blockades = {
  city: [],
  citySplit: [[36, 16, 42, 18]],
  cityFall: [
    [26, 6, 33, 8],
    [8, 24, 11, 24],
  ],
};
const cache = new Map();
export function cityPlan(key) {
  if (cache.has(key)) return cache.get(key);
  const base = key.startsWith("city") ? "city" : key;
  const areas =
    base === "hall"
      ? council
      : base === "lumen"
        ? cinema
        : base === "city"
          ? surface
          : base === "tunnels"
            ? underground
            : complex;
  const grid = Array.from({ length: 34 }, () => Array(81).fill(""));
  function fill([l, t, r, b], value) {
    for (let y = t; y <= b; y++) grid[y].fill(value, l, r + 1);
  }
  for (const [type, , rects] of areas) for (const rect of rects) fill(rect, type);
  const closures = blockades[key] || [];
  for (const rect of closures) fill(rect, "closed");
  const shapes = {},
    edges = [],
    walls = [];
  const at = (x, y) => grid[y]?.[x] || "";
  for (let y = 0; y < 34; y++)
    for (let x = 0; x < 81; x++) {
      const type = at(x, y);
      if (!type) continue;
      const u = x * 32,
        v = y * 32;
      shapes[type] = (shapes[type] || "") + "M" + u + " " + v + "h32v32h-32Z";
      if (!at(x, y + 1)) {
        walls.push("M" + u + " " + (v + 32) + "h32v17h-32Z");
        edges.push("M" + u + " " + (v + 32) + "h32");
      }
      if (!at(x, y - 1)) edges.push("M" + u + " " + v + "h32");
      if (!at(x - 1, y)) edges.push("M" + u + " " + v + "v32");
      if (!at(x + 1, y)) edges.push("M" + (u + 32) + " " + v + "v32");
    }
  for (const [type, x, y] of decor[base]) {
    if (type === "orb") fill([x - 1, y - 1, x + 1, y + 1], "");
    else if (["home", "train", "tower", "solar", "desk", "case", "seats", "notice"].includes(type))
      fill([x - 1, y, x + 1, y], "");
    else grid[y][x] = "";
  }
  const result = {
    base,
    grid,
    areas,
    items: decor[base],
    shapes,
    edges: edges.join(""),
    walls: walls.join(""),
    closures,
  };
  cache.set(key, result);
  return result;
}
export function cityTile(key, x, y) {
  const value = cityPlan(key).grid[y]?.[x];
  return value && value !== "closed" ? "floor" : "wall";
}

// These are places, not mission gates. Their private accounts live on the server.
export function witnesses(deck, ch, resistance) {
  if (deck === "hall")
    return [
      ["Zapisovatelka", 36, 23],
      ["Radní", 46, 11],
    ];
  if (deck === "lumen")
    return [
      ["Promítač", 43, 26],
      ["Rin", 37, 9],
    ];
  if (deck === "tunnels")
    return [["Archivář", 58, 8], ...(resistance === "leave" ? [] : [["Rin", 27, 6]]), ["Mechanik", 62, 23]];
  if (deck === "chamber") {
    if (ch < 17) return [];
    return councilMembers
      .slice(0, ch === 17 ? 2 : 7)
      .map(([name, value, , , x, y]) =>
        name === "Leda" && ch >= 19 ? [name, 55, 15, value] : [name, x, y, value],
      );
  }
  return [
    ["Převozník", 6, 7],
    ["Pekařka", 19, 5],
    ["Knihovnice", 41, 8],
    ["Kurátor", 61, 7],
    ["Sestra", 12, 16],
    ["Radní", 24, 17],
    ["Technik", 24, 26],
    ["Průvodčí", 59, 29],
    ["Asistentka", 57, 18],
    ...(ch === 2
      ? [
          ["Mira", 18, 16],
          ["Ada", 5, 11],
        ]
      : ch === 10 || ch === 20
        ? [
            ["Mira", 15, 6],
            ["Ada", 16, 7],
          ]
        : []),
  ];
}

export function districtAt(zone, p) {
  if (!zone || !p) return "";
  const { areas, base } = cityPlan(zone);
  const x = Math.floor(p.x / 32),
    y = Math.floor(p.y / 32);
  for (let i = areas.length - 1; i >= 0; i--) {
    const [, name, rects] = areas[i];
    if (rects.some(([a, b, r, t]) => x >= a && x <= r && y >= b && y <= t)) return name;
  }
  return cityNames[base];
}
