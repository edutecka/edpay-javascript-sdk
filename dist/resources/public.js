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
        const body = { authorization_mode: options.authorizationMode };
        if (options.accountNumber !== undefined)
            body.account_number = options.accountNumber;
        return this.client.request("POST", `/v1/payments/checkouts/${encodeURIComponent(checkoutToken)}/edpay-wallet/challenge`, body, { "Idempotency-Key": options.idempotencyKey }, false);
    }
    /** Starts EDPay Wallet authorization for a hosted invoice checkout link. */
    async createInvoiceWalletChallenge(invoiceLinkId, options) {
        const body = { authorization_mode: options.authorizationMode };
        if (options.accountNumber !== undefined)
            body.account_number = options.accountNumber;
        return this.client.request("POST", `/v1/invoices/checkouts/${encodeURIComponent(invoiceLinkId)}/edpay-wallet/challenge`, body, { "Idempotency-Key": options.idempotencyKey }, false);
    }
    /** Confirms an 8-digit EDPay Wallet panel code; partner keys are not sent. */
    async confirmWalletChallengeCode(challengeId, generation, confirmationCode, idempotencyKey) {
        return this.client.request("POST", "/v1/payments/edpay-wallet/confirm-code", { challenge_id: challengeId, generation, confirmation_code: confirmationCode }, { "Idempotency-Key": idempotencyKey }, false);
    }
}
exports.PublicResource = PublicResource;
//# sourceMappingURL=public.js.map