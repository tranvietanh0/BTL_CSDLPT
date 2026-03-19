const crypto = require('node:crypto');
const { getPool } = require('../db/site-clients');

function normalizeSite(input) {
  return String(input || '').trim().toLowerCase();
}

function makeIds(sourceSite, destinationSite) {
  const suffix = Date.now().toString();
  const nonce = crypto.randomBytes(2).toString('hex');

  return {
    globalTxnId: `GTXN_RUNTIME_${suffix}_${nonce}`,
    sourceTxnId: `GD_${sourceSite.toUpperCase()}_${suffix}_${nonce}`,
    destinationTxnId: `GD_${destinationSite.toUpperCase()}_${suffix}_${nonce}`
  };
}

async function lockAccount(client, accountNumber) {
  const result = await client.query(
    `
      SELECT so_tai_khoan, so_du, trang_thai, ma_chi_nhanh_mo
      FROM tai_khoan
      WHERE so_tai_khoan = $1
      FOR UPDATE
    `,
    [accountNumber]
  );

  return result.rows[0] || null;
}

async function insertOrUpdateLog(client, payload) {
  await client.query(
    `
      INSERT INTO nhat_ky_giao_dich_phan_tan (
        global_txn_id,
        loai_nghiep_vu,
        site_dieu_phoi,
        site_nguon,
        site_dich,
        trang_thai_toan_cuc,
        buoc_hien_tai,
        loi_cuoi,
        thoi_gian_tao,
        thoi_gian_cap_nhat
      ) VALUES ($1, 'INTER_BRANCH_TRANSFER', $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (global_txn_id)
      DO UPDATE SET
        trang_thai_toan_cuc = EXCLUDED.trang_thai_toan_cuc,
        buoc_hien_tai = EXCLUDED.buoc_hien_tai,
        loi_cuoi = EXCLUDED.loi_cuoi,
        thoi_gian_cap_nhat = EXCLUDED.thoi_gian_cap_nhat
    `,
    [
      payload.globalTxnId,
      payload.coordinatorSite,
      payload.sourceSite,
      payload.destinationSite,
      payload.status,
      payload.step,
      payload.lastError || null,
      payload.createdAt,
      payload.updatedAt
    ]
  );
}

async function createPendingTransaction(client, values) {
  await client.query(
    `
      INSERT INTO giao_dich (
        ma_giao_dich,
        global_txn_id,
        so_tai_khoan_nguon,
        so_tai_khoan_dich,
        loai_giao_dich,
        so_tien,
        site_khoi_tao,
        site_nguon,
        site_dich,
        thoi_gian_giao_dich,
        noi_dung,
        trang_thai
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    `,
    [
      values.transactionId,
      values.globalTxnId,
      values.sourceAccount,
      values.destinationAccount,
      values.type,
      values.amount,
      values.initiatingSite,
      values.sourceSite,
      values.destinationSite,
      values.createdAt,
      values.description,
      values.status
    ]
  );
}

async function completeTransaction(client, transactionId) {
  await client.query('UPDATE giao_dich SET trang_thai = $2 WHERE ma_giao_dich = $1', [transactionId, 'COMPLETED']);
}

async function abortTransaction(client, transactionId) {
  await client.query('UPDATE giao_dich SET trang_thai = $2 WHERE ma_giao_dich = $1', [transactionId, 'ABORTED']);
}

async function compensateDestination(destinationPool, destinationAccount, amount, destinationTxnId) {
  const client = await destinationPool.connect();

  try {
    await client.query('BEGIN');
    await client.query('UPDATE tai_khoan SET so_du = so_du - $2 WHERE so_tai_khoan = $1', [destinationAccount, amount]);
    await abortTransaction(client, destinationTxnId);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function transferBetweenSites(payload) {
  const sourceSite = normalizeSite(payload.sourceSite);
  const destinationSite = normalizeSite(payload.destinationSite);
  const amount = Number(payload.amount);

  if (!sourceSite || !destinationSite || sourceSite === destinationSite) {
    throw new Error('Source site va destination site phai hop le va khac nhau');
  }

  if (!payload.sourceAccount || !payload.destinationAccount) {
    throw new Error('Tai khoan nguon va dich la bat buoc');
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('So tien chuyen khong hop le');
  }

  const ids = makeIds(sourceSite, destinationSite);
  const createdAt = new Date();
  const sourcePool = getPool(sourceSite);
  const destinationPool = getPool(destinationSite);
  const sourceClient = await sourcePool.connect();
  const destinationClient = await destinationPool.connect();
  let destinationCommitted = false;

  try {
    await sourceClient.query('BEGIN');
    await destinationClient.query('BEGIN');

    await insertOrUpdateLog(sourceClient, {
      globalTxnId: ids.globalTxnId,
      coordinatorSite: sourceSite.toUpperCase(),
      sourceSite: sourceSite.toUpperCase(),
      destinationSite: destinationSite.toUpperCase(),
      status: 'INIT',
      step: 'VALIDATING',
      createdAt,
      updatedAt: createdAt
    });

    const [sourceAccount, destinationAccount] = await Promise.all([
      lockAccount(sourceClient, payload.sourceAccount),
      lockAccount(destinationClient, payload.destinationAccount)
    ]);

    if (!sourceAccount) {
      throw new Error('Khong tim thay tai khoan nguon');
    }

    if (!destinationAccount) {
      throw new Error('Khong tim thay tai khoan dich');
    }

    if (sourceAccount.trang_thai !== 'ACTIVE' || destinationAccount.trang_thai !== 'ACTIVE') {
      throw new Error('Tai khoan phai o trang thai ACTIVE');
    }

    if (Number(sourceAccount.so_du) < amount) {
      throw new Error('So du khong du');
    }

    await createPendingTransaction(sourceClient, {
      transactionId: ids.sourceTxnId,
      globalTxnId: ids.globalTxnId,
      sourceAccount: payload.sourceAccount,
      destinationAccount: payload.destinationAccount,
      type: 'TRANSFER',
      amount,
      initiatingSite: sourceSite.toUpperCase(),
      sourceSite: sourceSite.toUpperCase(),
      destinationSite: destinationSite.toUpperCase(),
      createdAt,
      description: payload.description || 'Chuyen tien lien chi nhanh',
      status: 'PENDING'
    });

    await createPendingTransaction(destinationClient, {
      transactionId: ids.destinationTxnId,
      globalTxnId: ids.globalTxnId,
      sourceAccount: payload.sourceAccount,
      destinationAccount: payload.destinationAccount,
      type: 'TRANSFER_IN_AUDIT',
      amount,
      initiatingSite: destinationSite.toUpperCase(),
      sourceSite: sourceSite.toUpperCase(),
      destinationSite: destinationSite.toUpperCase(),
      createdAt,
      description: payload.description || 'Audit giao dich lien chi nhanh',
      status: 'PENDING'
    });

    await insertOrUpdateLog(sourceClient, {
      globalTxnId: ids.globalTxnId,
      coordinatorSite: sourceSite.toUpperCase(),
      sourceSite: sourceSite.toUpperCase(),
      destinationSite: destinationSite.toUpperCase(),
      status: 'PREPARED',
      step: 'BOTH_SITES_PREPARED',
      createdAt,
      updatedAt: new Date()
    });

    await sourceClient.query('UPDATE tai_khoan SET so_du = so_du - $2 WHERE so_tai_khoan = $1', [payload.sourceAccount, amount]);
    await destinationClient.query('UPDATE tai_khoan SET so_du = so_du + $2 WHERE so_tai_khoan = $1', [payload.destinationAccount, amount]);

    await completeTransaction(sourceClient, ids.sourceTxnId);
    await completeTransaction(destinationClient, ids.destinationTxnId);

    await destinationClient.query('COMMIT');
    destinationCommitted = true;

    await insertOrUpdateLog(sourceClient, {
      globalTxnId: ids.globalTxnId,
      coordinatorSite: sourceSite.toUpperCase(),
      sourceSite: sourceSite.toUpperCase(),
      destinationSite: destinationSite.toUpperCase(),
      status: 'PREPARED',
      step: 'DESTINATION_COMMITTED',
      createdAt,
      updatedAt: new Date()
    });

    await sourceClient.query('COMMIT');

    const finalizeClient = await sourcePool.connect();
    try {
      await finalizeClient.query('BEGIN');
      await insertOrUpdateLog(finalizeClient, {
        globalTxnId: ids.globalTxnId,
        coordinatorSite: sourceSite.toUpperCase(),
        sourceSite: sourceSite.toUpperCase(),
        destinationSite: destinationSite.toUpperCase(),
        status: 'COMMITTED',
        step: 'DONE',
        createdAt,
        updatedAt: new Date()
      });
      await finalizeClient.query('COMMIT');
    } catch (logError) {
      await finalizeClient.query('ROLLBACK');
      throw logError;
    } finally {
      finalizeClient.release();
    }

    return {
      globalTxnId: ids.globalTxnId,
      status: 'COMMITTED',
      sourceTransactionId: ids.sourceTxnId,
      destinationTransactionId: ids.destinationTxnId
    };
  } catch (error) {
    try {
      await destinationClient.query('ROLLBACK');
    } catch (_rollbackDestinationError) {
      // noop
    }

    try {
      await sourceClient.query('ROLLBACK');
    } catch (_rollbackSourceError) {
      // noop
    }

    if (destinationCommitted) {
      try {
        await compensateDestination(destinationPool, payload.destinationAccount, amount, ids.destinationTxnId);
      } catch (_compensationError) {
        // noop
      }
    }

    try {
      const retryClient = await sourcePool.connect();
      try {
        await retryClient.query('BEGIN');
        await insertOrUpdateLog(retryClient, {
          globalTxnId: ids.globalTxnId,
          coordinatorSite: sourceSite.toUpperCase(),
          sourceSite: sourceSite.toUpperCase(),
          destinationSite: destinationSite.toUpperCase(),
          status: 'ABORTED',
          step: 'ROLLBACK',
          lastError: error.message,
          createdAt,
          updatedAt: new Date()
        });
        await retryClient.query('COMMIT');
      } catch (_logError) {
        await retryClient.query('ROLLBACK');
      } finally {
        retryClient.release();
      }
    } catch (_connectError) {
      // noop
    }

    throw error;
  } finally {
    sourceClient.release();
    destinationClient.release();
  }
}

module.exports = {
  transferBetweenSites
};
