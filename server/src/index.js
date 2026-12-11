import http from 'http';
import { Server } from 'socket.io';
import { config } from './config.js';
import { createStore } from './store.js';
import { createMailer } from './mailer.js';
import { createApp } from './app.js';

async function main() {
  const store = await createStore({ mongoUri: config.mongoUri, seed: true });
  const mailer = createMailer();
  const server = http.createServer();
  const io = new Server(server, {
    cors: { origin: config.clientOrigin, methods: ['GET', 'POST', 'PATCH'] },
  });

  const app = createApp({ store, io, mailer, config });
  server.on('request', app);

  server.listen(config.port, () => {
    console.log(`HoneyTrack API listening on http://localhost:${config.port} (store: ${store.mode})`);
  });
}

main().catch((err) => {
  console.error('Failed to start HoneyTrack server:', err);
  process.exit(1);
});
