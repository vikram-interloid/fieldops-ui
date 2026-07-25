// Runtime config for the FieldOps UI. This static file is shipped to S3 and
// loaded before the app bundle, so you can point the UI at the backend AFTER
// deployment by editing this value in S3 (then invalidate CloudFront) — no
// rebuild required.
//
// Replace the placeholder with the deployed API base URL, e.g.:
//   window.__ENV__ = { API_URL: "https://api.example.com" };
window.__ENV__ = { API_URL: "https://api.fieldops.shop" };
