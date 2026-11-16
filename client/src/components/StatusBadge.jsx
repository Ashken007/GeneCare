import React from 'react';

const StatusBadge = ({ status }) => {
  let badgeClass = 'badge-pending';
  const s = status ? status.toLowerCase() : '';

  if (s === 'confirmed' || s === 'reviewed') {
    badgeClass = 'badge-confirmed';
  } else if (s === 'completed') {
    badgeClass = 'badge-completed';
  } else if (s === 'cancelled' || s === 'rejected' || s === 'deactivated') {
    badgeClass = 'badge-cancelled';
  } else if (s === 'upcoming' || s === 'under review') {
    badgeClass = 'badge-upcoming';
  }

  return <span className={`badge ${badgeClass}`}>{status || 'Pending'}</span>;
};

export default StatusBadge;
