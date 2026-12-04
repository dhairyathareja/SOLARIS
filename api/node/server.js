/* File overview: api/node/server.js
 * Purpose: primary Node API bootstrap with CORS, DB init, and route registration.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const analyzeRouter = require('./routes/analyze');
const { connectDb } = require('./services/db');

const app = express();
const PORT = Number(process.env.PORT || 8000);

const configuredOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://43.205.98.214,https://43.205.98.214')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

app.set('trust proxy', 1);

app.use((req, res, next) => cors({
  origin(origin, callback) {
    // Allow non-browser tools, internal proxies, and same-origin requests (e.g. ALB host).
    if (!origin) return callback(null, true);
    const host = req.headers.host;
    if (host && (origin === `http://${host}` || origin === `https://${host}`)) {
      return callback(null, true);
    }
    if (configuredOrigins.includes('*') || configuredOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
})(req, res, next));
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', analyzeRouter);

const frontendDist = process.env.FRONTEND_DIST || path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

connectDb();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Node API listening on ${PORT}`);
});
