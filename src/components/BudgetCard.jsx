import React, { useState } from 'react';
import { saveTotalBudget } from '../utils/storage';
import '../styles/BudgetCard.css';

const BudgetCard = ({ title, value, icon, color, isPercentage, isEditable, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value.toString());

  const handleSave = () => {
    (async () => {
      const numValue = parseFloat(editValue) || 0;
      if (isEditable && onUpdate) {
        await saveTotalBudget(numValue);
        onUpdate(numValue);
      }
      setIsEditing(false);
    })();
  };

  const handleCancel = () => {
    setEditValue(value.toString());
    setIsEditing(false);
  };

  const formatValue = (val) => {
    if (isPercentage) {
      return `${val.toFixed(1)}%`;
    }
    return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="budget-card" style={{ borderTopColor: color }}>
      <div className="budget-card-header">
        <span className="budget-icon">{icon}</span>
        <h3 className="budget-title">{title}</h3>
        {isEditable && !isEditing && (
          <button
            className="edit-button"
            onClick={() => setIsEditing(true)}
            aria-label="Edit budget"
          >
            Edit
          </button>
        )}
      </div>
      {isEditing ? (
        <div className="budget-edit">
          <input
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="budget-input"
            autoFocus
            onKeyPress={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') handleCancel();
            }}
          />
          <div className="budget-edit-actions">
            <button onClick={handleSave} className="save-button">Save</button>
            <button onClick={handleCancel} className="cancel-button">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="budget-value" style={{ color }}>
          {formatValue(value)}
        </div>
      )}
    </div>
  );
};

export default BudgetCard;
