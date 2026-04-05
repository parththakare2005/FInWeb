import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { CATEGORY_COLORS } from '../utils/mockData';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';

function fmt(n) {
  if (Math.abs(n) >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + Math.abs(n).toFixed(0);
}
function fmtFull(n) {
  return '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span>{p.name}:</span><span style={{ fontWeight: 700 }}>${p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { summary, transactions } = useFinance();
  const { totalBalance, totalIncome, totalExpenses, categoryBreakdown, monthlyTrend, savingsRate } = summary;

  // Recent 5 transactions
  const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  // Pie data
  const pieData = Object.entries(categoryBreakdown || {})
    .sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }));

  // Month-over-month change
  const lastTwo = (monthlyTrend || []).slice(-2);
  const expenseChange = lastTwo.length === 2 ? ((lastTwo[1].expense - lastTwo[0].expense) / lastTwo[0].expense * 100) : 0;
  const incomeChange = lastTwo.length === 2 ? ((lastTwo[1].income - lastTwo[0].income) / lastTwo[0].income * 100) : 0;

  const summaryCards = [
    { type: 'balance', label: 'Total Balance', value: fmtFull(totalBalance), icon: <Wallet size={18} />, iconClass: 'balance', sub: `${savingsRate}% savings rate`, subColor: parseFloat(savingsRate) > 0 ? 'var(--green)' : 'var(--red)' },
    { type: 'income', label: 'Total Income', value: fmtFull(totalIncome), icon: <TrendingUp size={18} />, iconClass: 'income', sub: `${incomeChange >= 0 ? '+' : ''}${incomeChange.toFixed(1)}% vs last month`, subColor: incomeChange >= 0 ? 'var(--green)' : 'var(--red)' },
    { type: 'expense', label: 'Total Expenses', value: fmtFull(totalExpenses), icon: <TrendingDown size={18} />, iconClass: 'expense', sub: `${expenseChange >= 0 ? '+' : ''}${expenseChange.toFixed(1)}% vs last month`, subColor: expenseChange > 0 ? 'var(--red)' : 'var(--green)' },
    { type: 'savings', label: 'Net Savings', value: fmtFull(totalIncome - totalExpenses), icon: <PiggyBank size={18} />, iconClass: 'savings', sub: 'Cumulative savings', subColor: 'var(--amber)' },
  ];

  return (
    <div className="page-content">
      {/* Summary cards */}
      <div className="summary-grid">
        {summaryCards.map((c, i) => (
          <div key={c.type} className={`summary-card ${c.type}`} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className={`card-icon ${c.iconClass}`} style={{ color: c.iconClass === 'income' ? 'var(--green)' : c.iconClass === 'expense' ? 'var(--red)' : c.iconClass === 'savings' ? 'var(--amber)' : 'var(--accent)' }}>{c.icon}</div>
            <div className="card-label">{c.label}</div>
            <div className="card-value">{c.value}</div>
            <div className="card-sub" style={{ color: c.subColor }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Monthly Trend */}
        <div className="chart-card full-width">
          <div className="chart-title">Monthly Cash Flow</div>
          <div className="chart-subtitle">Income vs expenses over the last 6 months</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmt} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#4ade80" strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#f87171" strokeWidth={2} fill="url(#expenseGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Spending Pie */}
        <div className="chart-card">
          <div className="chart-title">Spending by Category</div>
          <div className="chart-subtitle">Expense distribution breakdown</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#6b7280'} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Legend formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Bar */}
        <div className="chart-card">
          <div className="chart-title">Monthly Net Balance</div>
          <div className="chart-subtitle">Net income after expenses each month</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmt} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="net" name="Net" radius={[4, 4, 0, 0]}>
                {(monthlyTrend || []).map((entry, i) => (
                  <Cell key={i} fill={entry.net >= 0 ? '#4ade80' : '#f87171'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="tx-table-container">
        <div className="tx-table-header">
          <div className="tx-table-title">Recent Transactions</div>
        </div>
        {recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No transactions yet</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(tx => (
                <tr key={tx._id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{tx.title}</td>
                  <td>
                    <span className="badge" style={{ background: `${CATEGORY_COLORS[tx.category]}22`, color: CATEGORY_COLORS[tx.category] }}>
                      <span className="badge-dot" />
                      {tx.category}
                    </span>
                  </td>
                  <td>{new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}</td>
                  <td><span className={`type-chip type-${tx.type}`}>{tx.type}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={`amount-${tx.type}`}>
                      {tx.type === 'income' ? <ArrowUpRight size={12} style={{ display: 'inline' }} /> : <ArrowDownRight size={12} style={{ display: 'inline' }} />}
                      ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
