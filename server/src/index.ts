import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './lib/env.js';
import { publicDir } from './middleware/upload.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        env.ALLOW_TEMP_ORIGIN ||
        origin === env.CLIENT_URL ||
        /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+):3000$/.test(origin)
      ) {
        cb(null, true);
      } else {
        cb(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));

// Only public uploads are served statically; private PDFs live outside publicDir
app.use('/uploads/public', express.static(publicDir));

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'shivastro-api', message: 'ShivAstro Express API is running' });
});

app.use('/api', publicRouter);
app.use('/api/admin', adminRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Internal server error';
  console.error('[API Error]', message);
  res.status(500).json({ error: message });
});

app.listen(env.PORT, () => {
  console.log(`ShivAstro API listening on http://localhost:${env.PORT}`);
});
