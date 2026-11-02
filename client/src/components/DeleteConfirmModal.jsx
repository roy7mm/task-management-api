import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, taskTitle, isDeleting = false }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-confirm-card" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-icon-box">
          <AlertTriangle size={32} className="confirm-icon" />
        </div>

        <h3 className="confirm-title">Delete Task?</h3>
        <p className="confirm-desc">
          Are you sure you want to permanently delete{' '}
          <strong className="confirm-task-name">"{taskTitle}"</strong>? This action cannot be undone.
        </p>

        <div className="modal-actions confirm-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
