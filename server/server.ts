import express from 'express';
import cors from 'cors';
import { getEnv } from '../core/config/env';
import { forgeRoutes } from './routes/forge.routes';
import { errorMiddleware } from './middleware/error.middleware';

const env = getEnv();
const app = express();

// CORS allowlist (the browser only ever talks to this server; the API key stays here).
app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/forge', forgeRoutes);

app.use(errorMiddleware);

app.listen(env.SERVER_PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Project Forge server running on port ${env.SERVER_PORT}`);
});
