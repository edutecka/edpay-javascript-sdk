import type { PaymentCreateOptions, PrivateCheckoutOptions, PublicCheckoutOptions, LinkCheckoutOptions, CheckoutMethodOptions, EDPayWalletChallengeOptions, EDPayWalletChallengeCancellationResponse, EDPayWalletPaymentAttemptResponse, EDPayWalletPaymentChallengeResponse } from "../types.js";
export declare class PaymentsResource {
    private readonly client;
    constructor(client: {
        request: (method: string, path: string, body?: unknown, headers?: Record<string, string>, authenticated?: boolean) => Promise<any>;
    });
    create(options: PaymentCreateOptions): Promise<EDPayWalletPaymentChallengeResponse>;
    privateCheckout(paymentId: string, options: PrivateCheckoutOptions & {
        method: "edpay_wallet";
    }): Promise<EDPayWalletPaymentAttemptResponse>;
    privateCheckout(paymentId: string, options: PrivateCheckoutOptions): Promise<any>;
    /**
     * Starts EDPay Wallet device approval (default for account numbers), email
     * confirmation, or a QR challenge on an existing payment intent.
     */
    createEdpayWalletChallenge(paymentId: string, options: EDPayWalletChallengeOptions): Promise<EDPayWalletPaymentAttemptResponse>;
    /** Read the active challenge state after a retry or page reload. */
    getEdpayWalletChallenge(paymentId: string, challengeId: string): Promise<EDPayWalletPaymentAttemptResponse>;
    publicCheckout(paymentId: string, options: PublicCheckoutOptions): Promise<any>;
    linkCheckout(paymentId: string, options: LinkCheckoutOptions): Promise<any>;
    /** Lists executions with their checkout mode and sessions with no submission. */
    listCheckouts(paymentId: string): Promise<any>;
    /** Cancel a pending EDPay Wallet challenge without cancelling the payment itself. */
    cancelEdpayWalletChallenge(paymentId: string, challengeId: string, generation: number, idempotencyKey: string): Promise<EDPayWalletChallengeCancellationResponse>;
    getCheckout(token: string): Promise<any>;
    submitCheckoutPayment(token: string, options: CheckoutMethodOptions): Promise<any>;
    retrieveCheckoutPayment(token: string): Promise<any>;
    framePolicy(token: string): Promise<any>;
    list(limit?: number): Promise<any>;
    retrieve(paymentId: string): Promise<any>;
    listEvents(paymentId: string): Promise<any>;
}
//# sourceMappingURL=payments.d.ts.map