import React from 'react';
import { Users, UserCheck, GraduationCap, Award } from 'lucide-react';

export default function StatsCards({ stats, loading }) {
  const items = [
    {
      label: 'Total Students',
      value: stats?.total_students ?? 0,
      icon: Users,
      tone: 'indigo',
    },
    {
      label: 'Active Enrolled',
      value: stats?.active_students ?? 0,
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      label: 'Graduated',
      value: stats?.graduated_students ?? 0,
      icon: GraduationCap,
      tone: 'sky',
    },
    {
      label: 'Average GPA',
      value:
        stats?.avg_gpa !== null && stats?.avg_gpa !== undefined
          ? Number(stats.avg_gpa).toFixed(2)
          : '—',
      icon: Award,
      tone: 'amber',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Student summary statistics">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className="stat-card">
          <div className="stat-card__meta">
            <span className="stat-card__label">{label}</span>
            <strong className="stat-card__value">{loading ? '…' : value}</strong>
          </div>
          <div className={`stat-card__icon stat-card__icon--${tone}`} aria-hidden="true">
            <Icon size={20} />
          </div>
        </div>
      ))}
    </section>
  );
}
