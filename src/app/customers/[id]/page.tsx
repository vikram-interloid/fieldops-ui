import { CustomerDetailView } from './customer-detail-view';

// Customer data is fetched client-side, so real ids aren't known at build
// time. `output: 'export'` requires at least one param, so we emit a single
// placeholder page. Real routes (/customers/:id) aren't prerendered — in-app
// navigation is handled by the client router, and hard loads/refreshes resolve
// via the CloudFront 404 → index.html fallback.
export async function generateStaticParams() {
    return [{ id: 'placeholder' }];
}

export default function CustomerDetailPage() {
    return <CustomerDetailView />;
}
