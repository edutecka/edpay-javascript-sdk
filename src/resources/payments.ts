import type { PaymentCreateOptions, PrivateCheckoutOptions, PublicCheckoutOptions, LinkCheckoutOptions, CheckoutMethodOptions, EDPayWalletChallengeOptions, EDPayWalletChallengeCancellationResponse, EDPayWalletPaymentAttemptResponse, EDPayWalletPaymentChallengeResponse } from "../types.js";

export class PaymentsResource {
  constructor(private readonly client: { request: (method: string, path: string, body?: unknown, headers?: Record<string, string>, authenticated?: boolean) => Promise<any> }) {}

  async create(options: PaymentCreateOptions): Promise<EDPayWalletPaymentChallengeResponse> {
    const { idempotencyKey, ...payload } = options;
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }
    return this.client.request("POST", "/v1/payments", payload, headers);
  }

  async privateCheckout(paymentId: string, options: PrivateCheckoutOptions & { method: "edpay_wallet" }): Promise<EDPayWalletPaymentAttemptResponse>;
  async privateCheckout(paymentId: string, options: PrivateCheckoutOptions): Promise<any>;
  async privateCheckout(paymentId: string, options: PrivateCheckoutOptions): Promise<any> {
    const { idempotencyKey, accountNumber, authorizationMode, ...payload } = options;
    if (options.method === "edpay_wallet" && accountNumber !== undefined && !["device_approval", "email_code"].includes(authorizationMode ?? "device_approval")) {
      throw new TypeError("EDPay Wallet account-number confirmation requires device_approval or email_code.");
    }
    if (accountNumber !== undefined) (payload as Record<string, unknown>).account_number = accountNumber;
    if (options.method === "edpay_wallet") {
      (payload as Record<string, unknown>).authorization_mode = authorizationMode ?? (accountNumber === undefined ? "totp_code" : "device_approval");
    } else if (authorizationMode !== undefined) {
      (payload as Record<string, unknown>).authorization_mode = authorizationMode;
    }
    return this.client.request(
      "POST",
      `/v1/payments/${encodeURIComponent(paymentId)}/private-checkout`,
      payload,
      { "Idempotency-Key": idempotencyKey }
    );
  }

  /**
   * Starts EDPay Wallet device approval (default for account numbers), email
   * confirmation, or a QR challenge on an existing payment intent.
   */
  async createEdpayWalletChallenge(
    paymentId: string,
    options: EDPayWalletChallengeOptions,
  ): Promise<EDPayWalletPaymentAttemptResponse> {
    const mode = options.authorizationMode ?? (options.accountNumber === undefined ? "totp_code" : "device_approval");
    if ((mode === "device_approval" || mode === "email_code") && options.accountNumber === undefined) {
      throw new TypeError("EDPay account confirmation requires an account number.");
    }
    if (mode === "totp_code" && options.accountNumber !== undefined) {
      throw new TypeError("QR confirmation must omit the account number.");
    }
    const body: Record<string, unknown> = { authorization_mode: mode };
    if (options.accountNumber !== undefined) body.account_number = options.accountNumber;
    return this.client.request(
      "POST",
      `/v1/payments/${encodeURIComponent(paymentId)}/edpay-wallet-challenges`,
      body,
      { "Idempotency-Key": options.idempotencyKey },
    );
  }

  /** Read the active challenge state after a retry or page reload. */
  async getEdpayWalletChallenge(paymentId: string, challengeId: string): Promise<EDPayWalletPaymentAttemptResponse> {
    return this.client.request("GET", `/v1/payments/${encodeURIComponent(paymentId)}/edpay-wallet-challenges/${encodeURIComponent(challengeId)}`);
  }

  async publicCheckout(paymentId: string, options: PublicCheckoutOptions): Promise<any> {
    const { idempotencyKey, ...payload } = options;
    return this.client.request("POST", `/v1/payments/${encodeURIComponent(paymentId)}/public-checkout`, payload, { "Idempotency-Key": idempotencyKey });
  }

  async linkCheckout(paymentId: string, options: LinkCheckoutOptions): Promise<any> {
    const { idempotencyKey, ...payload } = options;
    return this.client.request("POST", `/v1/payments/${encodeURIComponent(paymentId)}/link-checkout`, payload, { "Idempotency-Key": idempotencyKey });
  }

  /** Lists executions with their checkout mode and sessions with no submission. */
  async listCheckouts(paymentId: string): Promise<any> {
    return this.client.request("GET", `/v1/payments/${encodeURIComponent(paymentId)}/checkouts`);
  }

  /** Cancel a pending EDPay Wallet challenge without cancelling the payment itself. */
  async cancelEdpayWalletChallenge(paymentId: string, challengeId: string, generation: number, idempotencyKey: string): Promise<EDPayWalletChallengeCancellationResponse> {
    return this.client.request(
      "DELETE",
      `/v1/payments/${encodeURIComponent(paymentId)}/edpay-wallet-challenges/${encodeURIComponent(challengeId)}`,
      { generation },
      { "Idempotency-Key": idempotencyKey }
    );
  }

  async getCheckout(token: string): Promise<any> {
    return this.client.request("GET", `/v1/payments/checkouts/${encodeURIComponent(token)}`, undefined, undefined, false);
  }

  async submitCheckoutPayment(token: string, options: CheckoutMethodOptions): Promise<any> {
    const { idempotencyKey, ...payload } = options;
    return this.client.request("POST", `/v1/payments/checkouts/${encodeURIComponent(token)}/payment`, payload, { "Idempotency-Key": idempotencyKey }, false);
  }

  async retrieveCheckoutPayment(token: string): Promise<any> {
    return this.client.request("GET", `/v1/payments/checkouts/${encodeURIComponent(token)}/payment`, undefined, undefined, false);
  }

  async framePolicy(token: string): Promise<any> {
    return this.client.request("GET", `/v1/payments/checkouts/${encodeURIComponent(token)}/frame-policy`, undefined, undefined, false);
  }

  async list(limit = 50): Promise<any> {
    const query = new URLSearchParams({ limit: String(limit) });
    return this.client.request("GET", `/v1/payments?${query}`);
  }

  async retrieve(paymentId: string): Promise<any> {
    return this.client.request("GET", `/v1/payments/${encodeURIComponent(paymentId)}`);
  }

  async listEvents(paymentId: string): Promise<any> {
    return this.client.request("GET", `/v1/payments/${encodeURIComponent(paymentId)}/events`);
  }

}
