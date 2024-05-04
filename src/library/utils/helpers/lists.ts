import { CancellationReason } from "../../../services/cancellation-reason/database/interface";
import { Business, Package } from "../../../types";

/** Available business categories */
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

/** Available package/shipment categories */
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

/** Supported payment methods */
export const allowedPaymentMethods = ["cash", "bank transfer", "card"];

/** Supported distance/length units */
export const supportedDistanceUnits = ["km", "kilometer", "mi", "mile"];

/** Supported payment currencies */
export const supportedCurrencies = ["Naira", "NGN", "NAIRA"];

/** Available reasons for cancelling a shipment */
export const cancellationReasons: CancellationReason[] = [
  "long waiting time",
  "long pickup time",
  "receiver is not available",
  "rider was rude",
  "poor communication with rider",
  "shipment was no longer necessary",
  "others",
];

export const identityTypes = ["driver_license", "nin", "voter_card"];

export const roles = ["admin", "company", "rider", "vendor", "personal"];

/** **Account Types** object */
export const accounts = {
  /** `admin` account type */
  ADMIN: "admin",

  /** `company` account type */
  COMPANY: "company",

  /** `personal` account type */
  PERSONAL: "personal",

  /** `vendor` account type */
  VENDOR: "vendor",

  /** `rider` account type */
  RIDER: "rider",
};
