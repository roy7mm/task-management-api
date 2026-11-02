import React from 'react';
import { Check, Edit2, Trash2, Calendar } from 'lucide-react';

export default function TaskCard({ task, onToggleStatus, onEdit, onDelete }) {
  const isCompleted = Boolean(task.completed);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className={`task-card ${isCompleted ? 'task-card-completed' : ''}`}>
      <div className="task-card-main">
        <button
          type="button"
          onClick={() => onToggleStatus(task)}
          className={`task-toggle-btn ${isCompleted ? 'toggle-completed' : ''}`}
          aria-label={isCompleted ? 'Mark task pending' : 'Mark task completed'}
        >
          {isCompleted && <Check size={14} className="toggle-check-icon" />}
        </button>

        <div className="task-content">
          <div className="task-header-row">
            <h3 className={`task-title ${isCompleted ? 'title-completed' : ''}`}>
              {task.title}
            </h3>
            <span className={`status-badge ${isCompleted ? 'badge-completed' : 'badge-pending'}`}>
              {isCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>

          {task.description && (
            <p className={`task-description ${isCompleted ? 'desc-completed' : ''}`}>
              {task.description}
            </p>
          )}

          <div className="task-footer">
            <span className="task-date">
              <Calendar size={13} className="task-date-icon" />
              {formatDate(task.created_at)}
            </span>
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn-icon-action btn-edit"
          onClick={() => onEdit(task)}
          title="Edit task"
          aria-label="Edit task"
        >
          <Edit2 size={16} />
        </button>
        <button
          type="button"
          className="btn-icon-action btn-delete"
          onClick={() => onDelete(task)}
          title="Delete task"
          aria-label="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
