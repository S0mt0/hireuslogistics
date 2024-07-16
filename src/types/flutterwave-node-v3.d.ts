declare module "flutterwave-node-v3" {
  interface PaymentInitializationPayload {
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

    /** Plan/Subscription Id */
    payment_plan?: string;
  }

  interface PaymentInitializationResponse {
    status: string;
    message: string;
    data: {
      link: string;
    };
  }

  interface VerifyData {
    id: string;
    [key: string]: any;
  }

  interface PaymentVerificationResponse {
    status?: string;
    message?: string;
    data?: {
      status: string;
      amount: string;
      currency: string;
    };

    [key: string]: any;
  }

  class Flutterwave {
    constructor(publicKey: string, secretKey: string);
    Payment: {
      initialize(
        payload: PaymentInitializationPayload
      ): Promise<PaymentInitializationResponse>;
    };
    Transaction: {
      verify(VerifyData): Promise<PaymentVerificationResponse>;
    };
  }

  export = Flutterwave;
}
