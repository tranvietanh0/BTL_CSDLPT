import React from 'react';
import { Bell, Search, UserCircle } from 'lucide-react';
import { Page } from '../App';

interface HeaderProps {
  currentPage: Page;
}

const Header: React.FC<HeaderProps> = ({ currentPage }) => {
  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard': return 'Bảng điều khiển hệ thống';
      case 'accounts': return 'Khách hàng và tài khoản theo chi nhánh';
      case 'transfer': return 'Nghiệp vụ gửi, rút và chuyển tiền';
      case 'reports': return 'Truy vấn và báo cáo phân tán';
      case 'logs': return 'Nhật ký giao dịch và lịch sử tài khoản';
      default: return 'Tổng quan';
    }
  };

  return (
    <header style={{
      height: '70px',
      background: 'white',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 10,
      width: '100%'
    }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{getPageTitle()}</h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Tìm nhanh..." 
            style={{
              padding: '0.5rem 1rem 0.5rem 2.25rem',
              borderRadius: '20px',
              border: '1px solid var(--border)',
              background: '#f1f5f9',
              fontSize: '0.875rem',
              width: '240px'
            }} 
          />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}><Bell size={20} /></button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ textAlign: 'right' }}>
               <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>Nhóm đồ án</p>
               <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Demo cục bộ</p>
            </div>
            <UserCircle size={32} color="var(--primary)" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
