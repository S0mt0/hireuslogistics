import { CancellationReason } from "../../../services/shipment-cancellation-reason/database/interface";
import { Business, Package } from "../../../types";

export const business_category: Business[] = [
  "food & beverage",
  "retail",
  "health & beauty",
  "home & garden",
  "electronics",
  "clothing & accessories",
  "automotive",
  "entertainment",
  "sports & fitness",
  "arts & craft",
  "pets & animals",
  "travel & tourism",
  "professional services",
  "financial services",
  "education & training",
  "events & occassions",
  "real estate",
  "technology & software",
  "media & publishing",
  "nonprofit & community services",
  "others",
];

export const package_category: Package[] = [
  "document",
  "clothing",
  "grocery",
  "industrial materials",
  "gadget",
  "books",
  "large items",
  "food items",
  "medical supply",
  "artwork",
  "personal items",
  "beauty & cosmetics",
  "others",
];

export const allowedShipmentStati = [
  "pending",
  "accepted",
  "ongoing",
  "cancelled",
  "delivered",
];

export const allowedPaymentMethods = ["cash", "bank transfer", "card"];

export const supportedDistanceUnits = ["km", "kilometer", "mi", "mile"];

export const supportedCurrencies = ["Naira", "NGN", "NAIRA"];

export const cancellationReasons: CancellationReason[] = [
  "long waiting time",
  "long pickup time",
  "receiver is not available",
  "rider was rude",
  "poor communication with rider",
  "shipment was no longer necessary",
  "others",
];
