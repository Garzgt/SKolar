import "server-only";
import * as xenditService from "./xenditService";
import * as mockPayoutService from "./mockPayoutService";

// Single switch point for every caller that sends a stipend payout -
// adminDisbursementsService.js imports createPayout()/getPayout() from
// here, never directly from xenditService.js or mockPayoutService.js, so
// flipping real money on/off is one env var, not a code change.
//
// Defaults to simulation (USE_REAL_XENDIT unset or anything but "true")
// because that's what local/demo testing wants - set USE_REAL_XENDIT=true
// in production (see .env.example) once the Xendit webhook is live.
export const isSimulationMode = process.env.USE_REAL_XENDIT !== "true";

const impl = isSimulationMode ? mockPayoutService : xenditService;

export const createPayout = impl.createPayout;
export const getPayout = impl.getPayout;
