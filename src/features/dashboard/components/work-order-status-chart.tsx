'use client';

import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import { Card } from '@/components/ui/card';

const data = [
  { name: 'Open', value: 42 },
  { name: 'Completed', value: 120 },
  { name: 'In Progress', value: 30 },
  { name: 'Overdue', value: 8 },
];

export function WorkOrderStatusChart() {
  return (
    <Card className="h-full">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold">
          Work Order Status
        </h3>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                outerRadius={100}
              />

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
