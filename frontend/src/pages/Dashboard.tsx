import React, { useEffect } from 'react';
import { useApi } from '../hooks/useApi';
import { 
  Activity, 
  Database, 
  Server, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  CreditCard,
  Users
} from 'lucide-react';

interface SiteHealth {
  site: string;
  ok: boolean;
  error?: string;
}

interface HealthData {
  project: string;
  phase: string;
  siteCount: number;
  siteHealth: SiteHealth[];
  replicatedTables: string[];
  implementationFocus: string[];
  sites: Array<{
    key: string;
    name: string;
    branchCode: string;
    region: string;
    dbName: string;
  }>;
}

interface BalanceRow {
  ma_chi_nhanh: string;
  ten_chi_nhanh: string;
  so_tai_khoan: number | string;
  tong_so_du: number | string;
}

const Dashboard: React.FC = () => {
  const { data: healthData, error: healthError, request: fetchHealth } = useApi<HealthData>();
  const { data: q1Data, error: q1Error, request: fetchQ1 } = useApi<{ data: BalanceRow[] }>();

  useEffect(() => {
    fetchHealth('/api/health');
    fetchQ1('/api/reports/q1');
  }, [fetchHealth, fetchQ1]);

  const totalBalance = (q1Data?.data || []).reduce((sum, row) => sum + Number(row.tong_so_du || 0), 0);
  const totalAccounts = (q1Data?.data || []).reduce((sum, row) => sum + Number(row.so_tai_khoan || 0), 0);
  const healthySites = (healthData?.siteHealth || []).filter((site) => site.ok).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: '#e0f2fe', color: '#0369a1', borderRadius: '12px' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Tổng số dư</p>
            <h3 style={{ fontSize: '1.25rem' }}>
              {totalBalance ? totalBalance.toLocaleString('vi-VN') : '---'} <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>VND</span>
            </h3>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: '#dcfce7', color: '#15803d', borderRadius: '12px' }}>
            <Users size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Site khỏe</p>
            <h3 style={{ fontSize: '1.25rem' }}>{healthySites}/{healthData?.siteCount || 0}</h3>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: '#fef9c3', color: '#a16207', borderRadius: '12px' }}>
            <CreditCard size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Tổng tài khoản</p>
            <h3 style={{ fontSize: '1.25rem' }}>{totalAccounts || '---'}</h3>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: '#f3e8ff', color: '#7e22ce', borderRadius: '12px' }}>
            <Activity size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Phase hiện tại</p>
            <h3 style={{ fontSize: '1.05rem' }}>{healthData?.phase || '---'}</h3>
          </div>
        </div>
      </div>

      {(healthError || q1Error) && (
        <div className="card" style={{ border: '1px solid #fecaca', background: '#fff1f2', color: '#9f1239' }}>
          <strong>Không tải đủ dữ liệu dashboard.</strong>
          <p style={{ marginTop: '0.5rem' }}>{healthError || q1Error}</p>
        </div>
      )}

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Server size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Trạng thái các site</h3>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
          {healthData?.sites?.map((site) => {
            const status = healthData.siteHealth.find((item) => item.site === site.key);
            const connected = Boolean(status?.ok);

            return (
            <div key={site.key} className="card" style={{ borderLeft: `4px solid ${connected ? '#10b981' : '#ef4444'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 600, fontSize: '1rem' }}>{site.name}</span>
                {connected ? 
                  <span className="badge badge-success"><CheckCircle2 size={12} style={{ marginRight: '4px' }} /> Online</span> : 
                  <span className="badge badge-danger"><XCircle size={12} style={{ marginRight: '4px' }} /> Offline</span>
                }
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Khu vực</span>
                  <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{site.region}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Database</span>
                  <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{site.dbName}</span>
                </div>
                {!connected && (
                  <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.5rem' }}>{status?.error}</p>
                )}
              </div>
            </div>
          )})}
        </div>
      </div>

      <div className="card" style={{ background: 'var(--primary)', color: 'white' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Database size={20} /> Điểm nhấn triển khai
        </h3>
        <ul style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          {(healthData?.implementationFocus || []).map((item) => (
            <li key={item} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem' }}>
              <CheckCircle2 size={16} color="#10b981" /> {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
