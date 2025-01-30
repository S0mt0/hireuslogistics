"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROFILE_IMGS_COLLECTIONS_LIST = exports.PROFILE_IMGS_NAME_LIST = exports.USER_PROXIMITY = exports.RIDER_SHIPMENT_PROXIMITY = exports.SUBSCRIPTION_HASH = exports.MAX_DEFAULT_COUNT = exports.APP_NAME = exports.account_type = exports.timeIn = exports.accountsList = exports.accounts = exports.userRolesList = exports.userRoles = exports.shipmentCosts = void 0;
const library_1 = require("../../library");
/** Shipment price rates */
exports.shipmentCosts = {
    /** Cost for shipments whose travel time is less than or equal to 1 minute */
    COST_PER_MINUTE: 1000,
    /** Cost for shipments whose travel time is above 1 minute but less than or equal to 5 minutes */
    COST_ABOVE_1_BUT_NOT_5_MINUTES: 2300,
    /** Cost for shipments whose travel time  is above 5 minutes */
    COST_ABOVE_5_MINUTES: 5500,
};
/** User roles object */
exports.userRoles = {
    SUPER_ADMIN: "x-admin",
    ADMIN: "admin",
    EDITOR: "editor",
    MANAGER: "manager",
    COMPANY: "company",
    MARKETER: "marketer",
    /** (CRO) Customer Relations Officer */
    CRO: "cro",
    USER: "user",
    AGENT: "agent",
};
/** User roles list */
exports.userRolesList = [
    "x-admin",
    "admin",
    "editor",
    "manager",
    "marketer",
    "cro",
    "user",
    "company",
    "agent",
];
/** **Account Types** object */
exports.accounts = {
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
    /** `agent` account type */
    AGENT: "agent",
};
/** List of account types */
exports.accountsList = [
    "admin",
    "personal",
    "vendor",
    "company",
    "rider",
    "agent",
];
/** Time in `minute`, ` hour` and `day` expressed in `milliseconds` */
exports.timeIn = {
    /** Time in `minutes` expressed in `milliseconds` */
    minutes: (0, library_1.generateMinutes)(),
    /** Time in `hours` expressed in `milliseconds` */
    hours: (0, library_1.generateHours)(),
    /** Time in `days` expressed in `milliseconds` */
    days: (0, library_1.generateDays)(),
};
/** string => `account_type` */
exports.account_type = "account_type";
/** string => `HireUs Logistics` */
exports.APP_NAME = "HireUs Logistics";
exports.MAX_DEFAULT_COUNT = 3;
exports.SUBSCRIPTION_HASH = "hireus-logistics-vendor-subscription";
exports.RIDER_SHIPMENT_PROXIMITY = 5000;
exports.USER_PROXIMITY = 5000;
exports.PROFILE_IMGS_NAME_LIST = [
    "Garfield",
    "Tinkerbell",
    "Annie",
    "Loki",
    "Cleo",
    "Angel",
    "Bob",
    "Mia",
    "Coco",
    "Gracie",
    "Bear",
    "Bella",
    "Abby",
    "Harley",
    "Cali",
    "Leo",
    "Luna",
    "Jack",
    "Felix",
    "Kiki",
];
exports.PROFILE_IMGS_COLLECTIONS_LIST = [
    "notionists-neutral",
    "adventurer-neutral",
    "fun-emoji",
];
//# sourceMappingURL=index.js.map