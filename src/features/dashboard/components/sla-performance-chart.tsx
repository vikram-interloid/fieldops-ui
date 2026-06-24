'use client';

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Card } from '@/components/ui/card';

const data = [
  { month: 'Jan', value: 93 },
  { month: 'Feb', value: 95 },
  { month: 'Mar', value: 91 },
  { month: 'Apr', value: 96 },
  { month: 'May', value: 94 },
];

export function SlaPerformanceChart() {
  return (
    <Card className="h-full">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold">
          SLA Performance
        </h3>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />

              <Line
                type="monotone"
                dataKey="value"
                stroke="#009797"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
