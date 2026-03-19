const express = require('express');
const path = require('path');
const fs = require('node:fs');
const { sites, replicatedTables, fragmentedTables } = require('./config/sites');
const { pingSites } = require('./db/site-clients');
const accountsRouter = require('./routes/accounts');
const bankingRouter = require('./routes/banking');
const reportsRouter = require('./routes/reports');
const transfersRouter = require('./routes/transfers');

const app = express();
const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');
const frontendDir = fs.existsSync(frontendDistDir)
  ? frontendDistDir
  : path.resolve(__dirname, '../../frontend');

app.use(express.json());
app.use(express.static(frontendDir));

app.get('/api/health', async (_req, res) => {
  const siteHealth = await pingSites();

  res.json({
    project: 'he-thong-quan-ly-ngan-hang-phan-tan',
    phase: 'phase-04-bao-cao-va-ban-giao',
    docker: true,
    siteCount: sites.length,
    sites,
    siteHealth,
    replicatedTables,
    fragmentedTables,
    implementationFocus: [
      'API truy van phan tan va danh sach tai khoan theo site',
      'Transfer lien chi nhanh voi coordinator app-level',
      'Dashboard, report, transfer form va bang log',
      'Health check 3 site va metadata cho demo'
    ]
  });
});

app.use('/api', accountsRouter);
app.use('/api', bankingRouter);
app.use('/api', reportsRouter);
app.use('/api', transfersRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((error, _req, res, _next) => {
  res.status(500).json({ error: error.message });
});

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

module.exports = app;
