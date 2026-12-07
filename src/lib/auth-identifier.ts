const ADMIN_USERNAME = "smiso";
const ADMIN_SYNTHETIC_EMAIL = "smiso@app.local";

export const normalizeLoginIdentifier = (identifier: string) => {
  const normalized = identifier.trim().toLowerCase();
  return normalized === ADMIN_USERNAME ? ADMIN_SYNTHETIC_EMAIL : normalized;
};
