// Keep Astro preview in the foreground for Playwright; the agent-aware CLI
// otherwise daemonizes and exits before Playwright can observe readiness.
import { preview } from 'astro';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] || 4327);
const server = await preview({
  root: fileURLToPath(new URL('./', import.meta.url)),
  server: { host: '127.0.0.1', port },
});
if (server.port !== port) {
  await server.stop();
  throw new Error(`Required preview port ${port} is already in use.`);
}
console.log(`OTHERWORLD preview: http://127.0.0.1:${port}`);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => { await server.stop(); process.exit(0); });
}
