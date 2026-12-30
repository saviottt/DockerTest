import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDeleteModal({ student, deleting, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (student && !dialog.open) {
      dialog.showModal();
    } else if (!student && dialog.open) {
      dialog.close();
    }
  }, [student]);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current && !deleting) onCancel();
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--sm"
      onCancel={(e) => {
        e.preventDefault();
        if (!deleting) onCancel();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="delete-modal-title"
    >
      {student && (
        <div className="modal__surface">
          <div className="modal__header">
            <div className="confirm-head">
              <div className="confirm-icon" aria-hidden="true">
                <AlertTriangle size={20} />
              </div>
              <h2 id="delete-modal-title" className="modal__title">
                Delete Student?
              </h2>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={onCancel}
              disabled={deleting}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal__body">
            <p className="confirm-copy">
              Are you sure you want to permanently delete{' '}
              <strong>
                {student.first_name} {student.last_name}
              </strong>{' '}
              (<span className="mono">{student.student_code}</span>)? This action cannot be
              undone.
            </p>
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onCancel}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete Student'}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
