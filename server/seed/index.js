require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/finance_dashboard';

const categories = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Housing', 'Other'];
const incomeCategories = ['Salary', 'Freelance', 'Investment'];

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(monthsBack) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsBack);
  d.setDate(Math.floor(Math.random() * 28) + 1);
  return d;
}

const seedData = [];

// Generate 6 months of data
for (let month = 0; month < 6; month++) {
  // 2 income entries per month
  seedData.push({ title: 'Monthly Salary', amount: randomBetween(3500, 4500), type: 'income', category: 'Salary', date: randomDate(month), note: 'Regular salary' });
  if (Math.random() > 0.5) {
    seedData.push({ title: 'Freelance Project', amount: randomBetween(300, 1200), type: 'income', category: 'Freelance', date: randomDate(month), note: '' });
  }

  // Multiple expense entries
  const expenseTemplates = [
    { title: 'Grocery Store', category: 'Food', min: 50, max: 200 },
    { title: 'Restaurant Dinner', category: 'Food', min: 20, max: 80 },
    { title: 'Uber Ride', category: 'Transport', min: 10, max: 40 },
    { title: 'Fuel', category: 'Transport', min: 40, max: 90 },
    { title: 'Amazon Shopping', category: 'Shopping', min: 30, max: 300 },
    { title: 'Rent Payment', category: 'Housing', min: 900, max: 1200 },
    { title: 'Netflix', category: 'Entertainment', min: 15, max: 20 },
    { title: 'Gym Membership', category: 'Health', min: 30, max: 60 },
    { title: 'Doctor Visit', category: 'Health', min: 50, max: 150 },
    { title: 'Cinema', category: 'Entertainment', min: 15, max: 40 },
    { title: 'Electricity Bill', category: 'Housing', min: 60, max: 120 },
    { title: 'Coffee Shop', category: 'Food', min: 5, max: 30 },
  ];

  expenseTemplates.forEach(t => {
    if (Math.random() > 0.3) {
      seedData.push({
        title: t.title,
        amount: randomBetween(t.min, t.max),
        type: 'expense',
        category: t.category,
        date: randomDate(month),
        note: ''
      });
    }
  });
}

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    await Transaction.deleteMany({});
    console.log('Cleared existing data');
    await Transaction.insertMany(seedData);
    console.log(`✅ Seeded ${seedData.length} transactions`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
