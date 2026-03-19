import React, { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import { History, RefreshCcw, Clock, ArrowRightLeft } from 'lucide-react';

interface LogEntry {
  global_txn_id: string;
  loai_nghiep_vu: string;
  site_dieu_phoi: string;
  site_nguon: string;
  site_dich: string;
  trang_thai_toan_cuc: string;
  buoc_hien_tai: string;
  loi_cuoi?: string | null;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
}

interface TransactionRow {
  ma_giao_dich: string;
  global_txn_id: string | null;
  so_tai_khoan_nguon: string | null;
  so_tai_khoan_dich: string | null;
  loai_giao_dich: string;
  so_tien: number;
  site_khoi_tao: string;
  thoi_gian_giao_dich: string;
  noi_dung: string;
  trang_thai: string;
}

const Logs: React.FC = () => {
  const [site, setSite] = useState('hn');
  const [accountNumber, setAccountNumber] = useState('');
  const { data: logsData, loading, error, request: fetchLogs } = useApi<{ data: LogEntry[] }>();
  const { data: historyData, loading: historyLoading, request: fetchHistory } = useApi<{ data: TransactionRow[] }>();

  useEffect(() => {
    fetchLogs('/api/logs');
    const interval = setInterval(() => fetchLogs('/api/logs'), 5000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  useEffect(() => {
    fetchHistory(`/api/transactions?site=${site}`);
  }, [fetchHistory, site]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMMITTED': return <span className="badge badge-success">Committed</span>;
      case 'ABORTED': return <span className="badge badge-danger">Aborted</span>;
      case 'PREPARED': return <span className="badge badge-info">Prepared</span>;
      case 'INIT': return <span className="badge badge-warning">Initializing</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={20} color="var(--primary)" /> Nhật ký giao dịch toàn cục
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Theo dõi các giao dịch liên chi nhánh và trạng thái điều phối</p>
        </div>
        <button 
          onClick={() => fetchLogs('/api/logs')}
          style={{ background: 'white', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}
        >
          <RefreshCcw size={16} className={loading ? 'spin' : ''} /> Làm mới
        </button>
      </div>

      {error && (
        <div className="card" style={{ border: '1px solid #fecaca', background: '#fff1f2', color: '#9f1239' }}>
          <strong>Không tải được nhật ký giao dịch.</strong>
          <p style={{ marginTop: '0.5rem' }}>{error}</p>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
            <tr>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Thời gian</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Global TXN ID</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tuyến giao dịch</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Điều phối</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Bước hiện tại</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {logsData?.data.map((log, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '1rem 1.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                     <Clock size={12} /> {new Date(log.thoi_gian_cap_nhat || log.thoi_gian_tao).toLocaleTimeString('vi-VN')}
                   </div>
                 </td>
                <td style={{ padding: '1rem 1.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 500 }}>
                  {log.global_txn_id.substring(0, 18)}...
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <div style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>{log.site_nguon.toUpperCase()}</span>
                    <ArrowRightLeft size={12} color="var(--text-muted)" />
                    <span style={{ fontWeight: 600 }}>{log.site_dich.toUpperCase()}</span>
                  </div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{log.loai_nghiep_vu}</p>
                </td>
                <td style={{ padding: '1rem 1.5rem', fontWeight: 600, fontSize: '0.875rem' }}>
                  {log.site_dieu_phoi.toUpperCase()}
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <span style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', background: '#e0f2fe', color: '#0369a1', fontSize: '0.7rem', fontWeight: 600 }}>
                    {log.buoc_hien_tai}
                  </span>
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  {getStatusBadge(log.trang_thai_toan_cuc)}
                </td>
              </tr>
            ))}
            {logsData?.data.length === 0 && !loading && (
               <tr><td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có giao dịch toàn cục nào.</td></tr>
             )}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Lịch sử giao dịch theo site / tài khoản</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Phục vụ yêu cầu tra cứu lịch sử giao dịch trong đề bài.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select value={site} onChange={(event) => setSite(event.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <option value="hn">HN</option>
              <option value="dn">ĐN</option>
              <option value="hcm">HCM</option>
            </select>
            <input value={accountNumber} onChange={(event) => setAccountNumber(event.target.value)} placeholder="Lọc theo số tài khoản" style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
            <button onClick={() => fetchHistory(`/api/transactions?site=${site}${accountNumber ? `&accountNumber=${accountNumber}` : ''}`)} style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'white' }}>Xem lịch sử</button>
          </div>
        </div>

        <div style={{ overflow: 'hidden', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
              <tr>
                <th style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Mã GD</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Loại</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tài khoản</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Số tiền</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Thời gian</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {historyLoading ? (
                <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải lịch sử giao dịch...</td></tr>
              ) : (historyData?.data || []).map((row) => (
                <tr key={row.ma_giao_dich} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '1rem' }}>{row.ma_giao_dich}</td>
                  <td style={{ padding: '1rem' }}>{row.loai_giao_dich}</td>
                  <td style={{ padding: '1rem' }}>{row.so_tai_khoan_nguon || '-'} {'->'} {row.so_tai_khoan_dich || '-'}</td>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{Number(row.so_tien).toLocaleString('vi-VN')}</td>
                  <td style={{ padding: '1rem' }}>{new Date(row.thoi_gian_giao_dich).toLocaleString('vi-VN')}</td>
                  <td style={{ padding: '1rem' }}><span className={`badge ${row.trang_thai === 'COMPLETED' ? 'badge-success' : 'badge-danger'}`}>{row.trang_thai}</span></td>
                </tr>
              ))}
              {!historyLoading && (historyData?.data || []).length === 0 && (
                <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Không có lịch sử giao dịch phù hợp.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Logs;
