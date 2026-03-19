import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transfer from './pages/Transfer';
import Reports from './pages/Reports';
import Logs from './pages/Logs';

export type Page = 'dashboard' | 'accounts' | 'transfer' | 'reports' | 'logs';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'accounts': return <Accounts />;
      case 'transfer': return <Transfer />;
      case 'reports': return <Reports />;
      case 'logs': return <Logs />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <Header currentPage={currentPage} />
        <main>
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
