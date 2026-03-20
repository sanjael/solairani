import React, { useState } from 'react';
import { FileText, Download, User, Mail } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import API_BASE_URL from '../../utils/apiConfig';

const ReportsMain = () => {
  const { token } = useAuth();
  const [reportType, setReportType] = useState('Employee');
  const [personName, setPersonName] = useState('');
  const [emailing, setEmailing] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleGenerateIndividual = (e) => {
    e.preventDefault();
    const nameParam = personName.trim() ? encodeURIComponent(personName.trim()) : 'ALL';
    window.open(`${API_BASE_URL}/api/reports/individual?type=${reportType}&name=${nameParam}`, '_blank');
  };

  const handleEmailReport = async () => {
    setMsg({ type: '', text: '' });
    setEmailing(true);
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/reports/email`,
        { type: reportType, name: personName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg({ type: 'success', text: res.data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to send email.' });
    } finally {
      setEmailing(false);
      setTimeout(() => setMsg({ type: '', text: '' }), 6000);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Reports & Analytics</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        <div className="card" style={{ borderTop: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{ backgroundColor: '#eff6ff', padding: '12px', borderRadius: '12px', color: '#3b82f6' }}>
              <User size={24} />
            </div>
            <h3 style={{ margin: 0 }}>Category Report Generator</h3>
          </div>
          <p style={{ color: 'rgba(255, 255, 255, 0.7)', marginBottom: '16px', fontSize: '0.9rem' }}>Generate a detailed report for a specific person or vehicle. Leave the name field blank to generate the report for <b>everyone/everything</b> in that category.</p>
          
          <form onSubmit={handleGenerateIndividual} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '4px', display: 'block', fontWeight: 500 }}>Person Type</label>
              <select className="form-input" value={reportType} onChange={e => setReportType(e.target.value)}>
                <option value="Employee">Employee (Attendance)</option>
                <option value="Businessman">Businessman</option>
                <option value="Labour">Labour</option>
                <option value="Loads">Loads (by Vehicle No.)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '4px', display: 'block', fontWeight: 500 }}>
                {reportType === 'Loads' ? 'Vehicle Number (Leave blank for all)' : 'Person Name (Leave blank for all)'}
              </label>
              <input type="text" className="form-input" value={personName} onChange={e => setPersonName(e.target.value)} placeholder={reportType === 'Loads' ? "Enter vehicle number..." : "Type name exactly..."} />
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: '#3b82f6' }}>
                <Download size={18} /> Generate PDF/Print
              </button>
              <button 
                type="button" 
                onClick={handleEmailReport}
                disabled={emailing}
                className="btn btn-primary" 
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: '#10b981', opacity: emailing ? 0.7 : 1 }}
              >
                <Mail size={18} /> {emailing ? 'Sending...' : 'Email to Me'}
              </button>
            </div>
          </form>

          {msg.text && (
            <div style={{
              marginTop: '16px', padding: '12px', borderRadius: '8px', fontSize: '0.9rem',
              backgroundColor: msg.type === 'success' ? '#d1fae5' : '#fee2e2',
              color: msg.type === 'success' ? '#065f46' : '#991b1b',
              border: `1px solid ${msg.type === 'success' ? '#34d399' : '#f87171'}`
            }}>
              {msg.type === 'success' ? '✅ ' : '⚠️ '}{msg.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsMain;
