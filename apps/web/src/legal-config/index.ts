export const LEGAL_UPDATED = "2026-11-28";
const OPERATOR = process.env.NEXT_PUBLIC_LEGAL_OPERATOR;
export const LEGAL_OPERATOR =
  OPERATOR === undefined || OPERATOR === "" ? "the operator of Sitenote" : OPERATOR;
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? null;
