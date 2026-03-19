import React, { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import { BarChart3, RefreshCcw, Table as TableIcon, AlertCircle } from 'lucide-react';

const Reports: React.FC = () => {
  const [activeReport, setActiveReport] = useState<string>('q1');
  const { data: reportData, loading, error, request: fetchReport } = useApi<any>();

  const reports = [
    { id: 'q1', title: 'Tổng số dư toàn hệ thống', desc: 'Tổng hợp số dư của cả 3 site qua FDW.' },
    { id: 'q2', title: 'Khách hàng giao dịch liên site', desc: 'Liệt kê khách hàng có giao dịch khác home-site.' },
    { id: 'q3', title: 'Tài khoản giao dịch nhiều nhất', desc: 'Thống kê tài khoản có tần suất giao dịch cao.' },
    { id: 'q4', title: 'Giao dịch vượt ngưỡng', desc: 'Giao dịch liên site từ 10 triệu VND trở lên.' },
    { id: 'q5', title: 'Đối soát giao dịch liên site', desc: 'Đối chiếu giao dịch theo global_txn_id.' },
  ];

  useEffect(() => {
    fetchReport('/api/reports/q1');
  }, [fetchReport]);

  const handleFetch = (id: string) => {
    setActiveReport(id);
    fetchReport(`/api/reports/${id}`);
  };

  const renderTable = () => {
    if (!reportData?.data || reportData.data.length === 0) return null;
    
    const columns = Object.keys(reportData.data[0]);
    
    return (
      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
            <tr>
              {columns.map(col => (
                <th key={col} style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {col.replace(/_/g, ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reportData.data.map((row: any, i: number) => (
              <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                {columns.map(col => (
                  <td key={col} style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                    {((typeof row[col] === 'number' || !Number.isNaN(Number(row[col]))) && (col.includes('so_du') || col.includes('so_tien')))
                      ? Number(row[col]).toLocaleString('vi-VN') 
                      : row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={18} /> Chọn truy vấn
        </h3>
        {reports.map((report) => (
          <button
            key={report.id}
            onClick={() => handleFetch(report.id)}
            style={{
              padding: '1rem',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              background: activeReport === report.id ? '#e0f2fe' : 'white',
              textAlign: 'left',
              transition: 'all 0.2s',
              borderColor: activeReport === report.id ? 'var(--primary-light)' : 'var(--border)'
            }}
          >
            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: activeReport === report.id ? 'var(--primary)' : 'var(--text-main)' }}>
              {report.id.toUpperCase()}: {report.title}
            </p>
             <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{report.desc}</p>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{reports.find(r => r.id === activeReport)?.title}</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Kết quả truy vấn trên dữ liệu phân tán</p>
          </div>
        </div>

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
            <RefreshCcw size={32} className="spin" style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
            <p>Đang chạy truy vấn phân tán...</p>
          </div>
        ) : reportData ? (
          renderTable()
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '4rem', background: '#f8fafc' }}>
            <TableIcon size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-muted)' }}>Chọn một truy vấn bên trái để xem dữ liệu.</p>
          </div>
        )}

        {error && (
          <div className="card" style={{ background: '#fff1f2', border: '1px solid #fecaca', color: '#9f1239' }}>
            <p style={{ fontWeight: 600 }}>Lỗi tải truy vấn</p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>{error}</p>
          </div>
        )}

        {reportData?.data?.length === 0 && !loading && (
          <div className="card" style={{ background: '#fff7ed', border: '1px solid #ffedd5', color: '#9a3412', display: 'flex', gap: '1rem' }}>
            <AlertCircle size={20} />
            <div>
              <p style={{ fontWeight: 600 }}>Không có kết quả</p>
              <p style={{ fontSize: '0.875rem' }}>Truy vấn hiện tại không trả về dòng dữ liệu nào.</p>
            </div>
          </div>
        )}
      </div>
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Reports;
