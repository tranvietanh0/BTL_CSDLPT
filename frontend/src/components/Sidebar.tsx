import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  SendHorizontal, 
  BarChart3, 
  History,
  Building2
} from 'lucide-react';
import { Page } from '../App';

interface SidebarProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'accounts', label: 'Khách hàng & tài khoản', icon: <Users size={20} /> },
    { id: 'transfer', label: 'Nghiệp vụ giao dịch', icon: <SendHorizontal size={20} /> },
    { id: 'reports', label: 'Báo cáo', icon: <BarChart3 size={20} /> },
    { id: 'logs', label: 'Nhật ký & lịch sử', icon: <History size={20} /> },
  ];

  return (
    <aside style={{
      background: 'var(--primary)',
      color: 'white',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      width: '260px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.5rem' }}>
        <div style={{
          background: 'white',
          color: 'var(--primary)',
          borderRadius: '8px',
          padding: '0.5rem',
          display: 'flex'
        }}>
          <Building2 size={24} />
        </div>
         <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Ngân hàng phân tán</h1>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id as Page)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: 'none',
              background: currentPage === item.id ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
              color: 'white',
              textAlign: 'left',
              width: '100%',
              fontSize: '0.925rem',
              fontWeight: currentPage === item.id ? 600 : 400,
              transition: 'all 0.2s'
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
         <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>Giai đoạn 04</p>
         <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>Đồ án CSDL phân tán</p>
      </div>
    </aside>
  );
};

export default Sidebar;
