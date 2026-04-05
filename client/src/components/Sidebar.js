import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { LayoutDashboard, CreditCard, BarChart3, X } from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: CreditCard },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

export default function Sidebar({ currentPage, onNavigate, isOpen, onClose }) {
  const { summary } = useFinance();

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">💰</div>
        <span className="logo-text">Fintrack</span>
      </div>

      <nav className="nav-section">
        <div className="nav-label">Navigation</div>
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}>
              <Icon className="nav-icon" size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', padding: '14px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Balance</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: summary.totalBalance >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {summary.totalBalance >= 0 ? '+' : ''}${summary.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{summary.transactionCount} transactions</div>
        </div>
      </div>
    </aside>
  );
}
