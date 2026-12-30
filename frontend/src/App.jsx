import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { api } from './api.js';
import { DEPARTMENTS, STATUSES } from './constants.js';
import StatsCards from './components/StatsCards.jsx';
import StudentModal from './components/StudentModal.jsx';
import StudentDetailModal from './components/StudentDetailModal.jsx';
import ConfirmDeleteModal from './components/ConfirmDeleteModal.jsx';

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [connectionError, setConnectionError] = useState('');

  // Filters & sorting
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [sort, setSort] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await api.getStats();
      setStats(data);
    } catch {
      // Handled by main fetch banner
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listStudents({
        q: query,
        department,
        status,
        year_level: yearLevel,
        sort,
        order,
        page,
        limit: 10,
      });
      setStudents(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, total_pages: 1 });
      setConnectionError('');
    } catch (err) {
      setConnectionError(
        err.message ||
          'Unable to reach the Flask API or MySQL database. Make sure both services are running.'
      );
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [query, department, status, yearLevel, sort, order, page]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleRefresh = () => {
    fetchStudents();
    fetchStats();
  };

  const handleSort = (column) => {
    if (sort === column) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSort(column);
      setOrder('asc');
    }
    setPage(1);
  };

  const renderSortIcon = (column) => {
    if (sort !== column) return <ArrowUpDown size={13} className="sort-icon sort-icon--idle" />;
    return order === 'asc' ? (
      <ArrowUp size={13} className="sort-icon sort-icon--active" />
    ) : (
      <ArrowDown size={13} className="sort-icon sort-icon--active" />
    );
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setModalMode('edit');
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    if (modalMode === 'edit' && editingStudent) {
      await api.updateStudent(editingStudent.id, payload);
      showToast(`Updated ${payload.first_name} ${payload.last_name}.`);
    } else {
      await api.createStudent(payload);
      showToast(`Added ${payload.first_name} ${payload.last_name}.`);
    }
    setModalOpen(false);
    setEditingStudent(null);
    await Promise.all([fetchStudents(), fetchStats()]);
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);
    try {
      await api.deleteStudent(deletingStudent.id);
      showToast(`Deleted ${deletingStudent.first_name} ${deletingStudent.last_name}.`);
      setDeletingStudent(null);
      await Promise.all([fetchStudents(), fetchStats()]);
    } catch (err) {
      showToast(err.message || 'Failed to delete student.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setQuery('');
    setDepartment('');
    setStatus('');
    setYearLevel('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(query || department || status || yearLevel);
  const departmentOptions = Array.from(
    new Set([...DEPARTMENTS, ...(stats?.departments?.map((d) => d.department) || [])])
  ).sort();

  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar__inner">
          <div className="brand">
            <div className="brand__mark" aria-hidden="true">
              <GraduationCap size={22} />
            </div>
            <div>
              <h1 className="brand__title">StudentDB</h1>
              <p className="brand__subtitle">React · Flask · MySQL Student Management</p>
            </div>
          </div>

          <div className="topbar__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleRefresh}
              aria-label="Refresh student list"
            >
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
              <span className="hide-sm">Refresh</span>
            </button>
            <button type="button" className="btn btn--primary" onClick={openCreateModal}>
              <Plus size={16} />
              Add Student
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        {connectionError && (
          <div className="alert alert--warning connection-banner" role="alert">
            <Database size={18} className="connection-banner__icon" aria-hidden="true" />
            <div>
              <strong>Backend / Database not connected.</strong> {connectionError} Check{' '}
              <code>backend/.env</code>, run <code>backend/init_db.py</code>, and start the Flask
              server on port 5000.
            </div>
          </div>
        )}

        <StatsCards stats={stats} loading={statsLoading} />

        <section className="panel" aria-label="Student directory">
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} className="search-box__icon" aria-hidden="true" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, ID, email, or department…"
                aria-label="Search students"
              />
            </div>

            <div className="filters">
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by department"
              >
                <option value="">All Departments</option>
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={yearLevel}
                onChange={(e) => {
                  setYearLevel(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by year level"
              >
                <option value="">All Years</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>

              {hasActiveFilters && (
                <button type="button" className="btn btn--ghost" onClick={clearFilters}>
                  <X size={14} />
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="th-btn" onClick={() => handleSort('student_code')}>
                      ID {renderSortIcon('student_code')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="th-btn" onClick={() => handleSort('first_name')}>
                      Student {renderSortIcon('first_name')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="th-btn" onClick={() => handleSort('department')}>
                      Department {renderSortIcon('department')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="th-btn" onClick={() => handleSort('year_level')}>
                      Year {renderSortIcon('year_level')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="th-btn" onClick={() => handleSort('gpa')}>
                      GPA {renderSortIcon('gpa')}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="th-btn" onClick={() => handleSort('status')}>
                      Status {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="table-state">
                      Loading student records…
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-state">
                      {connectionError
                        ? 'No records available while disconnected.'
                        : hasActiveFilters
                          ? 'No students match your current search or filters.'
                          : 'No students found. Click "Add Student" to create the first record.'}
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id}>
                      <td className="mono cell-id">{student.student_code}</td>
                      <td>
                        <div className="student-cell">
                          <div className="avatar" aria-hidden="true">
                            {`${student.first_name?.[0] || ''}${student.last_name?.[0] || ''}`.toUpperCase()}
                          </div>
                          <div>
                            <div className="student-cell__name">
                              {student.first_name} {student.last_name}
                            </div>
                            <div className="student-cell__email">{student.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{student.department}</td>
                      <td>Year {student.year_level}</td>
                      <td className="mono">
                        {student.gpa !== null && student.gpa !== undefined
                          ? Number(student.gpa).toFixed(2)
                          : '—'}
                      </td>
                      <td>
                        <span className={`badge badge--${student.status?.toLowerCase()}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="col-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setViewingStudent(student)}
                            aria-label={`View ${student.first_name} ${student.last_name}`}
                            title="View details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => openEditModal(student)}
                            aria-label={`Edit ${student.first_name} ${student.last_name}`}
                            title="Edit student"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            onClick={() => setDeletingStudent(student)}
                            aria-label={`Delete ${student.first_name} ${student.last_name}`}
                            title="Delete student"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span className="pagination__summary">
              {pagination.total === 0
                ? '0 students'
                : `Showing ${startItem}–${endItem} of ${pagination.total} students`}
            </span>
            <div className="pagination__controls">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1 || loading}
              >
                <ChevronLeft size={15} />
                Prev
              </button>
              <span className="pagination__page">
                Page {pagination.page} of {pagination.total_pages}
              </span>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                disabled={pagination.page >= pagination.total_pages || loading}
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <StudentModal
        open={modalOpen}
        mode={modalMode}
        student={editingStudent}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveStudent}
      />

      <StudentDetailModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={openEditModal}
      />

      <ConfirmDeleteModal
        student={deletingStudent}
        deleting={isDeleting}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && (
        <div
          className={`toast toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast__close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
