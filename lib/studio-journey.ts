import type { GenerationMode, Placement, Shot } from "@/lib/style-options";

export type StudioShotType = "model" | "background";

export type JewelryCategoryId =
  | "necklaces"
  | "earrings"
  | "rings"
  | "bracelets"
  | "watches";

export type JewelryCategory = {
  id: JewelryCategoryId;
  label: string;
  placement: Placement;
  shot: Shot;
  modelImage: string;
  productImage: string;
};

export const STUDIO_SHOT_TYPES: {
  id: StudioShotType;
  mode: GenerationMode;
  label: string;
  hint: string;
  image: string;
}[] = [
  {
    id: "model",
    mode: "model",
    label: "Model shot",
    hint: "Jewelry worn on a model",
    image: "/mobile-looks/look-bridal.jpg",
  },
  {
    id: "background",
    mode: "background",
    label: "Product shot",
    hint: "Clean catalog product photo",
    image: "/mobile-looks/product-gold.jpg",
  },
];

export const JEWELRY_CATEGORIES: JewelryCategory[] = [
  {
    id: "necklaces",
    label: "Necklaces",
    placement: "neck",
    shot: "editorial",
    modelImage: "/mobile-looks/look-bridal.jpg",
    productImage: "/mobile-looks/product-gold.jpg",
  },
  {
    id: "earrings",
    label: "Earrings",
    placement: "ears",
    shot: "side_profile",
    modelImage: "/mobile-looks/look-beauty.jpg",
    productImage: "/mobile-looks/product-blush.jpg",
  },
  {
    id: "rings",
    label: "Rings",
    placement: "finger",
    shot: "hands_macro",
    modelImage: "/mobile-looks/look-glamour.jpg",
    productImage: "/mobile-looks/product-white.jpg",
  },
  {
    id: "bracelets",
    label: "Bracelets",
    placement: "wrist",
    shot: "hands_macro",
    modelImage: "/mobile-looks/look-outdoor.jpg",
    productImage: "/mobile-looks/product-navy.jpg",
  },
  {
    id: "watches",
    label: "Watches",
    placement: "wrist",
    shot: "catalog",
    modelImage: "/mobile-looks/look-tuxedo.jpg",
    productImage: "/mobile-looks/product-black.jpg",
  },
];

export function categoryById(id: JewelryCategoryId): JewelryCategory {
  return (
    JEWELRY_CATEGORIES.find((item) => item.id === id) ?? JEWELRY_CATEGORIES[0]!
  );
}
