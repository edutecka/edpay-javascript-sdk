import type { EDPayPaymentMethodsResponse } from "../types.js";
export declare class PublicResource {
    private readonly client;
    constructor(client: {
        request: (method: string, path: string, body?: unknown, headers?: Record<string, string>, authenticated?: boolean) => Promise<any>;
    });
    listPaymentMethods(): Promise<EDPayPaymentMethodsResponse>;
}
//# sourceMappingURL=public.d.ts.map