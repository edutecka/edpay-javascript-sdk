const test = require("node:test");
const assert = require("node:assert/strict");
const { PublicResource } = require("../dist/resources/public.js");

test("wallet checkout challenges use buyer routes without partner authentication", async () => {
  const calls = [];
  const resource = new PublicResource({
    request: async (...args) => {
      calls.push(args);
      return { data: { challenge_id: "wpc_123" } };
    },
  });

  await resource.createCheckoutWalletChallenge("a".repeat(64), {
    authorizationMode: "device_approval",
    idempotencyKey: "wallet-checkout-1",
  });
  await resource.createInvoiceWalletChallenge("plink_" + "b".repeat(32), {
    authorizationMode: "panel_code",
    accountNumber: "12345678",
    idempotencyKey: "wallet-invoice-1",
  });
  await resource.confirmWalletChallengeCode("wpc_123", "12345678", "wallet-confirm-1");

  assert.deepEqual(calls, [
    [
      "POST",
      `/v1/payments/checkouts/${"a".repeat(64)}/edpay-wallet/challenge`,
      { authorization_mode: "device_approval" },
      { "Idempotency-Key": "wallet-checkout-1" },
      false,
    ],
    [
      "POST",
      `/v1/invoices/checkouts/plink_${"b".repeat(32)}/edpay-wallet/challenge`,
      { authorization_mode: "panel_code", account_number: "12345678" },
      { "Idempotency-Key": "wallet-invoice-1" },
      false,
    ],
    [
      "POST",
      "/v1/payments/edpay-wallet/confirm-code",
      { challenge_id: "wpc_123", confirmation_code: "12345678" },
      { "Idempotency-Key": "wallet-confirm-1" },
      false,
    ],
  ]);
});
