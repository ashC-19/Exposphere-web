import type { Submitter } from "./types";

/** Phase 2: online enquiries are not active. No network request; never reports success. Phase 3 adds the API submitter. */
export const notAvailableSubmitter: Submitter = async () => ({ ok: false, kind: "not-available" });
