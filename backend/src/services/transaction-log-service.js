const { querySite } = require('../db/site-clients');

async function listDistributedLogs() {
  const result = await querySite(
    'hn',
    `
      WITH all_logs AS (
        SELECT global_txn_id, loai_nghiep_vu, site_dieu_phoi, site_nguon, site_dich, trang_thai_toan_cuc, buoc_hien_tai, loi_cuoi, thoi_gian_tao, thoi_gian_cap_nhat
        FROM public.nhat_ky_giao_dich_phan_tan
        UNION ALL
        SELECT global_txn_id, loai_nghiep_vu, site_dieu_phoi, site_nguon, site_dich, trang_thai_toan_cuc, buoc_hien_tai, loi_cuoi, thoi_gian_tao, thoi_gian_cap_nhat
        FROM remote_dn.nhat_ky_giao_dich_phan_tan
        UNION ALL
        SELECT global_txn_id, loai_nghiep_vu, site_dieu_phoi, site_nguon, site_dich, trang_thai_toan_cuc, buoc_hien_tai, loi_cuoi, thoi_gian_tao, thoi_gian_cap_nhat
        FROM remote_hcm.nhat_ky_giao_dich_phan_tan
      )
      SELECT *
      FROM all_logs
      ORDER BY thoi_gian_cap_nhat DESC, global_txn_id DESC
    `
  );

  return result.rows;
}

module.exports = {
  listDistributedLogs
};
