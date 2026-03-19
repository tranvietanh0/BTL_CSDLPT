import React, { useEffect, useMemo, useState } from 'react';
import { useApi } from '../hooks/useApi';
import { Search, RefreshCcw, Landmark } from 'lucide-react';

interface Account {
  so_tai_khoan: string;
  loai_tai_khoan: string;
  so_du: number;
  trang_thai: string;
  ma_chi_nhanh_mo: string;
  ho_ten: string;
}

interface Branch {
  key: string;
  name: string;
}

interface Customer {
  ma_khach_hang: string;
  ho_ten: string;
  cccd: string;
  so_dien_thoai: string;
  email: string;
  ma_chi_nhanh_quan_ly: string;
  trang_thai: string;
}

const Accounts: React.FC = () => {
  const [selectedSite, setSelectedSite] = useState<string>('hn');
  const [filter, setFilter] = useState<string>('');
  const { data: accountsData, loading, error: accountsError, request: fetchAccounts } = useApi<{ data: Account[] }>();
  const { data: customersData, request: fetchCustomers } = useApi<{ data: Customer[] }>();
  const { data: branchesData, error: branchesError, request: fetchBranches } = useApi<{ data: Branch[] }>();

  useEffect(() => {
    fetchBranches('/api/branches');
  }, [fetchBranches]);

  useEffect(() => {
    fetchAccounts(`/api/accounts?site=${selectedSite}`);
    fetchCustomers(`/api/customers?site=${selectedSite}`);
  }, [selectedSite, fetchAccounts, fetchCustomers]);

  const filteredAccounts = useMemo(() => {
    const source = accountsData?.data || [];
    const keyword = filter.trim().toLowerCase();

    if (!keyword) {
      return source;
    }

    return source.filter((account) =>
      account.so_tai_khoan.toLowerCase().includes(keyword) ||
      account.ho_ten.toLowerCase().includes(keyword)
    );
  }, [accountsData, filter]);

  const filteredCustomers = useMemo(() => {
    const source = customersData?.data || [];
    const keyword = filter.trim().toLowerCase();

    if (!keyword) {
      return source;
    }

    return source.filter((customer) =>
      customer.ma_khach_hang.toLowerCase().includes(keyword) ||
      customer.ho_ten.toLowerCase().includes(keyword) ||
      customer.cccd.toLowerCase().includes(keyword)
    );
  }, [customersData, filter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {(branchesData?.data || []).map((site) => (
            <button
              key={site.key}
              onClick={() => setSelectedSite(site.key)}
              style={{
                padding: '0.625rem 1.25rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: selectedSite === site.key ? 'var(--primary)' : 'white',
                color: selectedSite === site.key ? 'white' : 'var(--text-main)',
                fontWeight: 500,
                fontSize: '0.875rem',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <Landmark size={16} />
               {site.name}
            </button>
          ))}
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
               placeholder="Lọc theo số tài khoản hoặc tên..." 
               value={filter}
               onChange={(event) => setFilter(event.target.value)}
              style={{
                padding: '0.5rem 1rem 0.5rem 2.25rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                fontSize: '0.875rem',
                width: '200px'
              }} 
            />
          </div>
          <button onClick={() => {
            fetchAccounts(`/api/accounts?site=${selectedSite}`);
            fetchCustomers(`/api/customers?site=${selectedSite}`);
          }} style={{ 
             background: 'white', 
             border: '1px solid var(--border)', 
             borderRadius: '8px', 
            padding: '0.5rem',
            color: 'var(--text-muted)'
          }}>
             <RefreshCcw size={18} />
           </button>
         </div>
       </div>

       {(accountsError || branchesError) && (
         <div className="card" style={{ border: '1px solid #fecaca', background: '#fff1f2', color: '#9f1239' }}>
           <strong>Không tải được dữ liệu tài khoản.</strong>
           <p style={{ marginTop: '0.5rem' }}>{accountsError || branchesError}</p>
         </div>
       )}

       <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
         <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>Danh sách tài khoản</div>
         <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
            <tr>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Số tài khoản</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Khách hàng</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Loại</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Số dư</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trạng thái</th>
             </tr>
           </thead>
           <tbody>
             {loading ? (
               <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Đang tải dữ liệu...</td></tr>
             ) : filteredAccounts.map((acc, idx) => (
               <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                 <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--primary)' }}>{acc.so_tai_khoan}</td>
                 <td style={{ padding: '1rem 1.5rem' }}>{acc.ho_ten}</td>
                 <td style={{ padding: '1rem 1.5rem' }}>
                   <span style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', background: '#f1f5f9', fontSize: '0.75rem' }}>{acc.loai_tai_khoan}</span>
                 </td>
                 <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{Number(acc.so_du).toLocaleString('vi-VN')} <span style={{ fontSize: '0.7rem' }}>VND</span></td>
                 <td style={{ padding: '1rem 1.5rem' }}>
                   <span className={`badge ${acc.trang_thai === 'ACTIVE' ? 'badge-success' : 'badge-warning'}`}>
                     {acc.trang_thai}
                  </span>
                </td>
              </tr>
            ))}
             {!loading && filteredAccounts.length === 0 && (
               <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Không có tài khoản phù hợp ở site này.</td></tr>
             )}
          </tbody>
        </table>
       </div>

       <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
         <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>Danh sách khách hàng</div>
         <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
           <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
             <tr>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Mã KH</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Họ tên</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>CCCD</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Điện thoại</th>
               <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Trạng thái</th>
             </tr>
           </thead>
           <tbody>
             {filteredCustomers.map((customer) => (
               <tr key={customer.ma_khach_hang} style={{ borderBottom: '1px solid #f1f5f9' }}>
                 <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--primary)' }}>{customer.ma_khach_hang}</td>
                 <td style={{ padding: '1rem 1.5rem' }}>{customer.ho_ten}</td>
                 <td style={{ padding: '1rem 1.5rem' }}>{customer.cccd}</td>
                 <td style={{ padding: '1rem 1.5rem' }}>{customer.so_dien_thoai}</td>
                 <td style={{ padding: '1rem 1.5rem' }}><span className={`badge ${customer.trang_thai === 'ACTIVE' ? 'badge-success' : 'badge-warning'}`}>{customer.trang_thai}</span></td>
               </tr>
             ))}
             {filteredCustomers.length === 0 && (
               <tr><td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Không có khách hàng phù hợp ở site này.</td></tr>
             )}
           </tbody>
         </table>
       </div>
     </div>
  );
};

export default Accounts;
