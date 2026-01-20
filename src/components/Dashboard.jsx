import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { fetchTransactions, upsertTransaction, deleteTransaction, getTotalBudget, saveTotalBudget, calculateBudgetMetrics, getTransactionsByCategory, getMonthlySummary } from '../utils/storage';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import { THEME } from '../constants/theme';
import CountdownTimer from './CountdownTimer';
import BudgetCard from './BudgetCard';
import CategoryChart from './CategoryChart';
import MonthlyChart from './MonthlyChart';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [metrics, setMetrics] = useState({
    totalBudget: 0,
    income: 0,
    expenses: 0,
    remaining: 0,
    savingsPercentage: 0,
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({
    description: '',
    amount: '',
    type: 'expense',
    category: 'Other'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const txs = await fetchTransactions();
    const budget = await getTotalBudget();
    setTransactions(txs || []);
    setTotalBudget(budget || 0);
    setMetrics(calculateBudgetMetrics(txs || [], budget || 0));
  };

  const handleBudgetUpdate = async (newBudget) => {
    await saveTotalBudget(newBudget);
    setTotalBudget(newBudget);
    setMetrics(calculateBudgetMetrics(transactions, newBudget));
  };

  const handleAddEntry = async () => {
    if (!newEntry.description || !newEntry.amount) return;
    const tx = {
      type: newEntry.type,
      amount: Number(newEntry.amount),
      category: newEntry.category,
      date: new Date().toISOString().slice(0, 10),
      notes: newEntry.description
    };
    await upsertTransaction(tx);
    await loadData();
    setNewEntry({ description: '', amount: '', type: 'expense', category: 'Other' });
    setShowAddForm(false);
  };

  const handleEdit = async (tx) => {
    setNewEntry({
      description: tx.notes || '',
      amount: tx.amount.toString(),
      type: tx.type,
      category: tx.category
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this transaction?')) {
      await deleteTransaction(id);
      await loadData();
    }
  };

  const categoryData = getTransactionsByCategory(transactions);
  const monthlyData = getMonthlySummary(transactions);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Wedding Budget Dashboard</h1>
        <CountdownTimer weddingDate={THEME.weddingDate} />
      </div>

      <div className="summary-cards">
        <BudgetCard
          title="Total Budget"
          value={metrics.totalBudget}
          icon=""
          color="#4CAF50"
          isEditable
          onUpdate={handleBudgetUpdate}
        />
        <BudgetCard
          title="Total Income"
          value={metrics.income}
          icon=""
          color="#4CAF50"
        />
        <BudgetCard
          title="Total Expenses"
          value={metrics.expenses}
          icon=""
          color="#FF5722"
        />
        <BudgetCard
          title="Remaining Balance"
          value={metrics.remaining}
          icon=""
          color={metrics.remaining >= 0 ? '#4CAF50' : '#FF5722'}
        />
        <BudgetCard
          title="Savings %"
          value={metrics.savingsPercentage}
          icon=""
          color="#2196F3"
          isPercentage
        />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h2>Add a New Transaction</h2>
          <div className="add-form">
            <input
              type="text"
              placeholder="Description"
              value={newEntry.description}
              onChange={(e) => setNewEntry({...newEntry, description: e.target.value})}
            />
            <input
              type="number"
              placeholder="Amount"
              value={newEntry.amount}
              onChange={(e) => setNewEntry({...newEntry, amount: e.target.value})}
            />
            <select
              value={newEntry.type}
              onChange={(e) => setNewEntry({...newEntry, type: e.target.value})}
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              value={newEntry.category}
              onChange={(e) => setNewEntry({...newEntry, category: e.target.value})}
            >
              <option value="Other">Other</option>
              {(newEntry.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <div className="form-actions">
              <button onClick={handleAddEntry} className="save-btn">Save</button>
              <button onClick={() => setShowAddForm(false)} className="cancel-btn">Cancel</button>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <h2>Monthly Overview</h2>
          <div className="monthly-summary">
            <div className="progress-circle">
              <div className="progress-value">{metrics.savingsPercentage.toFixed(0)}%</div>
              <div className="progress-label">Savings</div>
            </div>
            <div className="chart-container">
              <BarChart width={300} height={200} data={Object.entries(categoryData).map(([name, value]) => ({ name, value }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                <Bar dataKey="value" fill="#FF5722" />
              </BarChart>
            </div>
          </div>
        </div>
      </div>

      <div id="transactions-section" className="dashboard-card transactions-section">
        <h2>Recent Transactions</h2>
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <tr key={tx.id}>
                <td>{tx.notes || 'N/A'}</td>
                <td>{tx.category}</td>
                <td style={{ color: tx.type === 'income' ? '#4CAF50' : '#FF5722' }}>
                  ${tx.amount.toFixed(2)}
                </td>
                <td>
                  <button onClick={() => handleEdit(tx)} className="edit-btn">Edit</button>
                  <button onClick={() => handleDelete(tx.id)} className="delete-btn">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button className="fab" onClick={() => setShowAddForm(true)}>
        +
      </button>
    </div>
  );
};

export default Dashboard;
