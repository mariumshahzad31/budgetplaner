import React from 'react';

const TransactionTable = ({ transactions, onEdit, onDelete }) => {
  return (
    <div className="transaction-table">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Category</th>
            <th>Notes</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '1rem' }}>No transactions</td>
            </tr>
          )}
          {transactions.map(tx => (
            <tr key={tx.id}>
              <td>{new Date(tx.date).toLocaleDateString()}</td>
              <td>{tx.type}</td>
              <td>{tx.category}</td>
              <td>{tx.notes}</td>
              <td style={{ textAlign: 'right' }}>${Number(tx.amount || 0).toFixed(2)}</td>
              <td>
                <button onClick={() => onEdit(tx)}>Edit</button>
                <button onClick={() => onDelete(tx.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
