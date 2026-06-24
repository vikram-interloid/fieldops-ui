import { StatCard } from "@/components/ui/stat-card";

export function DashboardKpis() {
  return (
    <div className="grid gap-4 grid-cols-4">
      <StatCard
        title="Open Work Orders"
        value="142"
        change="+12%"
      />
      <StatCard
        title="Overdue Jobs"
        value="18"
        change="-5%"
      />
      <StatCard
        title="Technicians"
        value="56"
      />
      <StatCard
        title="SLA Compliance"
        value="94.2%"
      />
    </div>
  );
}