import {
  AirVent,
  AppWindow,
  ArrowUpDown,
  Bath,
  BedDouble,
  Car,
  Cctv,
  ChefHat,
  Clock,
  CookingPot,
  Fence,
  FileCheck2,
  Fingerprint,
  FireExtinguisher,
  Heater,
  KeyRound,
  LampDesk,
  Layers2,
  Motorbike,
  PawPrint,
  Refrigerator,
  ShieldUser,
  Shirt,
  Sparkles,
  Sun,
  WashingMachine,
  Wifi,
  type LucideIcon,
} from "lucide-react";

/** Same codes as the backend list (contracts/property-listing/amenities.ts); labels are in `amenities-*.json`. */
export const AMENITY_ICONS = {
  private_bathroom: Bath,
  air_conditioner: AirVent,
  loft: Layers2,
  kitchen: CookingPot,
  water_heater: Heater,
  fridge: Refrigerator,
  washing_machine: WashingMachine,
  bed: BedDouble,
  wardrobe: Shirt,
  desk: LampDesk,
  window: AppWindow,
  balcony: Fence,
  wifi: Wifi,
  motorbike_parking: Motorbike,
  car_parking: Car,
  elevator: ArrowUpDown,
  shared_laundry: WashingMachine,
  drying_area: Sun,
  cleaning: Sparkles,
  smart_lock: Fingerprint,
  camera: Cctv,
  guard: ShieldUser,
  fire_safety: FireExtinguisher,
  free_hours: Clock,
  no_shared_owner: KeyRound,
  cooking_allowed: ChefHat,
  pets_allowed: PawPrint,
  residence_registration: FileCheck2,
} satisfies Record<string, LucideIcon>;

export type ListingAmenity = keyof typeof AMENITY_ICONS;

export const AMENITY_GROUPS = [
  {
    key: "room",
    items: [
      "private_bathroom",
      "air_conditioner",
      "loft",
      "kitchen",
      "water_heater",
      "fridge",
      "washing_machine",
      "bed",
      "wardrobe",
      "desk",
      "window",
      "balcony",
    ],
  },
  {
    key: "shared",
    items: [
      "wifi",
      "motorbike_parking",
      "car_parking",
      "elevator",
      "shared_laundry",
      "drying_area",
      "cleaning",
    ],
  },
  { key: "safety", items: ["smart_lock", "camera", "guard", "fire_safety"] },
  {
    key: "rules",
    items: [
      "free_hours",
      "no_shared_owner",
      "cooking_allowed",
      "pets_allowed",
      "residence_registration",
    ],
  },
] as const satisfies ReadonlyArray<{ key: string; items: readonly ListingAmenity[] }>;

/** What people looking for a room ask about first; the rest follows in group order. */
const ASKED_FIRST: ListingAmenity[] = [
  "private_bathroom",
  "air_conditioner",
  "loft",
  "kitchen",
  "wifi",
  "motorbike_parking",
  "free_hours",
  "no_shared_owner",
  "smart_lock",
];

export function previewAmenities(amenities: ListingAmenity[], limit: number) {
  const first = ASKED_FIRST.filter((code) => amenities.includes(code));
  return [...first, ...amenities.filter((code) => !first.includes(code))].slice(0, limit);
}

export type ListingHighlight = {
  code:
    | "RATING"
    | "PRICE"
    | "SPACE"
    | "UTILITIES"
    | "SELF_CONTAINED"
    | "FURNISHED"
    | "SECURITY"
    | "FREEDOM";
  values: Record<string, number>;
  amenities: ListingAmenity[];
};
