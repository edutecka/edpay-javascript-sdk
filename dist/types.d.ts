export interface EDPayClientOptions {
    publicKey: string;
    privateKey: string;
    baseUrl?: string;
    timeoutMs?: number;
}
export interface PaymentCreateOptions {
    amount_minor: number;
    currency: "MZN" | "USD" | "EUR" | "ZAR";
    customer_id?: string;
    reference?: string;
    description?: string;
    idempotencyKey: string;
}
export interface PrivateCheckoutOptions {
    method: string;
    phone?: string;
    channel?: PaymentChannelOptions;
    /** EDPay account number when method is `edpay_wallet`; omit to use QR. */
    accountNumber?: string;
    /** EDPay Wallet payer confirmation mode. Defaults to device approval for account or `totp_code` for QR. */
    authorizationMode?: EDPayWalletPaymentAuthorizationMode;
    idempotencyKey: string;
}
export interface PublicCheckoutOptions {
    embed_origin?: string;
    idempotencyKey: string;
}
export interface LinkCheckoutOptions {
    expires_at?: string;
    idempotencyKey: string;
}
export interface CheckoutMethodOptions {
    method: string;
    phone?: string;
    channel?: PaymentChannelOptions;
    idempotencyKey: string;
}
/** Method-specific payment instrument fields accepted by the partner API. */
export interface PaymentChannelOptions {
    type?: string;
    provider?: string;
    customer_phone?: string;
    customer_email?: string;
    payment_token?: string;
    wallet_token?: string;
    return_url?: string;
    holder_name?: string;
}
export interface CustomerCreateOptions {
    name: string;
    email?: string;
    idempotencyKey: string;
}
export interface CustomerUpdateOptions {
    name?: string;
    email?: string;
    idempotencyKey: string;
}
export interface CheckoutPaymentOptions {
    method: string;
    phone: string;
    idempotencyKey: string;
}
export interface EDPayPaymentMethodPricing {
    available: boolean;
    percentage_bps: number | null;
    fixed_fee_minor: number | null;
    currency_code: string | null;
}
/** Public catalog entry. Unknown optional fields remain forward-compatible. */
export interface EDPayPaymentMethod {
    code: string;
    name: string;
    enabled: boolean;
    availability: string;
    logo_asset: string;
    /** Present on current catalog responses; optional for older catalog fixtures. */
    logo_url?: string;
    /** Provider tariff object; monetary values are null when `available` is false. */
    pricing?: EDPayPaymentMethodPricing;
    channel_type?: string | null;
    supported_currencies?: string[] | null;
    supported_countries?: string[] | null;
    supported_wallets?: string[] | null;
    currency_conversion?: unknown;
    required_fields?: string[] | null;
    extra_fields?: unknown;
    example_payload?: unknown;
}
export interface EDPayPaymentMethodsResponse {
    data: {
        payment_methods: EDPayPaymentMethod[];
    };
    meta: {
        request_id: string;
    };
}
export type EDPayWalletAuthorizationMode = "device_approval" | "totp_code" | "email_code";
export type EDPayWalletPaymentAuthorizationMode = "device_approval" | "totp_code" | "email_code";
export interface EDPayWalletChallengeOptions {
    /** Defaults to device approval when an account number is supplied, otherwise QR/TOTP. */
    authorizationMode?: EDPayWalletAuthorizationMode;
    /** Required with account approval/email; omit with `totp_code` QR confirmation. */
    accountNumber?: string;
    idempotencyKey: string;
}
/** Inline EDPay Wallet authorization data attached to a payment response. */
export interface EDPayWalletPaymentChallengeStatus {
    challenge_id: string;
    payment_id: string;
    generation: number;
    authorization_mode: EDPayWalletPaymentAuthorizationMode;
    status: string;
    payment_status?: string;
    expires_at: string;
    expires_in_seconds: number;
    qr?: {
        type: "edpay-wallet-payment";
        version: 1;
        challenge_id: string;
    } | null;
}
export interface EDPayWalletPaymentChallengeResponse {
    data: {
        id?: string;
        edpay_wallet?: EDPayWalletPaymentChallengeStatus;
        [key: string]: unknown;
    };
    [key: string]: unknown;
}
/** Response returned when a partner starts or cancels an EDPay Wallet challenge. */
export interface EDPayWalletPaymentAttemptResponse {
    data: EDPayWalletPaymentChallengeStatus;
    [key: string]: unknown;
}
/** Terminal result from the partner challenge cancellation endpoint. */
export interface EDPayWalletChallengeCancellationResponse {
    data: {
        challenge_id: string;
        payment_id: string;
        generation: number;
        status: "cancelled";
    };
    [key: string]: unknown;
}
export interface EDPayWalletPaymentChallenge {
    challenge_id: string;
    payment_id: string;
    generation: number;
    amount_minor: string;
    currency: string;
    merchant_name: string;
    authorization_mode: EDPayWalletAuthorizationMode;
    expires_at: string;
    expires_in_seconds: number;
    qr?: {
        type: "edpay-wallet-payment";
        version: 1;
        challenge_id: string;
    } | null;
    checkout_token?: string;
    checkout_session_id?: string;
}
export interface EDPayWalletChallengeResponse {
    challenge_id?: string;
    payment_id?: string;
    amount_minor?: string;
    currency?: string;
    merchant_name?: string;
    authorization_mode?: EDPayWalletAuthorizationMode;
    expires_in_seconds?: number;
    checkout_token?: string;
    checkout_session_id?: string;
    data?: EDPayWalletPaymentChallenge;
    [key: string]: unknown;
}
export interface EDPayWalletChallengeConfirmationResponse {
    challenge_id?: string;
    status?: "succeeded";
    data?: {
        challenge_id: string;
        status: "succeeded";
    };
    [key: string]: unknown;
}
/** Result of cancelling a buyer-scoped hosted checkout wallet challenge. */
export interface EDPayWalletPublicChallengeCancellationResponse {
    challenge_id: string;
    payment_id: string;
    generation?: number;
    status: "cancelled";
    [key: string]: unknown;
}
/** Result of re-sending the active email code for a buyer-scoped hosted challenge. */
export interface EDPayWalletChallengeResendResponse {
    challenge_id: string;
    generation: number;
    sent: true;
    expires_in_seconds: number;
    resend_available_in_seconds: number;
    [key: string]: unknown;
}
export interface WebhookEndpointAuth {
    type: "bearer";
    token: string;
}
export interface WebhookHeaderAuth {
    type: "header";
    name: string;
    value: string;
}
export interface WebhookEndpointCreateOptions {
    url: string;
    events: string[];
    auth?: WebhookEndpointAuth | WebhookHeaderAuth | null;
    idempotencyKey: string;
}
export interface WebhookEndpointUpdateOptions {
    url?: string;
    events?: string[];
    auth?: WebhookEndpointAuth | WebhookHeaderAuth | null;
}
export type EDPayWebhookEventType = "payment.created" | "payment.updated" | "payment.succeeded" | "payment.failed" | "payment.cancelled" | "payment.reconciliation_required";
export type EDPayPaymentStatus = "pending" | "processing" | "unknown" | "succeeded" | "failed" | "cancelled";
/** Sanitized payment data delivered in EDPay payment webhook events. */
export interface EDPayWebhookPaymentData {
    object: "payment";
    id: string;
    reference: string;
    payment_link_id: string | null;
    trans_id: string;
    method: string;
    status: EDPayPaymentStatus;
    amount_minor: number;
    currency: "MZN" | "USD" | "EUR";
    platform_fee_minor?: number;
    receiver_net_minor?: number;
    reconciliation_status?: "manual_review";
    reconciliation_code?: string;
    created_at: string;
}
/** Verified webhook event envelope. Validate the signature before parsing JSON. */
export interface EDPayWebhookEvent {
    id: string;
    object: "event";
    type: EDPayWebhookEventType;
    created_at: string;
    data: EDPayWebhookPaymentData;
}
//# sourceMappingURL=types.d.ts.map