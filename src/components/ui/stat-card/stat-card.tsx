import { Card } from '../card';

type StatCardProps = Readonly<{
  title: string;
  value: string;
  change?: string;
}>;

export function StatCard({
  title,
  value,
  change,
}: StatCardProps) {
  return (
    <Card>
      <div className="space-y-2">
        <p
          className="
        text-sm
        text-[var(--text-secondary)]
        "
        >
          {title}
        </p>
        <h3
          className="
        text-3xl
        font-bold
        text-[var(--text-primary)]
        "
        >
          {value}
        </h3>

        {change && (
          <p
            className="
          text-sm
          text-[var(--success)]
          "
          >
            {change}
          </p>
        )}
      </div>
    </Card>
  );
}
