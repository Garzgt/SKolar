import "server-only";

// Simulated stand-in for xenditService.js, same createPayout()/getPayout()
// shape, so adminDisbursementsService.js doesn't need to know which one
// it's calling (see payoutService.js for the switch). Used while
// USE_REAL_XENDIT isn't "true" - a real sandbox payout takes ~2-5s to
// succeed and ~15-20s to fail, which makes iterating on the disbursement
// flow slow; this resolves in under a second either way.

const ROUTING_VALUE_BY_EWALLET = { gcash: "PH_GCASH", maya: "PH_PAYMAYA" };

// Same reserved test numbers Xendit's own sandbox uses for forcing a
// failure, so existing testing habits carry over directly once
// USE_REAL_XENDIT is flipped back on for production.
const TEST_FAILURE_NUMBERS = new Set(["999999", "123456", "121212", "98018521"]);

const SUCCESS_DELAY_MS = 600;
const FAILURE_DELAY_MS = 900;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function mockPayoutId() {
  return `mock_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function createPayout({ ewalletType, accountNumber }) {
  if (!ROUTING_VALUE_BY_EWALLET[ewalletType]) {
    throw new Error(`Unsupported e-wallet type for disbursement: ${ewalletType}`);
  }

  const isForcedFailure = TEST_FAILURE_NUMBERS.has(accountNumber);
  await sleep(isForcedFailure ? FAILURE_DELAY_MS : SUCCESS_DELAY_MS);

  if (isForcedFailure) {
    throw new Error("Simulated payout failure (test account number).");
  }

  return { payoutId: mockPayoutId(), status: "success" };
}

export async function getPayout(payoutId) {
  // Nothing createPayout() above returns is ever left "pending", but this
  // stays implemented so reconcilePending() has something valid to call if
  // an older row (from before simulation mode, or a stuck real one) is
  // still sitting at "pending".
  await sleep(200);
  return { payoutId, status: "success", failureReason: null };
}
