const express = require('express');
const { sites } = require('../config/sites');
const {
  depositToAccount,
  withdrawFromAccount,
  transferWithinSite,
  listTransactions,
  getSiteCustomers
} = require('../services/banking-operations');

const router = express.Router();
const validSiteKeys = new Set(sites.map((site) => site.key));

function validateSite(site) {
  if (!site) {
    throw new Error('Thiếu site');
  }

  if (!validSiteKeys.has(String(site).toLowerCase())) {
    throw new Error('Site không hợp lệ');
  }
}

function mapError(error) {
  const known = new Set([
    'Thiếu site',
    'Site không hợp lệ',
    'Số tiền không hợp lệ',
    'Không tìm thấy tài khoản',
    'Tài khoản phải ở trạng thái ACTIVE',
    'Số dư không đủ',
    'Tài khoản nguồn và đích là bắt buộc',
    'Tài khoản nguồn và đích phải khác nhau'
  ]);

  return known.has(error.message) ? 400 : 500;
}

router.get('/customers', async (req, res, next) => {
  try {
    const site = String(req.query.site || '').toLowerCase();
    validateSite(site);
    const rows = await getSiteCustomers(site);
    res.json({ data: rows });
  } catch (error) {
    if (mapError(error) === 400) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

router.get('/transactions', async (req, res, next) => {
  try {
    const site = String(req.query.site || '').toLowerCase();
    validateSite(site);
    const rows = await listTransactions({ site, accountNumber: req.query.accountNumber });
    res.json({ data: rows });
  } catch (error) {
    if (mapError(error) === 400) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

router.post('/deposits', async (req, res, next) => {
  try {
    validateSite(req.body.site);
    const result = await depositToAccount(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (mapError(error) === 400) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

router.post('/withdrawals', async (req, res, next) => {
  try {
    validateSite(req.body.site);
    const result = await withdrawFromAccount(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (mapError(error) === 400) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

router.post('/local-transfers', async (req, res, next) => {
  try {
    validateSite(req.body.site);
    const result = await transferWithinSite(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (mapError(error) === 400) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

module.exports = router;
