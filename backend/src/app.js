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
    phase: 'phase-02-csdl-phan-tan',
    docker: true,
    siteCount: sites.length,
    sites,
    replicatedTables,
    fragmentedTables,
    implementationFocus: [
      '3 site PostgreSQL voi schema va seed data that',
      'FDW ket noi HN DN HCM',
      '5 truy van phan tan co expected output',
      'Constraint local enforce fragmentation theo site'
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
