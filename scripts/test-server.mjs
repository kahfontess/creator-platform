// Isolated local test process. IPC shutdown avoids platform-specific process-tree commands.
import nextServer from 'next/dist/server/lib/start-server.js';
if (process.env.DEMO_DATA_NAMESPACE !== 'e2e' || process.env.NODE_ENV !== 'development') {
  throw new Error('Servidor reservado a testes locais.');
}
process.on('message', (message) => {
  if (message === 'stop') process.exit(0);
});
process.on('disconnect', () => process.exit(0));
await nextServer.startServer({
  dir: process.cwd(),
  port: 3100,
  hostname: '127.0.0.1',
  isDev: true,
  allowRetry: false,
});
