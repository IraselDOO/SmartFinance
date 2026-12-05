import { AnalyticsStatus } from "@/types/analytics";

interface AnalyticsStatusBadgeProps {
  status: AnalyticsStatus;
  label: string;
}

export default function AnalyticsStatusBadge({ status, label }: AnalyticsStatusBadgeProps) {
  return <span className={`sf-an-badge sf-an-badge--${status}`}>{label}</span>;
}
