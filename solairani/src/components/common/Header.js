import React, { useState, useEffect } from 'react';
import { Bell, UserCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentTime.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const formattedTime = currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="header">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h2 style={{ margin: 0, color: '#ffffff', fontSize: '1.25rem' }}>Overview</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 500 }}>
          <Clock size={14} /> {formattedDate} | {formattedTime}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <Bell size={20} color="#f8fafc" style={{ cursor: 'pointer' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <UserCircle size={28} color="#3b82f6" />
          <span style={{ fontWeight: 500, color: '#f8fafc', textTransform: 'capitalize' }}>
            {user?.name || 'Admin'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Header;
