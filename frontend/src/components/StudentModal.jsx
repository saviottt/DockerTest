import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENTS, EMPTY_STUDENT, GENDERS, STATUSES, YEAR_LEVELS } from '../constants.js';

export default function StudentModal({ open, mode, student, onClose, onSave }) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(EMPTY_STUDENT);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      setErrors({});
      setServerError('');
      if (mode === 'edit' && student) {
        setForm({
          student_code: student.student_code || '',
          first_name: student.first_name || '',
          last_name: student.last_name || '',
          email: student.email || '',
          phone: student.phone || '',
          date_of_birth: student.date_of_birth || '',
          gender: student.gender || 'Prefer not to say',
          department: student.department || 'Computer Science',
          year_level: student.year_level ?? 1,
          gpa: student.gpa !== null && student.gpa !== undefined ? String(student.gpa) : '',
          status: student.status || 'Active',
          enrollment_date: student.enrollment_date || new Date().toISOString().slice(0, 10),
          address: student.address || '',
        });
      } else {
        setForm({
          ...EMPTY_STUDENT,
          enrollment_date: new Date().toISOString().slice(0, 10),
        });
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, mode, student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'year_level' ? Number(value) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.student_code.trim()) next.student_code = 'Student ID is required.';
    if (!form.first_name.trim()) next.first_name = 'First name is required.';
    if (!form.last_name.trim()) next.last_name = 'Last name is required.';
    if (!form.email.trim()) {
      next.email = 'Email is required.';
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.department.trim()) next.department = 'Department is required.';
    if (!form.enrollment_date) next.enrollment_date = 'Enrollment date is required.';
    if (form.gpa !== '') {
      const g = Number(form.gpa);
      if (Number.isNaN(g) || g < 0 || g > 4) {
        next.gpa = 'GPA must be between 0.00 and 4.00.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      const payload = {
        ...form,
        student_code: form.student_code.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        date_of_birth: form.date_of_birth || null,
        gpa: form.gpa === '' ? null : Number(form.gpa),
        address: form.address.trim() || null,
      };
      await onSave(payload);
    } catch (err) {
      if (err.fields) {
        setErrors(err.fields);
      }
      setServerError(err.message || 'Could not save student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--lg"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="student-modal-title"
    >
      <div className="modal__surface">
        <div className="modal__header">
          <div>
            <h2 id="student-modal-title" className="modal__title">
              {mode === 'edit' ? 'Edit Student Record' : 'Add New Student'}
            </h2>
            <p className="modal__subtitle">
              {mode === 'edit'
                ? 'Update student details stored in MySQL.'
                : 'Enter student information to enroll them in the database.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal__body">
            {serverError && (
              <div className="alert alert--danger" role="alert">
                {serverError}
              </div>
            )}

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="student_code">
                  Student ID <span className="req">*</span>
                </label>
                <input
                  id="student_code"
                  name="student_code"
                  type="text"
                  placeholder="STU-2026-011"
                  value={form.student_code}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.student_code)}
                />
                {errors.student_code && <span className="field-error">{errors.student_code}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="first_name">
                  First Name <span className="req">*</span>
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  placeholder="e.g. Aarav"
                  value={form.first_name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.first_name)}
                />
                {errors.first_name && <span className="field-error">{errors.first_name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="last_name">
                  Last Name <span className="req">*</span>
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  placeholder="e.g. Sharma"
                  value={form.last_name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.last_name)}
                />
                {errors.last_name && <span className="field-error">{errors.last_name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="email">
                  Email <span className="req">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="student@university.edu"
                  value={form.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+91-9876543210"
                  value={form.phone}
                  onChange={handleChange}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="department">
                  Department <span className="req">*</span>
                </label>
                <select
                  id="department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                  {!DEPARTMENTS.includes(form.department) && form.department && (
                    <option value={form.department}>{form.department}</option>
                  )}
                </select>
                {errors.department && <span className="field-error">{errors.department}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="year_level">Year Level</label>
                <select
                  id="year_level"
                  name="year_level"
                  value={form.year_level}
                  onChange={handleChange}
                >
                  {YEAR_LEVELS.map((y) => (
                    <option key={y.value} value={y.value}>
                      {y.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="gpa">GPA (0.00 – 4.00)</label>
                <input
                  id="gpa"
                  name="gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  placeholder="3.75"
                  value={form.gpa}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.gpa)}
                />
                {errors.gpa && <span className="field-error">{errors.gpa}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="enrollment_date">
                  Enrollment Date <span className="req">*</span>
                </label>
                <input
                  id="enrollment_date"
                  name="enrollment_date"
                  type="date"
                  value={form.enrollment_date}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.enrollment_date)}
                />
                {errors.enrollment_date && (
                  <span className="field-error">{errors.enrollment_date}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="date_of_birth">Date of Birth</label>
                <input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  value={form.date_of_birth}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="gender">Gender</label>
                <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  rows="2"
                  placeholder="Street address, city, state"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting
                ? 'Saving…'
                : mode === 'edit'
                  ? 'Save Changes'
                  : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
