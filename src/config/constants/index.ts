import { generateDays, generateHours, generateMinutes } from "../../library";

/** Shipment price rates */
export const shipmentCosts = {

    BASE_FEE: 1000, // Fixed charge
     PER_KM_RATE: 200, // ₦200 per km
     PER_MINUTE_RATE: 100, // ₦50 per minute


  // /** Cost for shipments whose travel time is less than or equal to 1 minute */
  // COST_PER_MINUTE: 1500,

  // /** Cost for shipments whose travel time is above 1 minute but less than or equal to 5 minutes */
  // COST_ABOVE_1_BUT_NOT_5_MINUTES: 3300,

  // /** Cost for shipments whose travel time  is above 5 minutes */
  // COST_ABOVE_5_MINUTES: 5500,
};

/** User roles object */
export const userRoles = {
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
export const userRolesList = [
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

  /** `agent` account type */
  AGENT: "agent",
};

/** List of account types */
export const accountsList = [
  "admin",
  "personal",
  "vendor",
  "company",
  "rider",
  "agent",
];

/** Time in `minute`, ` hour` and `day` expressed in `milliseconds` */
export const timeIn = {
  /** Time in `minutes` expressed in `milliseconds` */
  minutes: generateMinutes(),
  /** Time in `hours` expressed in `milliseconds` */
  hours: generateHours(),
  /** Time in `days` expressed in `milliseconds` */
  days: generateDays(),
};

/** string => `account_type` */
export const account_type = "account_type";

/** string => `HireUs Logistics` */
export const APP_NAME = "HireUs Logistics";

export const MAX_DEFAULT_COUNT = 3;

export const SUBSCRIPTION_HASH = "hireus-logistics-vendor-subscription";

export const RIDER_SHIPMENT_PROXIMITY = 5000;

export const USER_PROXIMITY = 5000;

export const PROFILE_IMGS_NAME_LIST = [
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

export const PROFILE_IMGS_COLLECTIONS_LIST = [
  "notionists-neutral",
  "adventurer-neutral",
  "fun-emoji",
];
