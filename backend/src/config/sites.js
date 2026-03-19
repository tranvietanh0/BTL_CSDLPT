const sites = [
  {
    key: 'hn',
    name: 'Ha Noi Site',
    branchCode: 'CN_HN',
    host: process.env.HN_DB_HOST || '127.0.0.1',
    dbName: process.env.HN_DB_NAME || 'bank_hn',
    port: Number(process.env.HN_DB_PORT || 5433),
    region: 'Mien Bac',
    role: 'Home site cho khach hang va tai khoan khu vuc Bac'
  },
  {
    key: 'dn',
    name: 'Da Nang Site',
    branchCode: 'CN_DN',
    host: process.env.DN_DB_HOST || '127.0.0.1',
    dbName: process.env.DN_DB_NAME || 'bank_dn',
    port: Number(process.env.DN_DB_PORT || 5434),
    region: 'Mien Trung',
    role: 'Home site cho khach hang va tai khoan khu vuc Trung'
  },
  {
    key: 'hcm',
    name: 'Ho Chi Minh Site',
    branchCode: 'CN_HCM',
    host: process.env.HCM_DB_HOST || '127.0.0.1',
    dbName: process.env.HCM_DB_NAME || 'bank_hcm',
    port: Number(process.env.HCM_DB_PORT || 5435),
    region: 'Mien Nam',
    role: 'Home site cho khach hang va tai khoan khu vuc Nam'
  }
];

const replicatedTables = ['ChiNhanh'];

const fragmentedTables = [
  {
    table: 'KhachHang',
    rule: 'Phan manh ngang theo MaChiNhanhQuanLy'
  },
  {
    table: 'TaiKhoan',
    rule: 'Phan manh ngang theo MaChiNhanhMo'
  },
  {
    table: 'GiaoDich',
    rule: 'Phan manh ngang theo site khoi tao giao dich'
  }
];

module.exports = {
  sites,
  replicatedTables,
  fragmentedTables
};
