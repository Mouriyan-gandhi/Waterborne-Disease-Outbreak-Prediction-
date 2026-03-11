import { Badge } from "@/components/ui/badge";

const RISK_MAP = {
    LOW: { label: "Low", cls: "risk-low" },
    MEDIUM: { label: "Medium", cls: "risk-medium" },
    HIGH: { label: "High", cls: "risk-high" },
    CRITICAL: { label: "Critical", cls: "risk-critical" },
};

export function RiskBadge({ level }) {
    const { label, cls } = RISK_MAP[level?.toUpperCase()] ?? RISK_MAP.LOW;
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
            {label}
        </span>
    );
}
