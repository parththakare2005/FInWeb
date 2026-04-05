import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { CATEGORY_COLORS } from '../utils/mockData';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, LineChart, Line, ReferenceLine
} from 'recharts';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, Zap, Target } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || 'var(--text-primary)', display: 'flex', gap: 8 }}>
          <span>{p.name}:</span><span style={{ fontWeight: 700 }}>${Number(p.value).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>
      ))}
    </div>
  );
};

export default function Insights() {
  const { transactions, summary } = useFinance();
  const { categoryBreakdown, monthlyTrend, totalIncome, totalExpenses, savingsRate, highestSpendingCategory } = summary;

  // Average monthly spend/income
  const months = monthlyTrend?.length || 1;
  const avgMonthlyIncome = totalIncome / months;
  const avgMonthlyExpense = totalExpenses / months;

  // Month-over-month changes (last two months)
  const lastTwo = (monthlyTrend || []).slice(-2);
  const expenseMoM = lastTwo.length === 2 && lastTwo[0].expense > 0
    ? ((lastTwo[1].expense - lastTwo[0].expense) / lastTwo[0].expense * 100) : 0;
  const incomeMoM = lastTwo.length === 2 && lastTwo[0].income > 0
    ? ((lastTwo[1].income - lastTwo[0].income) / lastTwo[0].income * 100) : 0;

  // Category data sorted
  const categoryData = useMemo(() => Object.entries(categoryBreakdown || {})
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100, pct: totalExpenses > 0 ? (value / totalExpenses * 100).toFixed(1) : 0 }))
    .sort((a, b) => b.value - a.value), [categoryBreakdown, totalExpenses]);

  // Daily spending pattern (day of week)
  const dowMap = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
  const dowData = useMemo(() => {
    const map = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    transactions.filter(t => t.type === 'expense').forEach(t => {
      map[new Date(t.date).getDay()] += t.amount;
    });
    return Object.entries(map).map(([d, v]) => ({ day: dowMap[d], value: Math.round(v) }));
  }, [transactions]);

  // Radar data (normalized category spending)
  const radarData = useMemo(() => {
    const top6 = categoryData.slice(0, 6);
    const max = top6[0]?.value || 1;
    return top6.map(c => ({ category: c.name, amount: Math.round(c.value / max * 100) }));
  }, [categoryData]);

  // Running balance trend
  const balanceTrend = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    let running = 0;
    return sorted.map(t => {
      running += t.type === 'income' ? t.amount : -t.amount;
      return { date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), balance: Math.round(running * 100) / 100 };
    }).filter((_, i) => i % 3 === 0 || i === sorted.length - 1); // sample every 3rd point
  }, [transactions]);

  // Smart insights
  const insights = useMemo(() => {
    const list = [];
    const sr = parseFloat(savingsRate);

    if (sr > 20) list.push({ icon: '🌟', color: 'var(--green)', title: 'Great savings rate!', desc: `You're saving ${savingsRate}% of your income — well above the recommended 20%.` });
    else if (sr > 0) list.push({ icon: '💡', color: 'var(--amber)', title: 'Room to improve savings', desc: `Your ${savingsRate}% savings rate is positive. Aim for 20%+ to build wealth faster.` });
    else list.push({ icon: '⚠️', color: 'var(--red)', title: 'Spending exceeds income', desc: 'Your expenses are higher than income. Review non-essential spending categories.' });

    if (highestSpendingCategory) list.push({ icon: '📊', color: 'var(--accent)', title: `Top spend: ${highestSpendingCategory.name}`, desc: `$${highestSpendingCategory.amount.toLocaleString('en-US', { minimumFractionDigits: 0 })} spent — ${((highestSpendingCategory.amount / totalExpenses) * 100).toFixed(0)}% of total expenses.` });

    if (expenseMoM > 10) list.push({ icon: '📈', color: 'var(--red)', title: 'Spending increased', desc: `Expenses rose ${expenseMoM.toFixed(1)}% this month. Check recent purchases.` });
    else if (expenseMoM < -10) list.push({ icon: '📉', color: 'var(--green)', title: 'Spending decreased', desc: `Great! Expenses dropped ${Math.abs(expenseMoM).toFixed(1)}% compared to last month.` });

    if (incomeMoM > 0) list.push({ icon: '💰', color: 'var(--green)', title: 'Income growing', desc: `Income is up ${incomeMoM.toFixed(1)}% month-over-month. Keep it up!` });

    const housing = categoryBreakdown?.Housing || 0;
    if (housing / avgMonthlyIncome > 0.35) list.push({ icon: '🏠', color: 'var(--amber)', title: 'High housing costs', desc: `Housing takes ${(housing / avgMonthlyIncome * 100 / months).toFixed(0)}% of monthly income. The 30% rule recommends staying below 30%.` });

    return list.slice(0, 4);
  }, [savingsRate, highestSpendingCategory, expenseMoM, incomeMoM, categoryBreakdown, avgMonthlyIncome, totalExpenses, months]);

  const fmt = (n) => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  return (
    <div className="page-content">

      {/* KPI row */}
      <div className="insights-grid" style={{ marginBottom: 24 }}>
        <div className="insight-card">
          <div className="insight-icon">📅</div>
          <div className="insight-label">Avg Monthly Income</div>
          <div className="insight-value" style={{ color: 'var(--green)' }}>{fmt(avgMonthlyIncome)}</div>
          <div className="insight-desc">across {months} months of data</div>
        </div>
        <div className="insight-card">
          <div className="insight-icon">💸</div>
          <div className="insight-label">Avg Monthly Expense</div>
          <div className="insight-value" style={{ color: 'var(--red)' }}>{fmt(avgMonthlyExpense)}</div>
          <div className="insight-desc">
            <span style={{ color: expenseMoM > 0 ? 'var(--red)' : 'var(--green)' }}>
              {expenseMoM > 0 ? '↑' : '↓'} {Math.abs(expenseMoM).toFixed(1)}%
            </span> vs last month
          </div>
        </div>
        <div className="insight-card">
          <div className="insight-icon">🏆</div>
          <div className="insight-label">Top Spending Category</div>
          <div className="insight-value" style={{ color: highestSpendingCategory ? CATEGORY_COLORS[highestSpendingCategory.name] : 'var(--text-primary)', fontSize: 18 }}>
            {highestSpendingCategory?.name || '—'}
          </div>
          <div className="insight-desc">{highestSpendingCategory ? fmt(highestSpendingCategory.amount) + ' total spent' : 'No data'}</div>
        </div>
        <div className="insight-card">
          <div className="insight-icon">💹</div>
          <div className="insight-label">Savings Rate</div>
          <div className="insight-value" style={{ color: parseFloat(savingsRate) >= 20 ? 'var(--green)' : parseFloat(savingsRate) > 0 ? 'var(--amber)' : 'var(--red)' }}>
            {savingsRate}%
          </div>
          <div className="insight-desc">target: ≥ 20%</div>
        </div>
        <div className="insight-card">
          <div className="insight-icon">📈</div>
          <div className="insight-label">Income MoM Change</div>
          <div className="insight-value" style={{ color: incomeMoM >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {incomeMoM >= 0 ? '+' : ''}{incomeMoM.toFixed(1)}%
          </div>
          <div className="insight-desc">month-over-month</div>
        </div>
        <div className="insight-card">
          <div className="insight-icon">🔢</div>
          <div className="insight-label">Expense MoM Change</div>
          <div className="insight-value" style={{ color: expenseMoM > 0 ? 'var(--red)' : 'var(--green)' }}>
            {expenseMoM > 0 ? '+' : ''}{expenseMoM.toFixed(1)}%
          </div>
          <div className="insight-desc">month-over-month</div>
        </div>
      </div>

      {/* Smart insights cards */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Zap size={18} style={{ color: 'var(--accent)' }} /> Smart Observations
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {insights.map((ins, i) => (
            <div key={i} className="insight-card" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '16px 18px' }}>
              <div style={{ fontSize: 22, flexShrink: 0 }}>{ins.icon}</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: ins.color, marginBottom: 3 }}>{ins.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{ins.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="charts-grid">
        {/* Category Bar */}
        <div className="chart-card">
          <div className="chart-title">Expense by Category</div>
          <div className="chart-subtitle">Total spend per category</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 10, left: 60, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tickFormatter={v => '$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Spent" radius={[0, 4, 4, 0]}>
                {categoryData.map(entry => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#6b7280'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Spending Radar */}
        <div className="chart-card">
          <div className="chart-title">Spending Profile</div>
          <div className="chart-subtitle">Relative category distribution (top 6)</div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="category" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
              <PolarRadiusAxis tick={false} axisLine={false} />
              <Radar name="Spending" dataKey="amount" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Day of week */}
        <div className="chart-card">
          <div className="chart-title">Spending by Day of Week</div>
          <div className="chart-subtitle">Which days you spend the most</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dowData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => '$' + v} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Spent" radius={[4, 4, 0, 0]}>
                {dowData.map((entry, i) => {
                  const maxVal = Math.max(...dowData.map(d => d.value));
                  return <Cell key={i} fill={entry.value === maxVal ? 'var(--red)' : 'var(--accent)'} fillOpacity={0.8} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Running balance */}
        <div className="chart-card">
          <div className="chart-title">Running Balance</div>
          <div className="chart-subtitle">Cumulative balance over time</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={balanceTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tickFormatter={v => '$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="var(--text-muted)" strokeDasharray="4 2" />
              <Line type="monotone" dataKey="balance" name="Balance" stroke="var(--accent)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly income vs expense comparison */}
        <div className="chart-card full-width">
          <div className="chart-title">Monthly Income vs Expense Comparison</div>
          <div className="chart-subtitle">Side-by-side breakdown per month</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => '$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v)} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="income" name="Income" fill="#4ade80" radius={[4, 4, 0, 0]} fillOpacity={0.85} />
              <Bar dataKey="expense" name="Expense" fill="#f87171" radius={[4, 4, 0, 0]} fillOpacity={0.85} />
            </BarChart>
          </ResponsiveContainer>

          {/* Category pct breakdown row */}
          <div style={{ marginTop: 20, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 12 }}>Expense share by category</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {categoryData.slice(0, 5).map(c => (
                <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 90, fontSize: 11, color: 'var(--text-secondary)', flexShrink: 0 }}>{c.name}</div>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${c.pct}%`, background: CATEGORY_COLORS[c.name] || 'var(--accent)' }} />
                  </div>
                  <div style={{ width: 44, textAlign: 'right', fontSize: 11, color: 'var(--text-secondary)', flexShrink: 0 }}>{c.pct}%</div>
                  <div style={{ width: 64, textAlign: 'right', fontSize: 11, fontWeight: 600, color: CATEGORY_COLORS[c.name], flexShrink: 0 }}>${c.value.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
