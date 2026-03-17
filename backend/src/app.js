const express = require('express');
const path = require('path');
const { sites, replicatedTables, fragmentedTables } = require('./config/sites');

const app = express();
const frontendDir = path.resolve(__dirname, '../../frontend');

app.use(express.json());
app.use(express.static(frontendDir));

app.get('/api/health', (_req, res) => {
  res.json({
    project: 'he-thong-quan-ly-ngan-hang-phan-tan',
    phase: 'phase-01-scope-kien-truc',
    docker: true,
    siteCount: sites.length,
    sites,
    replicatedTables,
    fragmentedTables,
    implementationFocus: [
      'Luoc do toan cuc',
      'Quy tac phan manh va cap phat',
      'Cau truc repo de vao Phase 02',
      'UI shell dep hon muc demo co ban'
    ]
  });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

module.exports = app;
