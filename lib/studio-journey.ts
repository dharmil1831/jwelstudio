import type { GenerationMode, Placement, Shot } from "@/lib/style-options";
import type { VideoCastId } from "@/lib/video-presets";

export type StudioCreatePath = "model" | "background" | "video" | "batch";

export type JewelryPieceId =
  | "necklaces"
  | "earrings"
  | "rings"
  | "bracelets"
  | "sets";

export type JewelryPiece = {
  id: JewelryPieceId;
  label: string;
  blurb: string;
  placement: Placement;
  shot: Shot;
  modelImage: string;
  productImage: string;
};

export type CreatePathCard = {
  id: StudioCreatePath;
  label: string;
  hint: string;
  detail: string;
  image: string;
  cta: string;
  needsPiece: boolean;
  planNote?: string;
};

/** First-step create paths — Jwelpixel features, not a 2-card clone. */
export const CREATE_PATHS: CreatePathCard[] = [
  {
    id: "model",
    label: "On-model look",
    hint: "Worn on a person",
    detail: "Campaign portraits with your jewelry styled on a model.",
    image: "/mobile-looks/look-bridal.jpg",
    cta: "Choose piece",
    needsPiece: true,
  },
  {
    id: "background",
    label: "Catalog still",
    hint: "Product on backdrop",
    detail: "Clean stills for WhatsApp, Instagram, and store listings.",
    image: "/mobile-looks/product-gold.jpg",
    cta: "Choose piece",
    needsPiece: true,
  },
  {
    id: "video",
    label: "Motion video",
    hint: "Short jewelry clip",
    detail:
      "Write a prompt, pick ratio, upload logo — ~12s clip with optional brand end card.",
    image: "/mobile-looks/look-glamour.jpg",
    cta: "Choose piece",
    needsPiece: true,
    planNote: "Diamond",
  },
  {
    id: "batch",
    label: "Batch set",
    hint: "Many pieces at once",
    detail: "Upload a set of jewelry photos and generate matching looks together.",
    image: "/mobile-looks/product-navy.jpg",
    cta: "Open batch studio",
    needsPiece: false,
  },
];

export const JEWELRY_PIECES: JewelryPiece[] = [
  {
    id: "necklaces",
    label: "Necklace / chain",
    blurb: "Pendants, harams, mangalsutra",
    placement: "neck",
    shot: "editorial",
    modelImage: "/mobile-looks/look-bridal.jpg",
    productImage: "/mobile-looks/product-gold.jpg",
  },
  {
    id: "earrings",
    label: "Earrings",
    blurb: "Studs, drops, jhumkas",
    placement: "ears",
    shot: "side_profile",
    modelImage: "/mobile-looks/look-beauty.jpg",
    productImage: "/mobile-looks/product-blush.jpg",
  },
  {
    id: "rings",
    label: "Rings",
    blurb: "Solitaires, bands, cocktail",
    placement: "finger",
    shot: "hands_macro",
    modelImage: "/mobile-looks/look-glamour.jpg",
    productImage: "/mobile-looks/product-white.jpg",
  },
  {
    id: "bracelets",
    label: "Bracelet / bangle",
    blurb: "Cuffs, tennis, kada",
    placement: "wrist",
    shot: "hands_macro",
    modelImage: "/mobile-looks/look-outdoor.jpg",
    productImage: "/mobile-looks/product-navy.jpg",
  },
  {
    id: "sets",
    label: "Set / multi-piece",
    blurb: "Necklace + earrings together",
    placement: "multi_piece",
    shot: "editorial",
    modelImage: "/mobile-looks/look-couple.jpg",
    productImage: "/mobile-looks/product-portrait.jpg",
  },
];

export function pieceById(id: JewelryPieceId): JewelryPiece {
  return JEWELRY_PIECES.find((item) => item.id === id) ?? JEWELRY_PIECES[0]!;
}

export function pathLabel(path: StudioCreatePath): string {
  return CREATE_PATHS.find((item) => item.id === path)?.label ?? path;
}

export function studioTabForPath(path: StudioCreatePath): StudioCreatePath {
  return path;
}

export function modeForPath(path: StudioCreatePath): GenerationMode {
  if (path === "background" || path === "batch") return "background";
  return "model";
}

export function videoCastForPath(
  path: StudioCreatePath,
  preferModel: boolean,
): VideoCastId {
  if (path !== "video") return "product";
  return preferModel ? "model" : "product";
}
