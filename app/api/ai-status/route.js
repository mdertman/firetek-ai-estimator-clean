export async function GET() {
  return Response.json({ ok: true, app: 'FireTek AI Estimator', version: 'controlled-core-1.0.2', aiEnabled: false });
}
