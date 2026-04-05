// Mock transaction data for demo without backend
export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Housing', 'Salary', 'Freelance', 'Investment', 'Other'];
export const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Housing', 'Other'];
export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment'];

export const CATEGORY_COLORS = {
  Food: '#f97316',
  Transport: '#3b82f6',
  Shopping: '#a855f7',
  Health: '#22c55e',
  Entertainment: '#ec4899',
  Housing: '#f59e0b',
  Salary: '#10b981',
  Freelance: '#06b6d4',
  Investment: '#8b5cf6',
  Other: '#6b7280',
};

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function dateInMonth(monthsBack, day) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsBack);
  d.setDate(day);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

let id = 1;
function mkTx(title, amount, type, category, monthsBack, day, note = '') {
  return { _id: String(id++), title, amount, type, category, date: dateInMonth(monthsBack, day), note };
}

export const INITIAL_TRANSACTIONS = [
  // Month 0 (current)
  mkTx('Monthly Salary', 4200, 'income', 'Salary', 0, 1),
  mkTx('Freelance Project', 850, 'income', 'Freelance', 0, 8),
  mkTx('Rent Payment', 1100, 'expense', 'Housing', 0, 2),
  mkTx('Grocery Store', 145, 'expense', 'Food', 0, 5),
  mkTx('Restaurant Dinner', 62, 'expense', 'Food', 0, 7),
  mkTx('Uber Ride', 23, 'expense', 'Transport', 0, 9),
  mkTx('Amazon Shopping', 178, 'expense', 'Shopping', 0, 11),
  mkTx('Netflix', 17, 'expense', 'Entertainment', 0, 12),
  mkTx('Gym Membership', 45, 'expense', 'Health', 0, 3),
  mkTx('Electricity Bill', 88, 'expense', 'Housing', 0, 15),
  mkTx('Coffee Shop', 28, 'expense', 'Food', 0, 14),
  mkTx('Fuel', 55, 'expense', 'Transport', 0, 16),
  mkTx('Doctor Visit', 90, 'expense', 'Health', 0, 20),

  // Month 1
  mkTx('Monthly Salary', 4200, 'income', 'Salary', 1, 1),
  mkTx('Investment Return', 320, 'income', 'Investment', 1, 10),
  mkTx('Rent Payment', 1100, 'expense', 'Housing', 1, 2),
  mkTx('Grocery Store', 132, 'expense', 'Food', 1, 6),
  mkTx('Restaurant Dinner', 78, 'expense', 'Food', 1, 13),
  mkTx('Cinema', 35, 'expense', 'Entertainment', 1, 18),
  mkTx('Fuel', 62, 'expense', 'Transport', 1, 7),
  mkTx('Amazon Shopping', 245, 'expense', 'Shopping', 1, 21),
  mkTx('Gym Membership', 45, 'expense', 'Health', 1, 3),
  mkTx('Netflix', 17, 'expense', 'Entertainment', 1, 12),
  mkTx('Electricity Bill', 92, 'expense', 'Housing', 1, 15),
  mkTx('Coffee Shop', 41, 'expense', 'Food', 1, 22),

  // Month 2
  mkTx('Monthly Salary', 4200, 'income', 'Salary', 2, 1),
  mkTx('Freelance Project', 1200, 'income', 'Freelance', 2, 15),
  mkTx('Rent Payment', 1100, 'expense', 'Housing', 2, 2),
  mkTx('Grocery Store', 167, 'expense', 'Food', 2, 4),
  mkTx('Uber Ride', 31, 'expense', 'Transport', 2, 8),
  mkTx('Shopping Mall', 310, 'expense', 'Shopping', 2, 17),
  mkTx('Health Check', 120, 'expense', 'Health', 2, 19),
  mkTx('Netflix', 17, 'expense', 'Entertainment', 2, 12),
  mkTx('Gym Membership', 45, 'expense', 'Health', 2, 3),
  mkTx('Restaurant Dinner', 54, 'expense', 'Food', 2, 24),
  mkTx('Electricity Bill', 79, 'expense', 'Housing', 2, 15),
  mkTx('Fuel', 70, 'expense', 'Transport', 2, 11),

  // Month 3
  mkTx('Monthly Salary', 3900, 'income', 'Salary', 3, 1),
  mkTx('Rent Payment', 1100, 'expense', 'Housing', 3, 2),
  mkTx('Grocery Store', 119, 'expense', 'Food', 3, 5),
  mkTx('Cinema', 42, 'expense', 'Entertainment', 3, 9),
  mkTx('Fuel', 48, 'expense', 'Transport', 3, 13),
  mkTx('Amazon Shopping', 89, 'expense', 'Shopping', 3, 16),
  mkTx('Netflix', 17, 'expense', 'Entertainment', 3, 12),
  mkTx('Gym Membership', 45, 'expense', 'Health', 3, 3),
  mkTx('Restaurant Dinner', 93, 'expense', 'Food', 3, 20),
  mkTx('Electricity Bill', 101, 'expense', 'Housing', 3, 15),
  mkTx('Coffee Shop', 19, 'expense', 'Food', 3, 25),

  // Month 4
  mkTx('Monthly Salary', 4200, 'income', 'Salary', 4, 1),
  mkTx('Freelance Project', 650, 'income', 'Freelance', 4, 12),
  mkTx('Rent Payment', 1100, 'expense', 'Housing', 4, 2),
  mkTx('Grocery Store', 155, 'expense', 'Food', 4, 6),
  mkTx('Uber Ride', 19, 'expense', 'Transport', 4, 10),
  mkTx('Shopping Mall', 205, 'expense', 'Shopping', 4, 18),
  mkTx('Gym Membership', 45, 'expense', 'Health', 4, 3),
  mkTx('Netflix', 17, 'expense', 'Entertainment', 4, 12),
  mkTx('Doctor Visit', 75, 'expense', 'Health', 4, 22),
  mkTx('Electricity Bill', 84, 'expense', 'Housing', 4, 15),
  mkTx('Restaurant Dinner', 67, 'expense', 'Food', 4, 27),
  mkTx('Fuel', 58, 'expense', 'Transport', 4, 8),

  // Month 5
  mkTx('Monthly Salary', 4200, 'income', 'Salary', 5, 1),
  mkTx('Investment Return', 480, 'income', 'Investment', 5, 20),
  mkTx('Rent Payment', 1100, 'expense', 'Housing', 5, 2),
  mkTx('Grocery Store', 138, 'expense', 'Food', 5, 7),
  mkTx('Restaurant Dinner', 85, 'expense', 'Food', 5, 14),
  mkTx('Fuel', 66, 'expense', 'Transport', 5, 5),
  mkTx('Amazon Shopping', 312, 'expense', 'Shopping', 5, 19),
  mkTx('Netflix', 17, 'expense', 'Entertainment', 5, 12),
  mkTx('Gym Membership', 45, 'expense', 'Health', 5, 3),
  mkTx('Electricity Bill', 95, 'expense', 'Housing', 5, 15),
  mkTx('Cinema', 28, 'expense', 'Entertainment', 5, 23),
  mkTx('Coffee Shop', 33, 'expense', 'Food', 5, 26),
];
