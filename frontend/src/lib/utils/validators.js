// frontend/src/lib/utils/validators.js
// Form/API body validators used by API routes

/**
 * Validate that an object contains all required keys with non-empty values.
 * Returns { valid: true } or { valid: false, missing: [...keys] }
 */
export function requireFields(body, fields) {
    const missing = fields.filter(f => body[f] === undefined || body[f] === null || body[f] === '');
    return missing.length ? { valid: false, missing } : { valid: true };
}

/**
 * Validate email format.
 */
export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Validate password strength (min 8 chars, 1 uppercase, 1 number).
 */
export function isStrongPassword(pw) {
    return pw.length >= 8 && /[A-Z]/.test(pw) && /[0-9]/.test(pw);
}

/**
 * Sanitize a string — strips HTML tags.
 */
export function sanitize(str) {
    return typeof str === 'string' ? str.replace(/<[^>]*>/g, '').trim() : str;
}
