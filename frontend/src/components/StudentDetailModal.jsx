import React, { useEffect, useRef } from 'react';
import { Calendar, Mail, MapPin, Pencil, Phone, X } from 'lucide-react';

export default function StudentDetailModal({ student, onClose, onEdit }) {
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
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--md"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="detail-modal-title"
    >
      {student && (
        <div className="modal__surface">
          <div className="modal__header">
            <div className="detail-header">
              <div className="avatar avatar--lg" aria-hidden="true">
                {`${student.first_name?.[0] || ''}${student.last_name?.[0] || ''}`.toUpperCase()}
              </div>
              <div>
                <h2 id="detail-modal-title" className="modal__title">
                  {student.first_name} {student.last_name}
                </h2>
                <p className="modal__subtitle">
                  {student.student_code} · {student.department}
                </p>
              </div>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
              <X size={18} />
            </button>
          </div>

          <div className="modal__body">
            <div className="detail-badges">
              <span className={`badge badge--${student.status?.toLowerCase()}`}>
                {student.status}
              </span>
              <span className="badge badge--neutral">Year {student.year_level}</span>
              <span className="badge badge--neutral">
                GPA: {student.gpa !== null && student.gpa !== undefined ? Number(student.gpa).toFixed(2) : '—'}
              </span>
            </div>

            <dl className="detail-grid">
              <div className="detail-item">
                <dt>
                  <Mail size={14} /> Email
                </dt>
                <dd>{student.email}</dd>
              </div>
              <div className="detail-item">
                <dt>
                  <Phone size={14} /> Phone
                </dt>
                <dd>{student.phone || '—'}</dd>
              </div>
              <div className="detail-item">
                <dt>
                  <Calendar size={14} /> Enrollment Date
                </dt>
                <dd>{student.enrollment_date || '—'}</dd>
              </div>
              <div className="detail-item">
                <dt>
                  <Calendar size={14} /> Date of Birth
                </dt>
                <dd>{student.date_of_birth || '—'}</dd>
              </div>
              <div className="detail-item">
                <dt>Gender</dt>
                <dd>{student.gender || '—'}</dd>
              </div>
              <div className="detail-item">
                <dt>Department</dt>
                <dd>{student.department}</dd>
              </div>
              <div className="detail-item detail-item--full">
                <dt>
                  <MapPin size={14} /> Address
                </dt>
                <dd>{student.address || '—'}</dd>
              </div>
            </dl>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onClose();
                onEdit(student);
              }}
            >
              <Pencil size={15} />
              Edit Student
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
