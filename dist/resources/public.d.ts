import type { EDPayPaymentMethodsResponse, EDPayWalletChallengeConfirmationResponse, EDPayWalletChallengeOptions, EDPayWalletChallengeResponse, EDPayWalletPublicChallengeCancellationResponse, EDPayWalletChallengeResendResponse } from "../types.js";
export declare class PublicResource {
    private readonly client;
    constructor(client: {
        request: (method: string, path: string, body?: unknown, headers?: Record<string, string>, authenticated?: boolean) => Promise<any>;
    });
    listPaymentMethods(): Promise<EDPayPaymentMethodsResponse>;
    /**
     * Starts EDPay Wallet authorization for a payment checkout token. This is a
     * buyer-scoped public request and never sends the client's partner keys.
     */
    createCheckoutWalletChallenge(checkoutToken: string, options: EDPayWalletChallengeOptions): Promise<EDPayWalletChallengeResponse>;
    /** Starts EDPay Wallet authorization for a hosted invoice checkout link. */
    createInvoiceWalletChallenge(invoiceLinkId: string, options: EDPayWalletChallengeOptions): Promise<EDPayWalletChallengeResponse>;
    /** Cancels the active challenge for a hosted payment checkout without cancelling its payment. */
    cancelCheckoutWalletChallenge(checkoutToken: string, challengeId: string, generation: number, idempotencyKey: string): Promise<EDPayWalletPublicChallengeCancellationResponse>;
    /** Cancels the active challenge for a hosted invoice checkout without cancelling the invoice. */
    cancelInvoiceWalletChallenge(invoiceLinkId: string, challengeId: string, generation: number, idempotencyKey: string): Promise<EDPayWalletPublicChallengeCancellationResponse>;
    /** Re-sends the same active email code for a hosted payment checkout. */
    resendCheckoutWalletChallenge(checkoutToken: string, challengeId: string, generation: number): Promise<EDPayWalletChallengeResendResponse>;
    /** Re-sends the same active email code for a hosted invoice checkout. */
    resendInvoiceWalletChallenge(invoiceLinkId: string, challengeId: string, generation: number): Promise<EDPayWalletChallengeResendResponse>;
    private resendHostedWalletChallenge;
    private cancelHostedWalletChallenge;
    private validateWalletChallenge;
    /** Confirms an 8-digit EDPay Wallet panel code; partner keys are not sent. */
    confirmWalletChallengeCode(challengeId: string, generation: number, confirmationCode: string, idempotencyKey: string): Promise<EDPayWalletChallengeConfirmationResponse>;
}
//# sourceMappingURL=public.d.ts.map