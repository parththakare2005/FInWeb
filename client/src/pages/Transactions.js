import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { CATEGORY_COLORS, CATEGORIES } from '../utils/mockData';
import TransactionModal from '../components/TransactionModal';
import { showToast } from '../components/Toast';
import { Plus, Search, ArrowUp, ArrowDown, Edit2, Trash2, ArrowUpRight, ArrowDownRight, Download, RotateCcw } from 'lucide-react';

const PAGE_SIZE = 12;

export default function Transactions() {
  const { filteredTransactions, filters, setFilter, resetFilters, deleteTransaction, isAdmin, resetToSampleData } = useFinance();
  const [modal, setModal] = useState({ open: false, editTx: null });
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const total = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const paginated = filteredTransactions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSort(field) {
    if (filters.sortBy === field) {
      setFilter({ order: filters.order === 'asc' ? 'desc' : 'asc' });
    } else {
      setFilter({ sortBy: field, order: 'desc' });
    }
    setPage(1);
  }

  function handleDelete(id) {
    deleteTransaction(id);
    showToast('Transaction deleted', 'error');
    setConfirmDelete(null);
  }

  function handleExport() {
    const headers = ['Title', 'Amount', 'Type', 'Category', 'Date', 'Note'];
    const rows = filteredTransactions.map(t => [
      t.title, t.amount, t.type, t.category,
      new Date(t.date).toLocaleDateString(), t.note || ''
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click();
    URL.revokeObjectURL(url);
    showToast('Exported to CSV', 'success');
  }

  const SortIcon = ({ field }) => {
    if (filters.sortBy !== field) return <span style={{ opacity: 0.3 }}>↕</span>;
    return filters.order === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />;
  };

  return (
    <div className="page-content">
      <div className="tx-table-container">
        <div className="tx-table-header">
          <div className="tx-table-title">
            All Transactions
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>{total} records</span>
          </div>

          <div className="filter-row">
            <div className="search-wrap">
              <Search size={14} className="search-icon" />
              <input className="search-input" placeholder="Search transactions..." value={filters.search}
                onChange={e => { setFilter({ search: e.target.value }); setPage(1); }} />
            </div>

            <select className="filter-select" value={filters.type} onChange={e => { setFilter({ type: e.target.value }); setPage(1); }}>
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            <select className="filter-select" value={filters.category} onChange={e => { setFilter({ category: e.target.value }); setPage(1); }}>
              <option value="all">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <button className="btn btn-ghost btn-sm" onClick={() => { resetFilters(); setPage(1); }} title="Reset filters">
              <RotateCcw size={13} />
            </button>

            <button className="btn btn-ghost btn-sm" onClick={handleExport} title="Export CSV">
              <Download size={13} />Export
            </button>

            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setModal({ open: true, editTx: null })}>
                <Plus size={14} />Add
              </button>
            )}
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No transactions found</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Try adjusting your filters</div>
            <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => { resetFilters(); setPage(1); }}>Reset Filters</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('title')}>Title <SortIcon field="title" /></th>
                  <th>Category</th>
                  <th onClick={() => handleSort('date')}>Date <SortIcon field="date" /></th>
                  <th>Type</th>
                  <th onClick={() => handleSort('amount')} style={{ textAlign: 'right' }}>Amount <SortIcon field="amount" /></th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {paginated.map((tx, i) => (
                  <tr key={tx._id} style={{ animationDelay: `${i * 0.03}s` }}>
                    <td>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{tx.title}</div>
                      {tx.note && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{tx.note}</div>}
                    </td>
                    <td>
                      <span className="badge" style={{ background: `${CATEGORY_COLORS[tx.category]}22`, color: CATEGORY_COLORS[tx.category] }}>
                        <span className="badge-dot" />
                        {tx.category}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td><span className={`type-chip type-${tx.type}`}>{tx.type}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={`amount-${tx.type}`}>
                        {tx.type === 'income' ? <ArrowUpRight size={12} style={{ display: 'inline' }} /> : <ArrowDownRight size={12} style={{ display: 'inline' }} />}
                        ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setModal({ open: true, editTx: tx })}>
                            <Edit2 size={12} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(tx._id)}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <div>Showing {Math.min((page - 1) * PAGE_SIZE + 1, total)}–{Math.min(page * PAGE_SIZE, total)} of {total}</div>
            <div className="pagination-btns">
              <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                return p <= totalPages ? (
                  <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ) : null;
              })}
              <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Delete Transaction?</div>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20 }}>This action cannot be undone.</p>
              <div className="form-actions">
                <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <TransactionModal open={modal.open} onClose={() => setModal({ open: false, editTx: null })} editTx={modal.editTx} />
    </div>
  );
}
