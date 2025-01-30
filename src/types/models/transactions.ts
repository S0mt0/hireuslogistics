import { Document, Types } from "mongoose";

export interface ITransaction {
  ref: string;
  customer_id: string | Types.ObjectId;
  shipment_tracking: string,
  subscription_id: string;
  subscription_plan: "monthly" | "annual";
  amount: string;
  initiatedAt: Date | null;
  type: "rider-payment" | "vendor-subscription" | "user-checkout";
  transaction_id: string;
  status: boolean;
}

export interface TransactionDoc extends Document<{}, {}, ITransaction> {}
