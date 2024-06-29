import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

import {
  AllowedIds,
  Contact,
  AccountTypes,
  TUserRoles,
  IAddress,
} from "../../../../types";
import { ReportDoc } from "../../../report/database/interface";
import { ReviewDoc } from "../../../review/database/interface";

interface Guarantor {
  name: string;
  phone: string;
  address_text: string;
}

interface Identity {
  /** Type of identification document */
  type: AllowedIds;

  /** Image url of Identification document */
  idUrl: string;
}

interface Analytics {
  /** Total amount realized from completed deliveries */
  total_income: number;

  /** Total number of completed/delivered shipments */
  total_shipments: number;
}

/** Interface describing the `Rider` schema. */
export interface IRider {
  /** Account type */
  account_type: "rider";

  /** Rider's first name */
  first_name: string;

  /** Rider's last name */
  last_name: string;

  /** Rider's email address */
  email: string;

  /** Rider's phone numnber */
  phone: string;

  /** Rider's address info */
  address: Omit<IAddress, "addressId">;

  /** Image/avatar url */
  avatarUrl: string;

  /** Brief description of a rider */
  bio: string;

  /** Unique id */
  rider_id: string;

  /** Unique company id */
  company_id: string;

  /** A rider's login password */
  password: string;

  /** KYC verification status of a rider. KYC verification will be done using the `BlockPass` services. */
  verified_kyc: boolean;

  /** An array of url of identification documents provided by a rider*/
  identity: Identity[];

  /** A rider's motorcycle brand */
  bike_brand: string;

  /** A rider's vehicle plate number */
  plate_number: string;

  /** Details of a rider's guarantor */
  guarantor: Guarantor;

  /** Company under which rider is registered. Mostly for the purpose of population. */
  company: ObjectId;

  /** Activity status of a rider */
  status: "suspended" | "active";

  /** Warning counts after a rider faults */
  defaultCount: number;

  /** When user account gets suspended */
  suspendedAt: Date;

  /** Date when a user account should resume from suspension */
  unsuspendAt: Date;

  /** Tells when/if a driver is offline or online */
  presence: "online" | "offline";

  /** Tells if a rider is currently engaged with an active shipment (i.e. if they accepted any shipments). If true, they can't accept another one unless that shipment is marked as completed/delivered or cancelled. */
  engaged: boolean;

  /** Roles */
  roles: TUserRoles[];

  /** Gender */
  gender: "male" | "female";

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** Outstanding commission from completed shipment */
  outstanding_commision: number;

  /** Last time of notification */
  last_notified: Date | null;

  /** Number of notifications sent so far */
  notification_count: number;

  /** Rider is assigned a default dummy address. This property checks if it's true or false. After rider creation, it is expected that a request be made immediately to update rider's address, then this becomes false */
  defaultAddress: boolean;
}

export interface Virtuals {
  /** ( *virtual* ) Full name retrieved by concatinating `first_name` and `last_name` */
  fullName: string;
}

/** Interface describing custom methods associated with the `Rider` model */
export interface IRiderMethods {
  /** Verifies the provided password by comparing it with the password of the user. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with `userId`, `roles`, and `account_type` properties */
  createAccessToken: (expiresAt?: number) => string;

  /** Creates and returns a `jwt` token encoded with the `email`, `token`, `code`, and`account_type`  properties that will be sent when there's a request to reset a forgotten password.
   * @param maxLength The maximum length of the code generated. Defaults to 4
   * @param expiresAt The lifespan of the code generated. Defaults to  15. Example: 1 = 1 minute, 15 = 15 minutes
   */
  createResetPasswordToken: (
    maxLength?: number,
    expiresAt?: number
  ) => {
    code: number;
    token: string;
    email: string;
    account_type: AccountTypes;
  };

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, `account_type` and `token` properties which is required to be sent along when there's a request to verify a rider's email
   * @param maxLength The maximum length of the code generated. Defaults to 4
   * @param expiresAt The lifespan of the code generated. Defaults to  15. Example: 1 = 1 minute, 15 = 15 minutes
   */
  createEmailVerificationToken: (
    maxLength?: number,
    expiresAt?: number
  ) => {
    code: number;
    token: string;
    email: string;
    account_type: AccountTypes;
  };
}

/** Interface describing the `Rider` model
 * @description Defines custom `static` methods on `Rider` model
 */
export interface IRiderModel
  extends Model<IRider, {}, IRiderMethods, Virtuals> {
  /** Finds a rider by their `plate_number` property */
  findByPlateNumber(
    plate_number: string
  ): Promise<HydratedDocument<IRider, IRiderMethods>>;

  /** Finds a rider by their `email` */
  findByEmail(email: string): Promise<HydratedDocument<IRider, IRiderMethods>>;

  /** Finds a rider by their `company_id_number` property */
  findByCompanyIdNo(
    company_id_number: string
  ): Promise<HydratedDocument<IRider, IRiderMethods>>;

  /** Finds all riders by their `status` */
  findAllByStatus(
    status: "suspended" | "active"
  ): Promise<HydratedDocument<IRider, IRiderMethods>>[];
}

/** Interface describing the `Rider` mongo document */
export interface RiderDoc extends Document<{}, {}, IRider> {}
