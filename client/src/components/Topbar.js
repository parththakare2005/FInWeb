import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { Menu, Sun, Moon, Shield, Eye } from 'lucide-react';

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', subtitle: 'Your financial overview' },
  transactions: { title: 'Transactions', subtitle: 'Manage and track your spending' },
  insights: { title: 'Insights', subtitle: 'Understand your financial patterns' },
};

export default function Topbar({ title, onMenuToggle }) {
  const { role, setRole, theme, setTheme } = useFinance();
  const info = PAGE_TITLES[title] || PAGE_TITLES.dashboard;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="theme-btn" onClick={onMenuToggle} style={{ display: 'none' }}
          ref={el => { if (el) { el.style.display = window.innerWidth <= 768 ? 'flex' : 'none'; } }}>
          <Menu size={18} />
        </button>
        <div className="topbar-left">
          <div className="topbar-title">{info.title}</div>
          <div className="topbar-subtitle">{today} · {info.subtitle}</div>
        </div>
      </div>

      <div className="topbar-right">
        <div className="role-selector">
          <button className={`role-btn ${role === 'viewer' ? 'active' : ''}`} onClick={() => setRole('viewer')}>
            <Eye size={12} style={{ display: 'inline', marginRight: 4 }} />Viewer
          </button>
          <button className={`role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
            <Shield size={12} style={{ display: 'inline', marginRight: 4 }} />Admin
          </button>
        </div>

        <button className="theme-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Toggle theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white' }}>
          {role === 'admin' ? 'A' : 'V'}
        </div>
      </div>
    </div>
  );
}
