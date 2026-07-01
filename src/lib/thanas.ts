/**
 * Official police stations (thanas) under Chattogram Metropolitan Police.
 * Used on the profile and signup forms in place of a street address.
 *
 * Kept as a single source of truth so the UI and any future backend agree.
 */
export const CHATTOGRAM_THANAS = [
  "Akbar Shah",
  "Bandar",
  "Bakalia",
  "Bayezid",
  "Chandgaon",
  "Chawkbazar",
  "Double Mooring",
  "EPZ",
  "Halishahar",
  "Karnaphuli",
  "Khulshi",
  "Kotwali",
  "Pahartali",
  "Panchlaish",
  "Patenga",
  "Sadarghat",
] as const;

export type Thana = (typeof CHATTOGRAM_THANAS)[number];