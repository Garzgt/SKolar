import "server-only";

const XENDIT_API_BASE = "https://api.xendit.co/v3/payouts";
const API_VERSION = "2025-09-01";

// All SKolar scholars are residents of this barangay, so the recipient
// address can be filled in without asking for a structured address on file —
// Xendit's Payouts v3 API requires one, but only `profiles.address` (free
// text) is captured today.
const BARANGAY_ADDRESS = {
  country: "PH",
  city: "Masantol",
  province_state: "Pampanga",
  postal_code: "2017",
};

const ROUTING_VALUE_BY_EWALLET = {
  gcash: "PH_GCASH",
  maya: "PH_PAYMAYA",
};

function authHeader() {
  return "Basic " + Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString("base64");
}

export function mapPayoutStatus(xenditStatus) {
  if (xenditStatus === "SUCCEEDED") return "success";
  if (["FAILED", "REJECTED", "CANCELLED", "EXPIRED"].includes(xenditStatus)) return "failed";
  return "pending";
}

export async function createPayout({
  referenceId,
  amount,
  givenName,
  surname,
  streetAddress,
  ewalletType,
  accountHolderName,
  accountNumber,
  description,
}) {
  const routingValue = ROUTING_VALUE_BY_EWALLET[ewalletType];
  if (!routingValue) {
    throw new Error(`Unsupported e-wallet type for disbursement: ${ewalletType}`);
  }

  const response = await fetch(XENDIT_API_BASE, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      "api-version": API_VERSION,
      "Idempotency-key": referenceId,
    },
    body: JSON.stringify({
      reference_id: referenceId,
      recipient: {
        type: "INDIVIDUAL",
        given_name: givenName || "Scholar",
        surname: surname || "Recipient",
        relationship: "OTHER",
        address: { ...BARANGAY_ADDRESS, street_line_1: streetAddress || BARANGAY_ADDRESS.city },
        account_details: {
          currency: "PHP",
          account_country: "PH",
          account_holder_name: accountHolderName,
          account_number: accountNumber,
          routing_type_1: "WALLET",
          routing_value_1: routingValue,
        },
      },
      payout_details: {
        source_currency: "PHP",
        source_amount: amount,
        destination_currency: "PHP",
      },
      source_of_fund: "BUSINESS_REVENUE",
      purpose_code: "EDUCATION",
      description: description?.slice(0, 100),
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const message = data?.errors?.join(", ") || data?.message || "Xendit rejected the payout request.";
    throw new Error(message);
  }

  return {
    payoutId: data.payout_id || data.id,
    status: mapPayoutStatus(data.status),
  };
}

export async function getPayout(payoutId) {
  const response = await fetch(`${XENDIT_API_BASE}/${payoutId}`, {
    headers: { Authorization: authHeader(), "api-version": API_VERSION },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch payout status from Xendit.");
  }

  return {
    payoutId: data.payout_id || data.id,
    status: mapPayoutStatus(data.status),
    failureReason: data.failure_code || null,
  };
}
