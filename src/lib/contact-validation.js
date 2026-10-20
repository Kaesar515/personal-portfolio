export const contactLimits = {
  user_name: 120,
  user_email: 254,
  subject: 200,
  message: 10000,
  hCaptchaToken: 4096,
};

/** Return normalized contact fields, or null before any provider call on invalid input. */
export function validateContactInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const input = {};
  for (const [field, limit] of Object.entries(contactLimits)) {
    if (typeof body[field] !== 'string') return null;
    const value = body[field].trim();
    if (!value || value.length > limit) return null;
    input[field] = value;
  }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(input.user_email)) return null;
  // These fields may reach mail headers; never allow line-break injection.
  if (/[\r\n]/.test(input.user_name + input.user_email + input.subject)) return null;
  return input;
}
