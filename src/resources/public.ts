import type {
  EDPayPaymentMethodsResponse,
  EDPayWalletChallengeConfirmationResponse,
  EDPayWalletChallengeOptions,
  EDPayWalletChallengeResponse,
  EDPayWalletPublicChallengeCancellationResponse,
  EDPayWalletChallengeResendResponse,
} from "../types.js";

export class PublicResource {
  constructor(private readonly client: { request: (method: string, path: string, body?: unknown, headers?: Record<string, string>, authenticated?: boolean) => Promise<any> }) {}

  async listPaymentMethods(): Promise<EDPayPaymentMethodsResponse> {
    return this.client.request("GET", "/v1/public/payment-methods", undefined, undefined, false);
  }

  /**
   * Starts EDPay Wallet authorization for a payment checkout token. This is a
   * buyer-scoped public request and never sends the client's partner keys.
   */
  async createCheckoutWalletChallenge(
    checkoutToken: string,
    options: EDPayWalletChallengeOptions,
  ): Promise<EDPayWalletChallengeResponse> {
    this.validateWalletChallenge(options);
    const body: Record<string, unknown> = {
      authorization_mode: options.authorizationMode ?? (options.accountNumber === undefined ? "totp_code" : "device_approval"),
    };
    if (options.accountNumber !== undefined) body.account_number = options.accountNumber;
    return this.client.request(
      "POST",
      `/v1/payments/checkouts/${encodeURIComponent(checkoutToken)}/edpay-wallet/challenge`,
      body,
      { "Idempotency-Key": options.idempotencyKey },
      false,
    );
  }

  /** Starts EDPay Wallet authorization for a hosted invoice checkout link. */
  async createInvoiceWalletChallenge(
    invoiceLinkId: string,
    options: EDPayWalletChallengeOptions,
  ): Promise<EDPayWalletChallengeResponse> {
    this.validateWalletChallenge(options);
    const body: Record<string, unknown> = {
      authorization_mode: options.authorizationMode ?? (options.accountNumber === undefined ? "totp_code" : "device_approval"),
    };
    if (options.accountNumber !== undefined) body.account_number = options.accountNumber;
    return this.client.request(
      "POST",
      `/v1/invoices/checkouts/${encodeURIComponent(invoiceLinkId)}/edpay-wallet/challenge`,
      body,
      { "Idempotency-Key": options.idempotencyKey },
      false,
    );
  }

  /** Cancels the active challenge for a hosted payment checkout without cancelling its payment. */
  async cancelCheckoutWalletChallenge(
    checkoutToken: string,
    challengeId: string,
    generation: number,
    idempotencyKey: string,
  ): Promise<EDPayWalletPublicChallengeCancellationResponse> {
    return this.cancelHostedWalletChallenge(
      `/v1/payments/checkouts/${encodeURIComponent(checkoutToken)}/edpay-wallet/challenge/cancel`,
      challengeId,
      generation,
      idempotencyKey,
    );
  }

  /** Cancels the active challenge for a hosted invoice checkout without cancelling the invoice. */
  async cancelInvoiceWalletChallenge(
    invoiceLinkId: string,
    challengeId: string,
    generation: number,
    idempotencyKey: string,
  ): Promise<EDPayWalletPublicChallengeCancellationResponse> {
    return this.cancelHostedWalletChallenge(
      `/v1/invoices/checkouts/${encodeURIComponent(invoiceLinkId)}/edpay-wallet/challenge/cancel`,
      challengeId,
      generation,
      idempotencyKey,
    );
  }

  /** Re-sends the same active email code for a hosted payment checkout. */
  async resendCheckoutWalletChallenge(
    checkoutToken: string,
    challengeId: string,
    generation: number,
  ): Promise<EDPayWalletChallengeResendResponse> {
    return this.resendHostedWalletChallenge(
      `/v1/payments/checkouts/${encodeURIComponent(checkoutToken)}/edpay-wallet/challenge/resend`,
      challengeId,
      generation,
    );
  }

  /** Re-sends the same active email code for a hosted invoice checkout. */
  async resendInvoiceWalletChallenge(
    invoiceLinkId: string,
    challengeId: string,
    generation: number,
  ): Promise<EDPayWalletChallengeResendResponse> {
    return this.resendHostedWalletChallenge(
      `/v1/invoices/checkouts/${encodeURIComponent(invoiceLinkId)}/edpay-wallet/challenge/resend`,
      challengeId,
      generation,
    );
  }

  private async resendHostedWalletChallenge(
    path: string,
    challengeId: string,
    generation: number,
  ): Promise<EDPayWalletChallengeResendResponse> {
    return this.client.request("POST", path, { challenge_id: challengeId, generation }, undefined, false);
  }

  private async cancelHostedWalletChallenge(
    path: string,
    challengeId: string,
    generation: number,
    idempotencyKey: string,
  ): Promise<EDPayWalletPublicChallengeCancellationResponse> {
    return this.client.request(
      "POST",
      path,
      { challenge_id: challengeId, generation },
      { "Idempotency-Key": idempotencyKey },
      false,
    );
  }

  private validateWalletChallenge(options: EDPayWalletChallengeOptions): void {
    const mode = options.authorizationMode ?? (options.accountNumber === undefined ? "totp_code" : "device_approval");
    if ((mode === "email_code" || mode === "device_approval") && options.accountNumber === undefined) {
      throw new TypeError("EDPay account confirmation requires an account number.");
    }
    if (mode === "totp_code" && options.accountNumber !== undefined) {
      throw new TypeError("QR confirmation must omit the account number.");
    }
  }

  /** Confirms an 8-digit EDPay Wallet panel code; partner keys are not sent. */
  async confirmWalletChallengeCode(
    challengeId: string,
    generation: number,
    confirmationCode: string,
    idempotencyKey: string,
  ): Promise<EDPayWalletChallengeConfirmationResponse> {
    return this.client.request(
      "POST",
      "/v1/payments/edpay-wallet/confirm-code",
      { challenge_id: challengeId, generation, confirmation_code: confirmationCode },
      { "Idempotency-Key": idempotencyKey },
      false,
    );
  }
}
