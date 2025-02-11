export interface PaymentInitializationPayload {
  tx_ref: string;
  amount: string;
  currency?: string;
  redirect_url: string;
  payment_options?: "card" | "banktransfer" | "nqr" | "account" | string;
  customer: {
    email: string;
    phonenumber?: string;
    name?: string;
  };
  customizations?: {
    title?: string;
    description?: string;
    logo?: string;
  };
  meta?: {
    consumer_id?: string;
    subscription_id?: string;
    subscription_plan?: "monthly" | "annual";

    [key: string]: any;
  };

  payload_hash?: any;
  subaccounts?: any[];

  /** Plan/Subscription Id */
  payment_plan?: string;
}

export interface PaymentInitializationResponse {
  status: string;
  message: string;
  data: {
    link: string;
  };
}

export interface PaymentVerificationResponse {
  status: string;
  message: string;
  data: {
    id: number;
    tx_ref: string;
    flw_ref: string;
    device_fingerprint: string;
    amount: number;
    currency: string;
    charged_amount: number;
    app_fee: number;
    merchant_fee: number;
    processor_response: string;
    auth_model: string;
    ip: string;
    narration: string;
    status: string;
    payment_type: string;
    created_at: string;
    account_id: number;
    card: {
      first_6digits: string;
      last_4digits: string;
      issuer: string;
      country: string;
      type: string;
      token: string;
      expiry: string;
    };
    meta: any;
    amount_settled: number;
    customer: {
      id: number | string;
      name: string;
      phone_number: string;
      email: string;
      created_at: string;
    };
  };
}


export interface VirtualAccountPayload {
  tx_ref: string;
  email: string; 
  redirect_url?: string;
  fullname: string;
  amount: number;
  currency: string;
  phone_number: string;
  meta?: Record<string, any>;
  customizations?: {
    title: string;
    logo: string;
  };
  subaccounts?: any[];
  narration?: string;
  is_permanent: boolean;
}



