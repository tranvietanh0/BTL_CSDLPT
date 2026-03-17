const sites = [
  {
    key: 'hn',
    name: 'Ha Noi Site',
    branchCode: 'CN_HN',
    dbName: 'bank_hn',
    port: 5433,
    region: 'Mien Bac',
    role: 'Home site cho khach hang va tai khoan khu vuc Bac'
  },
  {
    key: 'dn',
    name: 'Da Nang Site',
    branchCode: 'CN_DN',
    dbName: 'bank_dn',
    port: 5434,
    region: 'Mien Trung',
    role: 'Home site cho khach hang va tai khoan khu vuc Trung'
  },
  {
    key: 'hcm',
    name: 'Ho Chi Minh Site',
    branchCode: 'CN_HCM',
    dbName: 'bank_hcm',
    port: 5435,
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
