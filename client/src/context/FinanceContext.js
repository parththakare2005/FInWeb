import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { INITIAL_TRANSACTIONS } from '../utils/mockData';

const FinanceContext = createContext();

const STORAGE_KEY = 'finance_dashboard_data';
const ROLE_KEY = 'finance_dashboard_role';

function loadFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

const initialState = {
  transactions: loadFromStorage() || INITIAL_TRANSACTIONS,
  role: localStorage.getItem(ROLE_KEY) || 'viewer',
  filters: { type: 'all', category: 'all', search: '', sortBy: 'date', order: 'desc' },
  loading: false,
  error: null,
  theme: localStorage.getItem('theme') || 'dark',
  apiMode: false, // Toggle to use real backend
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      localStorage.setItem(ROLE_KEY, action.payload);
      return { ...state, role: action.payload };

    case 'SET_THEME':
      localStorage.setItem('theme', action.payload);
      return { ...state, theme: action.payload };

    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case 'RESET_FILTERS':
      return { ...state, filters: { type: 'all', category: 'all', search: '', sortBy: 'date', order: 'desc' } };

    case 'ADD_TRANSACTION': {
      const newTxs = [action.payload, ...state.transactions];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTxs));
      return { ...state, transactions: newTxs };
    }

    case 'UPDATE_TRANSACTION': {
      const updated = state.transactions.map(t => t._id === action.payload._id ? action.payload : t);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { ...state, transactions: updated };
    }

    case 'DELETE_TRANSACTION': {
      const filtered = state.transactions.filter(t => t._id !== action.payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return { ...state, transactions: filtered };
    }

    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload };

    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    default:
      return state;
  }
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setRole = useCallback((role) => dispatch({ type: 'SET_ROLE', payload: role }), []);
  const setTheme = useCallback((theme) => dispatch({ type: 'SET_THEME', payload: theme }), []);
  const setFilter = useCallback((filter) => dispatch({ type: 'SET_FILTER', payload: filter }), []);
  const resetFilters = useCallback(() => dispatch({ type: 'RESET_FILTERS' }), []);

  const addTransaction = useCallback((tx) => {
    const newTx = { ...tx, _id: String(Date.now()), date: tx.date || new Date().toISOString(), createdAt: new Date().toISOString() };
    dispatch({ type: 'ADD_TRANSACTION', payload: newTx });
    return newTx;
  }, []);

  const updateTransaction = useCallback((tx) => {
    dispatch({ type: 'UPDATE_TRANSACTION', payload: tx });
  }, []);

  const deleteTransaction = useCallback((id) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  }, []);

  const resetToSampleData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'SET_TRANSACTIONS', payload: INITIAL_TRANSACTIONS });
  }, []);

  // Computed: filtered & sorted transactions
  const filteredTransactions = (() => {
    let txs = [...state.transactions];
    const { type, category, search, sortBy, order } = state.filters;
    if (type !== 'all') txs = txs.filter(t => t.type === type);
    if (category !== 'all') txs = txs.filter(t => t.category === category);
    if (search) txs = txs.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()));

    txs.sort((a, b) => {
      let valA = a[sortBy], valB = b[sortBy];
      if (sortBy === 'date') { valA = new Date(valA); valB = new Date(valB); }
      if (sortBy === 'amount') { valA = Number(valA); valB = Number(valB); }
      return order === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
    return txs;
  })();

  // Summary stats
  const summary = (() => {
    const txs = state.transactions;
    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = income - expenses;

    const categoryMap = {};
    txs.filter(t => t.type === 'expense').forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

    const monthlyMap = {};
    txs.forEach(t => {
      const key = new Date(t.date).toISOString().slice(0, 7);
      if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expense: 0, month: key };
      monthlyMap[key][t.type] += t.amount;
    });

    const monthlyTrend = Object.values(monthlyMap).sort((a, b) => a.month > b.month ? 1 : -1).slice(-6).map(m => ({
      ...m,
      net: m.income - m.expense,
      label: new Date(m.month + '-15').toLocaleString('default', { month: 'short', year: '2-digit' })
    }));

    const highestCategory = Object.entries(categoryMap).sort((a, b) => b[1] - a[1])[0];
    const savingsRate = income > 0 ? ((income - expenses) / income * 100) : 0;

    return {
      totalBalance: balance,
      totalIncome: income,
      totalExpenses: expenses,
      transactionCount: txs.length,
      categoryBreakdown: categoryMap,
      monthlyTrend,
      highestSpendingCategory: highestCategory ? { name: highestCategory[0], amount: highestCategory[1] } : null,
      savingsRate: savingsRate.toFixed(1),
    };
  })();

  return (
    <FinanceContext.Provider value={{
      ...state,
      filteredTransactions,
      summary,
      setRole,
      setTheme,
      setFilter,
      resetFilters,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      resetToSampleData,
      isAdmin: state.role === 'admin',
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
};
