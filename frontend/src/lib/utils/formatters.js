// frontend/src/lib/utils/formatters.js
// Shared formatting helpers used across the app

/**
 * Format an ISO timestamp to a human-readable string.
 * @param {string} iso
 * @param {string} locale  defaults to 'en-IN'
 */
export function formatDate(iso, locale = 'en-IN') {
    if (!iso) return '—';
    return new Intl.DateTimeFormat(locale, {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso));
}

/**
 * Capitalise the first letter of a string.
 */
export function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Truncate text to a max length, appending '…'
 */
export function truncate(text, maxLength = 100) {
    if (!text || text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '…';
}

/**
 * Convert a riskLevel key to a display label + Tailwind colour class.
 */
export const RISK_COLOURS = {
    LOW: 'text-green-600  bg-green-50  border-green-200',
    MEDIUM: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    HIGH: 'text-red-600    bg-red-50    border-red-200',
    CRITICAL: 'text-purple-700 bg-purple-50 border-purple-200',
};
