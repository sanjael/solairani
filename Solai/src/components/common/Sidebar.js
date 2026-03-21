import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  Truck, 
  FileBox,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { path: '/', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/attendance', name: 'Attendance', icon: <Users size={20} /> },
    { path: '/finance', name: 'Finance', icon: <DollarSign size={20} /> },
    { path: '/loads', name: 'Loads', icon: <Truck size={20} /> },
    { path: '/reports', name: 'Reports', icon: <FileBox size={20} /> },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo" style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
        <img src="/logo.png" alt="Solairani Logo" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'contain', backgroundColor: '#fff', padding: '4px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
      </div>
      <div className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            to={item.path} 
            key={item.name}
            end={item.path === '/'}
            className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
        {/* Mobile-only logout button inside nav */}
        <button
          onClick={logout}
          className="nav-item"
          style={{ border: 'none', background: 'rgba(239,68,68,0.15)', color: '#fca5a5', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>

      {/* User info + logout at the bottom */}
      <div style={{
        marginTop: 'auto',
        padding: '16px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
      }}>
        {user && (
          <div style={{ marginBottom: '10px', color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem' }}>
            <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.name}
            </div>
            <div style={{ opacity: 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.email}
            </div>
          </div>
        )}
        <button
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            width: '100%', padding: '10px 14px', borderRadius: '10px',
            border: '1px solid rgba(239,68,68,0.3)',
            background: 'rgba(239,68,68,0.1)', color: '#fca5a5',
            cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
            fontFamily: 'inherit', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
