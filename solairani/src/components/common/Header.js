import React from 'react';
import { Bell, UserCircle } from 'lucide-react';

const Header = () => {
  return (
    <div className="header">
      <div>
        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem' }}>Overview</h2>
      </div>
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <Bell size={20} color="#64748b" style={{ cursor: 'pointer' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <UserCircle size={28} color="#3b82f6" />
          <span style={{ fontWeight: 500, color: '#334155' }}>Admin</span>
        </div>
      </div>
    </div>
  );
};

export default Header;
