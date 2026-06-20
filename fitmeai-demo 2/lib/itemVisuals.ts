import type { Category, ClosetItem, StylePreference } from "./types";

const STYLE_PRIORITY: StylePreference[] = [
  "formal",
  "classic",
  "minimal",
  "street",
  "sporty",
  "casual",
];

const STYLE_THEME: Record<
  StylePreference,
  { from: string; to: string }
> = {
  casual: { from: "#E8F2FF", to: "#DCEAFF" },
  formal: { from: "#DDE5F7", to: "#CBD7F2" },
  sporty: { from: "#E1F7EE", to: "#CCF0E0" },
  street: { from: "#EDE7FF", to: "#DDD2FF" },
  minimal: { from: "#F2F4F8", to: "#E6EAF1" },
  classic: { from: "#F9F0E3", to: "#F1E2CA" },
};

const ICON_MAP: Record<Category, Record<StylePreference, string>> = {
  top: {
    casual: "👕",
    formal: "👔",
    sporty: "🎽",
    street: "🧢",
    minimal: "👚",
    classic: "🧶",
  },
  bottom: {
    casual: "👖",
    formal: "👖",
    sporty: "🩳",
    street: "🧵",
    minimal: "🪡",
    classic: "👖",
  },
  outerwear: {
    casual: "🧥",
    formal: "🥼",
    sporty: "🦺",
    street: "🧥",
    minimal: "🧣",
    classic: "🥼",
  },
  shoes: {
    casual: "👟",
    formal: "👞",
    sporty: "🥾",
    street: "🛼",
    minimal: "👠",
    classic: "👢",
  },
};

const BRANDS = [
  "Nike",
  "Adidas",
  "Polo Ralph Lauren",
  "Uniqlo",
  "Zara",
  "H&M",
  "COS",
  "Massimo Dutti",
  "Arket",
  "A.P.C.",
  "Carhartt WIP",
  "Stussy",
  "Levi's",
  "Diesel",
  "Calvin Klein",
  "Tommy Hilfiger",
  "Lacoste",
  "Maison Kitsune",
  "AMI",
  "Acne Studios",
  "Patagonia",
  "The North Face",
  "Moncler",
  "Burberry",
  "Barbour",
  "Stone Island",
  "Dr. Martens",
  "Converse",
  "New Balance",
  "Asics",
  "Salomon",
  "Vans",
  "Puma",
  "Reebok",
  "On",
  "Birkenstock",
  "Clarks",
  "Common Projects",
  "Prada",
  "Gucci",
  "Saint Laurent",
  "Bottega Veneta",
  "Celine",
  "Balenciaga",
  "Theory",
  "Club Monaco",
  "Banana Republic",
  "J.Crew",
  "Everlane",
  "Mango",
  "Beams",
  "Nanamica",
  "Auralee",
  "Andersson Bell",
  "Musinsa Standard",
  "8seconds",
  "Lemaire",
  "Sandro",
] as const;

function pickPrimaryStyle(styles: StylePreference[]): StylePreference {
  for (const style of STYLE_PRIORITY) {
    if (styles.includes(style)) return style;
  }
  return "casual";
}

function pickKeywordIcon(
  item: ClosetItem,
  primaryStyle: StylePreference,
): string | null {
  const n = item.name.toLowerCase();
  if (n.includes("니트") || n.includes("스웨터")) return "🧶";
  if (n.includes("폴로")) return "👔";
  if (n.includes("티")) return primaryStyle === "sporty" ? "🎽" : "👕";
  if (n.includes("셔츠") || n.includes("블라우스")) return "👔";
  if (n.includes("후드")) return primaryStyle === "street" ? "🧢" : "🧥";
  if (n.includes("집업") || n.includes("가디건")) return "🧥";
  if (n.includes("진") || n.includes("데님")) return "👖";
  if (n.includes("슬랙스") || n.includes("치노")) return "🪡";
  if (n.includes("카고") || n.includes("조거")) return "🩳";
  if (n.includes("스커트")) return "👗";
  if (n.includes("쇼츠")) return "🩳";
  if (n.includes("트렌치") || n.includes("코트")) return "🥼";
  if (n.includes("패딩") || n.includes("윈드브레이커")) return "🦺";
  if (n.includes("자켓") || n.includes("블레이저") || n.includes("무스탕"))
    return "🧥";
  if (n.includes("스니커즈") || n.includes("러닝")) return "👟";
  if (n.includes("로퍼") || n.includes("더비")) return "👞";
  if (n.includes("힐") || n.includes("펌프스")) return "👠";
  if (n.includes("부츠")) return "👢";
  if (n.includes("샌들")) return "👡";
  return null;
}

export function getItemVisual(item: ClosetItem): {
  icon: string;
  gradientFrom: string;
  gradientTo: string;
} {
  const primaryStyle = pickPrimaryStyle(item.styles);
  const theme = STYLE_THEME[primaryStyle];
  const icon =
    pickKeywordIcon(item, primaryStyle) ??
    ICON_MAP[item.category]?.[primaryStyle] ??
    item.emoji;

  return {
    icon,
    gradientFrom: theme.from,
    gradientTo: theme.to,
  };
}

export function getBrandForItem(item: ClosetItem): string {
  if (item.brand) return item.brand;
  const m = item.id.match(/^(top|bot|out|shoe)-(\d+)/);
  if (!m) return BRANDS[0];
  const prefix = m[1];
  const n = Number(m[2]);

  const baseOffset: Record<string, number> = {
    top: 0,
    bot: 9,
    out: 18,
    shoe: 26,
  };
  const idx = (baseOffset[prefix] + Math.max(0, n - 1)) % BRANDS.length;
  return BRANDS[idx];
}
