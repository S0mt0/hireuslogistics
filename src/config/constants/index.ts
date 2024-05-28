import { generateDays, generateHours, generateMinutes } from "../../library";

/** Shipment price rates */
// export const shipmentCosts = {
//   COST_PER_MILE: 1000,
//   COST_PER_KM: 700,
//   COST_PER_MINUTE: 200,
//   COST_PER_HOUR: 1200,
// };

export const shipmentCosts = {
  COST_PER_MINUTE: 800,
  COST_PER_ABOVE_2_MINUTE: 2000,
};

/** User roles object */
export const UserRoles = {
  SUPER_ADMIN: "super admin",
  ADMIN: "admin",
  EDITOR: "editor",
  MANAGER: "manager",
  MARKETER: "marketer",
  /** (CRO) Customer Relations Officer */
  CRO: "cro",
  USER: "user",
};

/** User roles list */
export const userRolesList = [
  "super admin",
  "admin",
  "editor",
  "manager",
  "marketer",
  "cro",
  "user",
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
};

/** List of account types */
export const accountsList = ["admin", "personal", "vendor", "company"];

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
