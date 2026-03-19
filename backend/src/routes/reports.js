const express = require('express');
const { runDistributedQuery } = require('../services/distributed-query-service');

const router = express.Router();

router.get('/reports/:queryId', async (req, res, next) => {
  try {
    const rows = await runDistributedQuery(req.params.queryId);
    res.json({ data: rows });
  } catch (error) {
    if (error.message === 'Unsupported distributed query') {
      return res.status(404).json({ error: error.message });
    }

    return next(error);
  }
});

module.exports = router;
