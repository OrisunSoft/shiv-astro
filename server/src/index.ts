import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { env } from './lib/env.js';
import { publicDir } from './middleware/upload.js';
import { prisma } from './lib/prisma.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { kundliRouter } from './routes/kundli.js';
import { portalRouter } from './routes/portal.js';
import { salesRouter } from './routes/sales.js';
import { bootstrapPortalData } from './lib/bootstrap.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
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
app.get('/uploads/public/:filename', async (req, res, next) => {
  try {
    const filename = path.basename(req.params.filename);
    const asset = await prisma.uploadedAsset.findUnique({ where: { filename } });
    if (!asset) {
      next();
      return;
    }
    try {
      fs.writeFileSync(path.join(publicDir, filename), asset.data);
    } catch {
      // ignore disk write error on read-only FS
    }
    res.setHeader('Content-Type', asset.mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.send(Buffer.from(asset.data));
  } catch (err) {
    next(err);
  }
});

app.use('/api', publicRouter);
app.use('/api', kundliRouter);
app.use('/api', portalRouter);
app.use('/api/sales', salesRouter);
app.use('/api/admin', adminRouter);

// Serve Next.js frontend on the same domain when web/.next is built
const candidateWebDirs = [
  path.resolve(__dirname, '../../web'),
  path.resolve(process.cwd(), '../web'),
  path.resolve(process.cwd(), 'web')
];
const webDir = candidateWebDirs.find((d) => fs.existsSync(path.join(d, '.next', 'BUILD_ID'))) || candidateWebDirs[0];
const nextBuildDir = path.join(webDir, '.next');
const isTsDev = __filename.endsWith('.ts');
const webMounted = !isTsDev && process.env.DISABLE_UNIFIED_WEB !== 'true' && fs.existsSync(path.join(nextBuildDir, 'BUILD_ID'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'shivastro-api', webMounted, webDirExists: fs.existsSync(webDir) });
});

if (webMounted) {
  process.env.UNIFIED_SERVER = 'true';
  const nextModulePath = path.join(webDir, 'node_modules', 'next');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const next = require(nextModulePath);
  const nextApp = next({ dev: false, dir: webDir });
  const handle = nextApp.getRequestHandler();
  const readyPromise = nextApp.prepare();

  app.all('*', async (req, res, nextFn) => {
    try {
      await readyPromise;
      return handle(req, res);
    } catch (err) {
      return nextFn(err);
    }
  });
} else {
  app.get('/', (_req, res) => {
    res.json({ ok: true, service: 'shivastro-api', message: 'ShivAstro Express API is running' });
  });
}

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Internal server error';
  console.error('[API Error]', message);
  res.status(500).json({ error: message });
});

app.listen(env.PORT, () => {
  console.log(`ShivAstro Unified Server listening on http://localhost:${env.PORT}`);
  void bootstrapPortalData();
});
