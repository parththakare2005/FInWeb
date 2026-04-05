const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');

router.get('/summary', async (req, res) => {
  try {
    const transactions = await Transaction.find();
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expenses;

    // Category breakdown
    const categoryMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

    // Monthly data (last 6 months)
    const monthlyMap = {};
    transactions.forEach(t => {
      const key = new Date(t.date).toISOString().slice(0, 7);
      if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expense: 0 };
      monthlyMap[key][t.type] += t.amount;
    });

    const months = Object.keys(monthlyMap).sort().slice(-6).map(month => ({
      month,
      income: monthlyMap[month].income,
      expense: monthlyMap[month].expense,
      net: monthlyMap[month].income - monthlyMap[month].expense
    }));

    const highestCategory = Object.entries(categoryMap).sort((a, b) => b[1] - a[1])[0];

    res.json({
      success: true,
      data: {
        totalBalance: balance,
        totalIncome: income,
        totalExpenses: expenses,
        transactionCount: transactions.length,
        categoryBreakdown: categoryMap,
        monthlyTrend: months,
        highestSpendingCategory: highestCategory ? { name: highestCategory[0], amount: highestCategory[1] } : null,
        savingsRate: income > 0 ? ((income - expenses) / income * 100).toFixed(1) : 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
