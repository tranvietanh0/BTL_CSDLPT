const path = require('node:path');
const fs = require('node:fs');
const { querySite } = require('../db/site-clients');

const queryRoot = path.resolve(__dirname, '../../../sql/queries');

const queryMap = {
  q1: 'q1-tong-so-du-toan-he-thong.sql',
  q2: 'q2-khach-hang-giao-dich-khac-site.sql',
  q3: 'q3-top-tai-khoan-giao-dich-nhieu.sql',
  q4: 'q4-giao-dich-vuot-nguong-khac-site.sql',
  q5: 'q5-doi-soat-lien-site.sql'
};

function getQuerySql(queryId) {
  const fileName = queryMap[queryId];

  if (!fileName) {
    throw new Error('Unsupported distributed query');
  }

  return fs.readFileSync(path.join(queryRoot, fileName), 'utf8');
}

async function runDistributedQuery(queryId) {
  const result = await querySite('hn', getQuerySql(queryId));
  return result.rows;
}

async function getSiteAccounts(siteKey) {
  const result = await querySite(
    siteKey,
    `
      SELECT
        tk.so_tai_khoan,
        tk.loai_tai_khoan,
        tk.so_du,
        tk.trang_thai,
        tk.ma_chi_nhanh_mo,
        kh.ma_khach_hang,
        kh.ho_ten
      FROM tai_khoan tk
      JOIN khach_hang kh ON kh.ma_khach_hang = tk.ma_khach_hang
      ORDER BY tk.so_tai_khoan
    `
  );

  return result.rows;
}

module.exports = {
  runDistributedQuery,
  getSiteAccounts
};
