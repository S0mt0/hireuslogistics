"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roles = exports.identityTypes = exports.cancellationReasons = exports.supportedCurrencies = exports.supportedDistanceUnits = exports.allowedPaymentMethods = exports.allowedShipmentStati = exports.package_category = exports.business_category = void 0;
/** Available business categories */
exports.business_category = [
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
exports.package_category = [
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
exports.allowedShipmentStati = [
    "pending",
    "accepted",
    "ongoing",
    "cancelled",
    "delivered",
];
/** Supported payment methods */
exports.allowedPaymentMethods = ["cash", "bank transfer"];
/** Supported distance/length units */
exports.supportedDistanceUnits = ["km", "kilometer", "mi", "mile"];
/** Supported payment currencies */
exports.supportedCurrencies = ["Naira", "NGN", "NAIRA"];
/** Available reasons for cancelling a shipment */
exports.cancellationReasons = [
    "long waiting time",
    "long pickup time",
    "receiver is not available",
    "rider was rude",
    "poor communication with rider",
    "shipment was no longer necessary",
    "others",
];
exports.identityTypes = ["driving_license", "national_id", "passport"];
exports.roles = [
    "admin",
    "company",
    "rider",
    "vendor",
    "personal",
    "company",
];
//# sourceMappingURL=lists.js.map