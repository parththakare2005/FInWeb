const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: {
    type: String,
    enum: ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Housing', 'Salary', 'Freelance', 'Investment', 'Other'],
    required: true
  },
  date: { type: Date, default: Date.now },
  note: { type: String, default: '' },
  createdBy: { type: String, default: 'admin' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
