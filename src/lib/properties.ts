import { getPublicListings } from "./properties.functions";

export type Category = "buy" | "projects" | "commercial" | "luxury";

export type Property = {
  name: string;
  location: string;
  price: string;
  meta: string;
  type: string;
  image: string;
  gallery: string[];
  luxury?: boolean;
  category?: Category;
  amenities?: string[];
  description?: string;
  builtUpArea?: string | number;
  parking?: string | number;
  floor?: string | number;
  furnishing?: string;
  possessionYear?: string | number;
};

export type AdminImage =
  | string
  | {
      data?: string | number[];
      contentType?: string;
      content_type?: string;
      buffer?: { data?: number[] };
      $binary?: { base64?: string; subType?: string };
    };

export type AdminProperty = {
  category: Category;
  name: string;
  location: string;
  price: string;
  type: string;
  meta?: string;
  bhk?: string;
  area?: string | number;
  builtUpArea?: string | number;
  furnishing?: string;
  possessionYear?: string | number;
  possession_year?: string | number;
  possession?: string | number;
  possessionStatus?: string | number;
  possession_status?: string | number;
  description?: string;
  amenities?: string[];
  images?: AdminImage[];
  parking?: string | number;
  floor?: string | number;
};

export const images = {
  skyline:
    "https://images.unsplash.com/photo-1682414593649-c3e4024a7995?auto=format&fit=crop&w=2200&q=88",
  interior:
    "https://images.unsplash.com/photo-1738168246881-40f35f8aba0a?auto=format&fit=crop&w=1600&q=85",
};

// The owner's separate admin panel serves listings and stores enquiries.
const configuredAdminUrl: unknown = import.meta.env["VITE_ADMIN_API_URL"];
export const adminApiUrl = (
  typeof configuredAdminUrl === "string" && configuredAdminUrl
    ? configuredAdminUrl
    : "http://localhost:8787"
).replace(/\/+$/, "");

export const whatsappUrl =
  "https://wa.me/919769017399?text=Hi%20Vynaro%20Prime%2C%20I%27m%20interested%20in%20a%20Mumbai%20property.";

export function formatDisplayPrice(value: string) {
  const input = String(value || "")
    .trim()
    .replace(/^₹\s*/, "")
    .replace(/,/g, "");
  const match = input.match(/^(\d+(?:\.\d+)?)\s*(cr|crore|crores|lac|lakh|lakhs)?$/i);
  if (!match) return input ? `₹${input}` : "Price on request";
  const unit = match[2]?.toLowerCase();
  if (unit && ["cr", "crore", "crores"].includes(unit)) return `₹${match[1]} Cr`;
  if (unit) return `₹${match[1]} Lac`;
  return `₹${match[1]}`;
}

function binaryToDataUrl(data: number[], contentType = "image/jpeg") {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < data.length; index += chunkSize) {
    binary += String.fromCharCode(...data.slice(index, index + chunkSize));
  }
  return `data:${contentType};base64,${btoa(binary)}`;
}

function mapAdminImage(image: AdminImage) {
  if (typeof image === "string") {
    return image.startsWith("http") ? image : `${adminApiUrl}${image}`;
  }
  const contentType = image.contentType || image.content_type || "image/jpeg";
  if (typeof image.data === "string") {
    return image.data.startsWith("data:")
      ? image.data
      : `data:${contentType};base64,${image.data}`;
  }
  if (Array.isArray(image.data)) return binaryToDataUrl(image.data, contentType);
  if (Array.isArray(image.buffer?.data)) return binaryToDataUrl(image.buffer.data, contentType);
  if (image.$binary?.base64) return `data:${contentType};base64,${image.$binary.base64}`;
  return "";
}

function getPossessionValue(record: AdminProperty) {
  const metadataValue = record.meta
    ?.match(/(?:^|·)\s*possession(?:\s+year)?\s*[:-]?\s*([^·]+)/i)?.[1]
    ?.trim();
  return [
    record.possessionYear,
    record.possession_year,
    record.possession,
    record.possessionStatus,
    record.possession_status,
    metadataValue,
    /^ready\s+to\s+move$/i.test(record.type) ? record.type : undefined,
  ].find((value) => value != null && String(value).trim() !== "");
}

export function mapAdminProperty(record: AdminProperty): Property {
  const gallery = (record.images || []).map(mapAdminImage).filter(Boolean);
  const fallbackImage = images.interior;
  const builtUpArea = record.area ?? record.builtUpArea;
  const meta =
    record.meta?.trim() ||
    [record.bhk, builtUpArea ? `${builtUpArea} sq.ft.` : "", record.furnishing]
      .filter(Boolean)
      .join(" · ") ||
    "Details available on request";
  const possessionYear = getPossessionValue(record);
  return {
    name: record.name,
    location: record.location,
    price: formatDisplayPrice(record.price),
    meta,
    type: record.type,
    image: gallery[0] || fallbackImage,
    gallery: gallery.length ? gallery : [fallbackImage],
    luxury: record.category === "luxury",
    category: record.category,
    ...(record.amenities ? { amenities: record.amenities } : {}),
    ...(record.description ? { description: record.description } : {}),
    ...(builtUpArea != null ? { builtUpArea } : {}),
    ...(record.parking != null ? { parking: record.parking } : {}),
    ...(record.floor != null ? { floor: record.floor } : {}),
    ...(record.furnishing ? { furnishing: record.furnishing } : {}),
    ...(possessionYear != null ? { possessionYear } : {}),
  };
}

export async function fetchListings(): Promise<Property[]> {
  try {
    const records = await getPublicListings();
    return records.map(mapAdminProperty);
  } catch (error) {
    console.error("Unable to load properties from the admin panel.", error);
    return [];
  }
}

export async function submitLead(payload: {
  name: string;
  phone: string;
  propertyName: string;
  source: string;
}) {
  const response = await fetch(`${adminApiUrl}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("Unable to save your request.");
}

export const defaultAmenities = [
  "2-wheeler parking",
  "Covered parking",
  "Power backup",
  "Security",
  "Lift access",
  "Clubhouse",
  "Landscaped garden",
  "24x7 concierge",
];

export function getAmenities(item: Property) {
  return item.amenities?.length ? item.amenities : defaultAmenities;
}

export function getAmenityIcon(amenity: string) {
  const icons: Record<string, string> = {
    "2-wheeler parking": "P",
    "Covered parking": "P",
    "Power backup": "✦",
    Security: "◇",
    "Lift access": "↕",
    Clubhouse: "⌂",
    "Landscaped garden": "❋",
    "24x7 concierge": "◷",
  };
  return icons[amenity] || "·";
}

export function priceInCrores(price: string) {
  const value = String(price)
    .replace(/₹|,/g, "")
    .trim()
    .match(/(\d+(?:\.\d+)?)\s*(Cr|Lac)?/i);
  if (!value) return 0;
  const amount = Number(value[1]);
  return value[2]?.toLowerCase() === "lac" ? amount / 100 : amount;
}

export function formatBuiltUpArea(value?: string | number) {
  const area = String(value ?? "").trim();
  if (!area) return "Not specified";
  return /sq\.?\s*ft/i.test(area) ? area : `${area} sq.ft.`;
}

export function matchesBudget(price: string, budget: string) {
  if (budget === "All") return true;
  const amount = priceInCrores(price);
  if (budget.endsWith("+")) return amount >= Number(budget.slice(0, -1));
  const [minimum = 0, maximum] = budget.split("-").map(Number);
  return maximum ? amount >= minimum && amount < maximum : amount >= minimum;
}

export const isValidPhone = (phone: string) => /^\d{10}$/.test(phone);
