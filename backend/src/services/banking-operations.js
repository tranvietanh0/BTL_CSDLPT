const crypto = require('node:crypto');
const { getPool } = require('../db/site-clients');

function normalizeSite(input) {
  return String(input || '').trim().toLowerCase();
}

function makeTransactionId(prefix) {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
}

async function getAccountForUpdate(client, accountNumber) {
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

function assertPositiveAmount(amount) {
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('Số tiền không hợp lệ');
  }

  return value;
}

function assertActiveAccount(account) {
  if (!account) {
    throw new Error('Không tìm thấy tài khoản');
  }

  if (account.trang_thai !== 'ACTIVE') {
    throw new Error('Tài khoản phải ở trạng thái ACTIVE');
  }
}

async function insertTransaction(client, payload) {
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
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'COMPLETED')
    `,
    [
      payload.transactionId,
      payload.globalTxnId || null,
      payload.sourceAccount || null,
      payload.destinationAccount || null,
      payload.type,
      payload.amount,
      payload.site,
      payload.sourceSite,
      payload.destinationSite,
      payload.createdAt,
      payload.description
    ]
  );
}

async function depositToAccount(payload) {
  const site = normalizeSite(payload.site);
  const amount = assertPositiveAmount(payload.amount);
  const pool = getPool(site);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const account = await getAccountForUpdate(client, payload.accountNumber);
    assertActiveAccount(account);

    await client.query('UPDATE tai_khoan SET so_du = so_du + $2 WHERE so_tai_khoan = $1', [payload.accountNumber, amount]);
    await insertTransaction(client, {
      transactionId: makeTransactionId(`GD_${site.toUpperCase()}_NAP`),
      type: 'DEPOSIT',
      amount,
      site: site.toUpperCase(),
      sourceSite: site.toUpperCase(),
      destinationSite: site.toUpperCase(),
      destinationAccount: payload.accountNumber,
      createdAt: new Date(),
      description: payload.description || 'Gửi tiền tại quầy'
    });
    await client.query('COMMIT');

    return { status: 'COMPLETED', site: site.toUpperCase(), accountNumber: payload.accountNumber, amount };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function withdrawFromAccount(payload) {
  const site = normalizeSite(payload.site);
  const amount = assertPositiveAmount(payload.amount);
  const pool = getPool(site);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const account = await getAccountForUpdate(client, payload.accountNumber);
    assertActiveAccount(account);

    if (Number(account.so_du) < amount) {
      throw new Error('Số dư không đủ');
    }

    await client.query('UPDATE tai_khoan SET so_du = so_du - $2 WHERE so_tai_khoan = $1', [payload.accountNumber, amount]);
    await insertTransaction(client, {
      transactionId: makeTransactionId(`GD_${site.toUpperCase()}_RUT`),
      type: 'WITHDRAW',
      amount,
      site: site.toUpperCase(),
      sourceSite: site.toUpperCase(),
      destinationSite: site.toUpperCase(),
      sourceAccount: payload.accountNumber,
      createdAt: new Date(),
      description: payload.description || 'Rút tiền tại quầy'
    });
    await client.query('COMMIT');

    return { status: 'COMPLETED', site: site.toUpperCase(), accountNumber: payload.accountNumber, amount };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function transferWithinSite(payload) {
  const site = normalizeSite(payload.site);
  const amount = assertPositiveAmount(payload.amount);

  if (!payload.sourceAccount || !payload.destinationAccount) {
    throw new Error('Tài khoản nguồn và đích là bắt buộc');
  }

  if (payload.sourceAccount === payload.destinationAccount) {
    throw new Error('Tài khoản nguồn và đích phải khác nhau');
  }

  const pool = getPool(site);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const ordered = [payload.sourceAccount, payload.destinationAccount].sort();
    const accounts = new Map();

    for (const accountNumber of ordered) {
      const account = await getAccountForUpdate(client, accountNumber);
      accounts.set(accountNumber, account);
    }

    const sourceAccount = accounts.get(payload.sourceAccount);
    const destinationAccount = accounts.get(payload.destinationAccount);
    assertActiveAccount(sourceAccount);
    assertActiveAccount(destinationAccount);

    if (Number(sourceAccount.so_du) < amount) {
      throw new Error('Số dư không đủ');
    }

    await client.query('UPDATE tai_khoan SET so_du = so_du - $2 WHERE so_tai_khoan = $1', [payload.sourceAccount, amount]);
    await client.query('UPDATE tai_khoan SET so_du = so_du + $2 WHERE so_tai_khoan = $1', [payload.destinationAccount, amount]);
    await insertTransaction(client, {
      transactionId: makeTransactionId(`GD_${site.toUpperCase()}_NOIBO`),
      type: 'TRANSFER',
      amount,
      site: site.toUpperCase(),
      sourceSite: site.toUpperCase(),
      destinationSite: site.toUpperCase(),
      sourceAccount: payload.sourceAccount,
      destinationAccount: payload.destinationAccount,
      createdAt: new Date(),
      description: payload.description || 'Chuyển tiền cùng chi nhánh'
    });
    await client.query('COMMIT');

    return {
      status: 'COMPLETED',
      site: site.toUpperCase(),
      sourceAccount: payload.sourceAccount,
      destinationAccount: payload.destinationAccount,
      amount
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function listTransactions(payload) {
  const site = normalizeSite(payload.site);
  const pool = getPool(site);
  const filters = [];
  const params = [];

  if (payload.accountNumber) {
    params.push(payload.accountNumber);
    filters.push(`(so_tai_khoan_nguon = $${params.length} OR so_tai_khoan_dich = $${params.length})`);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const result = await pool.query(
    `
      SELECT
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
      FROM giao_dich
      ${whereClause}
      ORDER BY thoi_gian_giao_dich DESC, ma_giao_dich DESC
      LIMIT 25
    `,
    params
  );

  return result.rows;
}

async function getSiteCustomers(siteKey) {
  const result = await getPool(siteKey).query(
    `
      SELECT
        ma_khach_hang,
        ho_ten,
        cccd,
        so_dien_thoai,
        email,
        ma_chi_nhanh_quan_ly,
        trang_thai,
        ngay_tao
      FROM khach_hang
      ORDER BY ma_khach_hang
    `
  );

  return result.rows;
}

module.exports = {
  depositToAccount,
  withdrawFromAccount,
  transferWithinSite,
  listTransactions,
  getSiteCustomers
};
