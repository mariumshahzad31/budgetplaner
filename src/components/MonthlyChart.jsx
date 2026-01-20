import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getMonthlySummary } from '../utils/storage';

const MonthlyChart = ({ transactions }) => {
  const monthlyData = getMonthlySummary(transactions);
  const data = Object.entries(monthlyData)
    .map(([month, values]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      income: parseFloat(values.income.toFixed(2)),
      expenses: parseFloat(values.expenses.toFixed(2)),
    }))
    .sort((a, b) => new Date(a.month) - new Date(b.month));

  if (data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#212121' }}>
        No transaction data available yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip formatter={(value) => `$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} />
        <Legend />
        <Bar dataKey="income" fill="#4CAF50" name="Income" />
        <Bar dataKey="expenses" fill="#FF5722" name="Expenses" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default MonthlyChart;
