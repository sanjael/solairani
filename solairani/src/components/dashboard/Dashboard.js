import React from 'react';
import { Store, MapPin, Phone, ArrowRight, Users, Truck, DollarSign, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="card" style={{ maxWidth: '900px', width: '100%', textAlign: 'center', padding: '60px 40px', borderRadius: '24px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', border: '1px solid #bfdbfe', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '200px', height: '200px', borderRadius: '50%', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)', overflow: 'hidden', border: '5px solid #fff', backgroundColor: '#fff' }}>
            <img src="/logo.png" alt="Solairani Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
        </div>
        
        <h2 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#3b82f6', margin: '0 0 32px 0' }}>
          Old Iron Scrap Shop
        </h2>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '32px', marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#0f172a', fontSize: '1.15rem', fontWeight: 600 }}>
            <MapPin size={28} color="#f59e0b" />
            <span>Pattukottai Road</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#0f172a', fontSize: '1.25rem', fontWeight: 700 }}>
            <Phone size={28} color="#10b981" />
            <span style={{ fontWeight: 800 }}>9976090376</span>
          </div>
        </div>

        {/* Quick Navigation Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginTop: '32px' }}>
          <Link to="/attendance" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s ease', cursor: 'pointer', height: '100%' }} className="hover-lift">
              <Users size={32} color="#8b5cf6" />
              <span style={{ fontWeight: 600, color: '#334155', fontSize: '1.1rem' }}>Attendance</span>
            </div>
          </Link>
          <Link to="/finance" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s ease', cursor: 'pointer', height: '100%' }} className="hover-lift">
              <DollarSign size={32} color="#10b981" />
              <span style={{ fontWeight: 600, color: '#334155', fontSize: '1.1rem' }}>Finance</span>
            </div>
          </Link>
          <Link to="/loads" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s ease', cursor: 'pointer', height: '100%' }} className="hover-lift">
              <Truck size={32} color="#f59e0b" />
              <span style={{ fontWeight: 600, color: '#334155', fontSize: '1.1rem' }}>Loads</span>
            </div>
          </Link>
          <Link to="/reports" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s ease', cursor: 'pointer', height: '100%' }} className="hover-lift">
              <FileText size={32} color="#3b82f6" />
              <span style={{ fontWeight: 600, color: '#334155', fontSize: '1.1rem' }}>Reports</span>
            </div>
          </Link>
        </div>
        
      </div>

      <style>{`
        .hover-lift {
          position: relative;
          overflow: hidden;
        }
        .hover-lift:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border-color: #cbd5e1 !important;
        }
        .hover-lift::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 0%;
          height: 3px;
          background-color: #3b82f6;
          transition: width 0.3s ease;
        }
        .hover-lift:hover::after {
          width: 100%;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
