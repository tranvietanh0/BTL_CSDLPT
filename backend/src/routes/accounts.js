const express = require('express');
const { sites } = require('../config/sites');
const { getSiteAccounts } = require('../services/distributed-query-service');

const router = express.Router();
const validSiteKeys = new Set(sites.map((site) => site.key));

router.get('/branches', (_req, res) => {
  res.json({ data: sites });
});

router.get('/accounts', async (req, res, next) => {
  try {
    const site = String(req.query.site || '').toLowerCase();

    if (!site) {
      return res.status(400).json({ error: 'Missing site query parameter' });
    }

    if (!validSiteKeys.has(site)) {
      return res.status(400).json({ error: 'Invalid site query parameter' });
    }

    const accounts = await getSiteAccounts(site);
    return res.json({ data: accounts });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
