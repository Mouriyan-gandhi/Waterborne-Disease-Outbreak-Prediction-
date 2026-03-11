export const RISK_LEVELS = {
    LOW: { label: 'Low', color: '#22c55e', score: 1 },
    MEDIUM: { label: 'Medium', color: '#f59e0b', score: 2 },
    HIGH: { label: 'High', color: '#ef4444', score: 3 },
    CRITICAL: { label: 'Critical', color: '#7c3aed', score: 4 },
};

export const RISK_LEVEL_KEYS = Object.keys(RISK_LEVELS);

/**
 * Derive a risk level key from a numeric score (1-100).
 */
export function scoreToRiskLevel(score) {
    if (score < 25) return 'LOW';
    if (score < 50) return 'MEDIUM';
    if (score < 75) return 'HIGH';
    return 'CRITICAL';
}
