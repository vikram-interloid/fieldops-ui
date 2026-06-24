import { Card } from '@/components/ui/card';

const orders = [
  {
    id: 'WO-1001',
    customer: 'Pepsi',
    status: 'Open',
  },
  {
    id: 'WO-1002',
    customer: 'Nestle',
    status: 'Completed',
  },
  {
    id: 'WO-1003',
    customer: 'Coca-Cola',
    status: 'In Progress',
  },
];

export function RecentWorkOrders() {
  return (
    <Card className="h-full">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold">
          Recent Work Orders
        </h3>

        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex justify-between"
            >
              <div>
                <div className="font-medium">
                  {order.id}
                </div>

                <div className="text-sm text-[var(--text-secondary)]">
                  {order.customer}
                </div>
              </div>

              <div>{order.status}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
