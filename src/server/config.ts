import 'server-only';
export function isDemo() {
  return process.env.DEMO_MODE === 'true' && process.env.NODE_ENV !== 'production';
}
export function assertDemo() {
  if (!isDemo()) throw new Error('Demonstração disponível apenas em desenvolvimento local.');
}
export function appUrl() {
  return process.env.APP_URL || 'http://127.0.0.1:3000';
}
