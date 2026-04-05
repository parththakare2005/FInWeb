# 💰 Fintrack — MERN Finance Dashboard

A clean, interactive personal finance dashboard built with the MERN stack. Track income and expenses, visualize spending patterns, manage transactions, and gain financial insights — all in a polished dark/light UI.

---

## 🚀 Quick Start

### Frontend Only (No MongoDB Required)
The app ships with rich mock data and works fully without a database.

```bash
cd client
npm install
npm start
# → http://localhost:3000
```

### Full MERN Stack

**Prerequisites:** Node.js 16+, MongoDB (local or Atlas)

```bash
# 1. Clone & enter project
git clone <repo-url>
cd finance-dashboard

# 2. Install all dependencies
npm run install-all

# 3. Set up environment
cp .env.example .env
# Edit .env:
#   MONGO_URI=mongodb://localhost:27017/finance_dashboard
#   PORT=5000

# 4. Seed the database
npm run seed

# 5. Start both server + client (concurrently)
npm run dev
# → Frontend: http://localhost:3000
# → Backend:  http://localhost:5000
```

---

## 📁 Project Structure

```
finance-dashboard/
├── server/
│   ├── index.js                  # Express app entry point
│   ├── models/
│   │   └── Transaction.js        # Mongoose schema & model
│   ├── routes/
│   │   ├── transactions.js       # CRUD REST endpoints
│   │   └── insights.js           # Aggregated analytics endpoint
│   └── seed/
│       └── index.js              # Database seed script (6 months data)
│
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js                # Root component + routing
│       ├── index.js              # React DOM entry
│       ├── index.css             # Full design system (CSS variables, components)
│       ├── context/
│       │   └── FinanceContext.js # Global state — useReducer + localStorage
│       ├── utils/
│       │   └── mockData.js       # Static demo data, categories, colors
│       ├── components/
│       │   ├── Sidebar.js        # Navigation sidebar
│       │   ├── Topbar.js         # Header with role switcher + theme toggle
│       │   ├── TransactionModal.js # Add/Edit transaction form (Admin only)
│       │   └── Toast.js          # Global notification system
│       └── pages/
│           ├── Dashboard.js      # Overview, summary cards, charts
│           ├── Transactions.js   # Table, filters, CRUD
│           └── Insights.js       # Deep analytics, smart observations
│
├── package.json                  # Root scripts (concurrently)
└── .env.example
```

---

## ✅ Features

### Dashboard Overview
- **4 summary cards**: Total Balance, Income, Expenses, Net Savings
- **Area chart**: 6-month income vs expense cash flow trend
- **Pie chart**: Spending breakdown by category with color codes
- **Bar chart**: Monthly net balance (green/red based on profit/loss)
- Recent transactions preview table

### Transactions Page
- Full sortable, filterable transaction table
- **Search** by title or category (live)
- **Filter** by type (income/expense) and category
- **Sort** by date, amount, or title (ascending/descending)
- **Pagination** (12 per page)
- **CSV export** of current filtered view
- Admin-only: Add, Edit, Delete with confirmation dialogs

### Insights Page
- 6 KPI cards: avg income, avg expenses, top category, savings rate, MoM changes
- **Smart observations**: auto-generated financial advice based on data
- Horizontal bar chart of spending by category
- Radar/spider chart of spending profile (top 6 categories)
- Day-of-week spending pattern
- Cumulative running balance line chart
- Full monthly income vs expense comparison with progress bars

### Role-Based UI
| Feature | Viewer | Admin |
|---|---|---|
| View dashboard & charts | ✅ | ✅ |
| Browse transactions | ✅ | ✅ |
| Export CSV | ✅ | ✅ |
| Add transaction | ❌ | ✅ |
| Edit transaction | ❌ | ✅ |
| Delete transaction | ❌ | ✅ |

Switch roles via the **Viewer / Admin toggle** in the top bar.

### State Management
- Built with React `useReducer` + `Context API` (no extra libraries)
- **localStorage persistence** — data survives page refreshes
- Filters, role, and theme are all persisted

### UI/UX
- **Dark / Light theme** toggle (persisted)
- Fully responsive (mobile, tablet, desktop)
- Graceful empty states with actionable prompts
- Toast notifications for all CRUD actions
- Smooth CSS animations with staggered reveals
- Custom scrollbars and micro-interactions

---

## 🔌 API Endpoints (Backend)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | List transactions (supports `?type`, `?category`, `?search`, `?sortBy`, `?order`) |
| POST | `/api/transactions` | Create a new transaction |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |
| GET | `/api/insights/summary` | Get aggregated financial summary |
| GET | `/api/health` | Server health check |

---

## 🎨 Design System

- **Fonts**: Syne (display/headings) + DM Sans (body)
- **Theme**: Deep navy dark mode (`#0a0d12` base) / soft light mode
- **Accent**: `#63b3ed` (blue), with green/red for income/expense
- **CSS variables** for all colors, spacing, and effects
- Category colors are consistent across all charts and badges

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Recharts, Lucide React |
| State | Context API + useReducer |
| Styling | Custom CSS with design tokens |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Dev Tools | Concurrently, Nodemon |

---

## 📝 Notes

- The app works **fully offline** with built-in mock data — no MongoDB required for demo purposes
- Switching to backend: set `apiMode: true` in `FinanceContext.js` and start the server
- All data is persisted in `localStorage` automatically
