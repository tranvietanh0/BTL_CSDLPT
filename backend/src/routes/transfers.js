const express = require('express');
const { transferBetweenSites } = require('../services/transfer-coordinator');
const { listDistributedLogs } = require('../services/transaction-log-service');

const router = express.Router();

router.post('/transfers', async (req, res, next) => {
  try {
    const result = await transferBetweenSites(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (
      error.message === 'Source site va destination site phai hop le va khac nhau' ||
      error.message === 'Tai khoan nguon va dich la bat buoc' ||
      error.message === 'So tien chuyen khong hop le' ||
      error.message === 'Khong tim thay tai khoan nguon' ||
      error.message === 'Khong tim thay tai khoan dich' ||
      error.message === 'Tai khoan phai o trang thai ACTIVE' ||
      error.message === 'So du khong du'
    ) {
      return res.status(400).json({ error: error.message });
    }

    return next(error);
  }
});

router.get('/logs', async (_req, res, next) => {
  try {
    const rows = await listDistributedLogs();
    res.json({ data: rows });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
