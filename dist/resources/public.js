"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicResource = void 0;
class PublicResource {
    client;
    constructor(client) {
        this.client = client;
    }
    async listPaymentMethods() {
        return this.client.request("GET", "/v1/public/payment-methods", undefined, undefined, false);
    }
    /**
     * Starts EDPay Wallet authorization for a payment checkout token. This is a
     * buyer-scoped public request and never sends the client's partner keys.
     */
    async createCheckoutWalletChallenge(checkoutToken, options) {
        this.validateWalletChallenge(options);
        const body = { authorization_mode: options.authorizationMode };
        if (options.accountNumber !== undefined)
            body.account_number = options.accountNumber;
        return this.client.request("POST", `/v1/payments/checkouts/${encodeURIComponent(checkoutToken)}/edpay-wallet/challenge`, body, { "Idempotency-Key": options.idempotencyKey }, false);
    }
    /** Starts EDPay Wallet authorization for a hosted invoice checkout link. */
    async createInvoiceWalletChallenge(invoiceLinkId, options) {
        this.validateWalletChallenge(options);
        const body = { authorization_mode: options.authorizationMode };
        if (options.accountNumber !== undefined)
            body.account_number = options.accountNumber;
        return this.client.request("POST", `/v1/invoices/checkouts/${encodeURIComponent(invoiceLinkId)}/edpay-wallet/challenge`, body, { "Idempotency-Key": options.idempotencyKey }, false);
    }
    /** Cancels the active challenge for a hosted payment checkout without cancelling its payment. */
    async cancelCheckoutWalletChallenge(checkoutToken, challengeId, generation, idempotencyKey) {
        return this.cancelHostedWalletChallenge(`/v1/payments/checkouts/${encodeURIComponent(checkoutToken)}/edpay-wallet/challenge/cancel`, challengeId, generation, idempotencyKey);
    }
    /** Cancels the active challenge for a hosted invoice checkout without cancelling the invoice. */
    async cancelInvoiceWalletChallenge(invoiceLinkId, challengeId, generation, idempotencyKey) {
        return this.cancelHostedWalletChallenge(`/v1/invoices/checkouts/${encodeURIComponent(invoiceLinkId)}/edpay-wallet/challenge/cancel`, challengeId, generation, idempotencyKey);
    }
    async cancelHostedWalletChallenge(path, challengeId, generation, idempotencyKey) {
        return this.client.request("POST", path, { challenge_id: challengeId, generation }, { "Idempotency-Key": idempotencyKey }, false);
    }
    validateWalletChallenge(options) {
        if (options.authorizationMode === "email_code" && options.accountNumber === undefined) {
            throw new TypeError("Email-code confirmation requires an EDPay account number.");
        }
        if (options.authorizationMode === "totp_code" && options.accountNumber !== undefined) {
            throw new TypeError("QR confirmation must omit the account number.");
        }
    }
    /** Confirms an 8-digit EDPay Wallet panel code; partner keys are not sent. */
    async confirmWalletChallengeCode(challengeId, generation, confirmationCode, idempotencyKey) {
        return this.client.request("POST", "/v1/payments/edpay-wallet/confirm-code", { challenge_id: challengeId, generation, confirmation_code: confirmationCode }, { "Idempotency-Key": idempotencyKey }, false);
    }
}
exports.PublicResource = PublicResource;
//# sourceMappingURL=public.js.map