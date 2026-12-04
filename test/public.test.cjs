const test = require("node:test");
const assert = require("node:assert/strict");
const { PublicResource } = require("../dist/resources/public.js");
const { PaymentsResource } = require("../dist/resources/payments.js");

test("wallet checkout challenges use buyer routes without partner authentication", async () => {
  const calls = [];
  const resource = new PublicResource({
    request: async (...args) => {
      calls.push(args);
      return { data: { challenge_id: "wpc_123" } };
    },
  });

  await resource.createCheckoutWalletChallenge("a".repeat(64), {
    authorizationMode: "totp_code",
    idempotencyKey: "wallet-checkout-1",
  });
  await resource.createInvoiceWalletChallenge("plink_" + "b".repeat(32), {
    authorizationMode: "email_code",
    accountNumber: "12345678",
    idempotencyKey: "wallet-invoice-1",
  });
  await resource.createCheckoutWalletChallenge("c".repeat(64), {
    accountNumber: "1000000045",
    idempotencyKey: "wallet-device-approval-1",
  });
  await resource.resendCheckoutWalletChallenge("a".repeat(64), "wpc_email", 2);
  await resource.resendInvoiceWalletChallenge("plink_" + "b".repeat(32), "wpc_invoice_email", 3);
  await resource.cancelCheckoutWalletChallenge("a".repeat(64), "wpc_pay", 3, "wallet-cancel-pay-1");
  await resource.cancelInvoiceWalletChallenge("plink_" + "b".repeat(32), "wpc_invoice", 4, "wallet-cancel-invoice-1");
  await resource.confirmWalletChallengeCode("wpc_123", 2, "12345678", "wallet-confirm-1");

  assert.deepEqual(calls, [
    [
      "POST",
      `/v1/payments/checkouts/${"a".repeat(64)}/edpay-wallet/challenge`,
      { authorization_mode: "totp_code" },
      { "Idempotency-Key": "wallet-checkout-1" },
      false,
    ],
    [
      "POST",
      `/v1/invoices/checkouts/plink_${"b".repeat(32)}/edpay-wallet/challenge`,
      { authorization_mode: "email_code", account_number: "12345678" },
      { "Idempotency-Key": "wallet-invoice-1" },
      false,
    ],
    [
      "POST",
      `/v1/payments/checkouts/${"c".repeat(64)}/edpay-wallet/challenge`,
      { authorization_mode: "device_approval", account_number: "1000000045" },
      { "Idempotency-Key": "wallet-device-approval-1" },
      false,
    ],
    [
      "POST",
      `/v1/payments/checkouts/${"a".repeat(64)}/edpay-wallet/challenge/resend`,
      { challenge_id: "wpc_email", generation: 2 },
      undefined,
      false,
    ],
    [
      "POST",
      `/v1/invoices/checkouts/plink_${"b".repeat(32)}/edpay-wallet/challenge/resend`,
      { challenge_id: "wpc_invoice_email", generation: 3 },
      undefined,
      false,
    ],
    [
      "POST",
      `/v1/payments/checkouts/${"a".repeat(64)}/edpay-wallet/challenge/cancel`,
      { challenge_id: "wpc_pay", generation: 3 },
      { "Idempotency-Key": "wallet-cancel-pay-1" },
      false,
    ],
    [
      "POST",
      `/v1/invoices/checkouts/plink_${"b".repeat(32)}/edpay-wallet/challenge/cancel`,
      { challenge_id: "wpc_invoice", generation: 4 },
      { "Idempotency-Key": "wallet-cancel-invoice-1" },
      false,
    ],
    [
      "POST",
      "/v1/payments/edpay-wallet/confirm-code",
      { challenge_id: "wpc_123", generation: 2, confirmation_code: "12345678" },
      { "Idempotency-Key": "wallet-confirm-1" },
      false,
    ],
  ]);
});

test("wallet challenge modes require an account for device/email and omit it for QR", async () => {
  const resource = new PublicResource({ request: async () => ({ data: {} }) });
  await assert.rejects(
    resource.createCheckoutWalletChallenge("a".repeat(64), {
      authorizationMode: "email_code",
      idempotencyKey: "wallet-email-no-account",
    }),
    /requires an account number/,
  );
  await assert.rejects(
    resource.createInvoiceWalletChallenge("plink_" + "b".repeat(32), {
      authorizationMode: "totp_code",
      accountNumber: "12345678",
      idempotencyKey: "wallet-qr-with-account",
    }),
    /must omit the account number/,
  );
  await assert.rejects(
    resource.createCheckoutWalletChallenge("a".repeat(64), {
      authorizationMode: "device_approval",
      idempotencyKey: "wallet-device-no-account",
    }),
    /requires an account number/,
  );
});

test("payment registration returns inline wallet QR and private checkout starts account flows", async () => {
  const calls = [];
  const resource = new PaymentsResource({
    request: async (...args) => {
      calls.push(args);
      return { data: { id: "pay_123", edpay_wallet: { challenge_id: "wpc_123", generation: 1, qr: { type: "edpay-wallet-payment", version: 1, challenge_id: "wpc_123" }, expires_at: "2030-01-01T00:00:00Z", expires_in_seconds: 600 } } };
    },
  });

  const payment = await resource.create({
    amount_minor: 50000,
    currency: "MZN",
    reference: "ORDER-10492",
    idempotencyKey: "ORDER-10492-CREATE",
  });
  assert.equal(payment.data.edpay_wallet.qr.type, "edpay-wallet-payment");

  await resource.privateCheckout("pay_123", {
    method: "edpay_wallet",
    idempotencyKey: "wallet-challenge-1",
  });
  await resource.privateCheckout("pay_123", {
    method: "edpay_wallet",
    accountNumber: "1000000045",
    idempotencyKey: "wallet-device-default-1",
  });
  await resource.privateCheckout("pay_123", {
    method: "edpay_wallet",
    accountNumber: "12345678",
    authorizationMode: "email_code",
    idempotencyKey: "wallet-email-1",
  });
  await resource.getEdpayWalletChallenge("pay_123", "wpc_123");
  await resource.createEdpayWalletChallenge("pay_123", {
    accountNumber: "1000000045",
    idempotencyKey: "wallet-create-device-1",
  });
  await resource.cancelEdpayWalletChallenge("pay_123", "wpc_123", 2, "wallet-cancel-1");

  assert.deepEqual(calls, [
    ["POST", "/v1/payments", { amount_minor: 50000, currency: "MZN", reference: "ORDER-10492" }, { "Idempotency-Key": "ORDER-10492-CREATE" }],
    ["POST", "/v1/payments/pay_123/private-checkout", { method: "edpay_wallet", authorization_mode: "totp_code" }, { "Idempotency-Key": "wallet-challenge-1" }],
    ["POST", "/v1/payments/pay_123/private-checkout", { method: "edpay_wallet", account_number: "1000000045", authorization_mode: "device_approval" }, { "Idempotency-Key": "wallet-device-default-1" }],
    ["POST", "/v1/payments/pay_123/private-checkout", { method: "edpay_wallet", account_number: "12345678", authorization_mode: "email_code" }, { "Idempotency-Key": "wallet-email-1" }],
    ["GET", "/v1/payments/pay_123/edpay-wallet-challenges/wpc_123"],
    ["POST", "/v1/payments/pay_123/edpay-wallet-challenges", { authorization_mode: "device_approval", account_number: "1000000045" }, { "Idempotency-Key": "wallet-create-device-1" }],
    ["DELETE", "/v1/payments/pay_123/edpay-wallet-challenges/wpc_123", { generation: 2 }, { "Idempotency-Key": "wallet-cancel-1" }],
  ]);
});
