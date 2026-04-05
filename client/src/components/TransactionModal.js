
import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { showToast } from './Toast';
import { X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/mockData';

export default function TransactionModal({ open, onClose, editTx }) {
  const { addTransaction, updateTransaction } = useFinance();
  const [form, setForm] = useState({ title: '', amount: '', type: 'expense', category: 'Food', date: '', note: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editTx) {
      setForm({
        title: editTx.title || '',
        amount: editTx.amount || '',
        type: editTx.type || 'expense',
        category: editTx.category || 'Food',
        date: editTx.date ? new Date(editTx.date).toISOString().slice(0, 10) : '',
        note: editTx.note || '',
      });
    } else {
      setForm({ title: '', amount: '', type: 'expense', category: 'Food', date: new Date().toISOString().slice(0, 10), note: '' });
    }
    setErrors({});
  }, [editTx, open]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) e.amount = 'Valid amount required';
    if (!form.date) e.date = 'Date is required';
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const payload = { ...form, amount: parseFloat(form.amount) };
    if (editTx) {
      updateTransaction({ ...editTx, ...payload });
      showToast('Transaction updated', 'success');
    } else {
      addTransaction(payload);
      showToast('Transaction added', 'success');
    }
    onClose();
  }

  function set(field, value) {
    setForm(f => {
      const updated = { ...f, [field]: value };
      // Reset category if type changes
      if (field === 'type') {
        const cats = value === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        updated.category = cats[0];
      }
      return updated;
    });
    setErrors(e => ({ ...e, [field]: undefined }));
  }

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{editTx ? 'Edit Transaction' : 'Add Transaction'}</div>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-input" placeholder="e.g. Grocery Store" value={form.title}
              onChange={e => set('title', e.target.value)} />
            {errors.title && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.title}</div>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Amount ($)</label>
              <input className="form-input" type="number" step="0.01" min="0" placeholder="0.00"
                value={form.amount} onChange={e => set('amount', e.target.value)} />
              {errors.amount && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.amount}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.date}
                onChange={e => set('date', e.target.value)} />
              {errors.date && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.date}</div>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Note (optional)</label>
            <input className="form-input" placeholder="Add a note..." value={form.note}
              onChange={e => set('note', e.target.value)} />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editTx ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
