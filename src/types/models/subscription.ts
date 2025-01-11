import { Document } from "mongoose";

export interface ISubscription {
  name: string;

  subscriptionId: string;

  description: string;

  features: string[];

  plan_data: {
    monthly: {
      price: string;
      currency: string;
      discount: string;
    };

    annual: {
      price: string;
      currency: string;
      discount: string;
    };
  };

  plans: ("monthly" | "annual")[];

  active: boolean;

  discount: string;
}

export interface SubscriptionDoc extends Document<{}, {}, ISubscription> {}
