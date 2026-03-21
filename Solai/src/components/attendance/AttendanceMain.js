import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit2, Trash2, X, UserCog, CalendarClock } from 'lucide-react';
import API_BASE_URL from '../../utils/apiConfig';

const AttendanceMain = () => {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  
  // States for new items
  const [newEmployee, setNewEmployee] = useState({ name: '', phone: '', role: '', joiningDate: '' });
  const [newAttendance, setNewAttendance] = useState({ employeeId: '', date: currentDate, status: 'Present', checkIn: '', checkOut: '', remarks: '' });
  
  // Modals
  const [showManageEmployees, setShowManageEmployees] = useState(false);
  const [editEmployeeData, setEditEmployeeData] = useState(null);
  const [editAttendanceData, setEditAttendanceData] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchAttendance();
    setNewAttendance(prev => ({ ...prev, date: currentDate }));
  }, [currentDate]);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/employees`);
      setEmployees(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchAttendance = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/attendance?date=${currentDate}`);
      setAttendance(res.data);
    } catch (err) { console.error(err); }
  };

  // --- Employee Handlers ---
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    await axios.post(`${API_BASE_URL}/api/employees`, newEmployee);
    setNewEmployee({ name: '', phone: '', role: '', joiningDate: '' });
    fetchEmployees();
  };

  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    await axios.put(`${API_BASE_URL}/api/employees/${editEmployeeData.id}`, editEmployeeData);
    setEditEmployeeData(null);
    fetchEmployees();
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm("Delete employee? This will also delete their attendance records.")) {
      await axios.delete(`${API_BASE_URL}/api/employees/${id}`);
      fetchEmployees();
      fetchAttendance();
    }
  };

  // --- Attendance Handlers ---
  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    await axios.post(`${API_BASE_URL}/api/attendance`, newAttendance);
    setNewAttendance({ ...newAttendance, employeeId: '', checkIn: '', checkOut: '', remarks: '' });
    fetchAttendance();
  };

  const handleUpdateAttendance = async (e) => {
    e.preventDefault();
    await axios.put(`${API_BASE_URL}/api/attendance/${editAttendanceData.id}`, editAttendanceData);
    setEditAttendanceData(null);
    fetchAttendance();
  };

  const handleDeleteAttendance = async (id) => {
    if (window.confirm("Delete this attendance record?")) {
      await axios.delete(`${API_BASE_URL}/api/attendance/${id}`);
      fetchAttendance();
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <label style={{ fontWeight: 600, color: 'rgba(255, 255, 255, 0.9)' }}>View Date:</label>
          <input 
            type="date" 
            className="form-input" 
            value={currentDate} 
            onChange={(e) => setCurrentDate(e.target.value)}
            style={{ width: 'auto' }}
          />
        </div>
        <button className="btn btn-primary" onClick={() => setShowManageEmployees(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#64748b' }}>
          <UserCog size={18} /> Manage Employees
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'clamp(280px, 35%, 400px) 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            <h3>Mark Attendance</h3>
            <form onSubmit={handleMarkAttendance}>
              <div className="form-group">
                <label className="form-label">Employee</label>
                <select className="form-input" required value={newAttendance.employeeId} onChange={e => setNewAttendance({...newAttendance, employeeId: e.target.value})}>
                  <option value="">Select Employee</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <input type="text" className="form-input" list="attendance-statuses" required value={newAttendance.status || ''} onChange={e => setNewAttendance({...newAttendance, status: e.target.value})} placeholder="e.g. Present, Absent, Late" />
                <datalist id="attendance-statuses">
                  <option value="Present" />
                  <option value="Absent" />
                  <option value="Half-day" />
                  <option value="Leave" />
                </datalist>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Check In</label>
                  <input type="time" className="form-input" value={newAttendance.checkIn} onChange={e => setNewAttendance({...newAttendance, checkIn: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Check Out</label>
                  <input type="time" className="form-input" value={newAttendance.checkOut} onChange={e => setNewAttendance({...newAttendance, checkOut: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Attendance</button>
            </form>
          </div>
        </div>

        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarClock size={20} color="#3b82f6" /> Attendance Records
          </h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map(record => (
                  <tr key={record.id}>
                    <td style={{ fontWeight: 500 }}>{record.employeeName}</td>
                    <td>
                      <span className={`badge ${record.status === 'Present' ? 'badge-success' : record.status === 'Absent' ? 'badge-danger' : 'badge-warning'}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>{record.checkIn ? record.checkIn.slice(0, 5) : '-'}</td>
                    <td>{record.checkOut ? record.checkOut.slice(0, 5) : '-'}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => setEditAttendanceData(record)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDeleteAttendance(record.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'rgba(255, 255, 255, 0.7)' }}>No records for selected date.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- Modals Below --- */}

      {/* Edit Attendance Modal */}
      {editAttendanceData && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Attendance</h3>
              <button className="btn-close" onClick={() => setEditAttendanceData(null)}><X size={24} /></button>
            </div>
            <form onSubmit={handleUpdateAttendance}>
              <div className="form-group">
                <label className="form-label">Employee</label>
                <input type="text" className="form-input" disabled value={editAttendanceData.employeeName} />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <input type="text" className="form-input" list="attendance-edit-statuses" required value={editAttendanceData.status || ''} onChange={e => setEditAttendanceData({...editAttendanceData, status: e.target.value})} placeholder="e.g. Present, Absent, Late" />
                <datalist id="attendance-edit-statuses">
                  <option value="Present" />
                  <option value="Absent" />
                  <option value="Half-day" />
                  <option value="Leave" />
                </datalist>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Check In</label>
                  <input type="time" className="form-input" value={editAttendanceData.checkIn ? editAttendanceData.checkIn.slice(0, 5) : ''} onChange={e => setEditAttendanceData({...editAttendanceData, checkIn: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Check Out</label>
                  <input type="time" className="form-input" value={editAttendanceData.checkOut ? editAttendanceData.checkOut.slice(0, 5) : ''} onChange={e => setEditAttendanceData({...editAttendanceData, checkOut: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Remarks</label>
                <input type="text" className="form-input" value={editAttendanceData.remarks || ''} onChange={e => setEditAttendanceData({...editAttendanceData, remarks: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#475569' }} onClick={() => setEditAttendanceData(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Employees Modal */}
      {showManageEmployees && !editEmployeeData && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h3>Manage Employees</h3>
              <button className="btn-close" onClick={() => setShowManageEmployees(false)}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleAddEmployee} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'end', marginBottom: '24px', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.85rem' }}>Name</label>
                <input type="text" className="form-input" required value={newEmployee.name} onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.85rem' }}>Role</label>
                <input type="text" className="form-input" value={newEmployee.role} onChange={e => setNewEmployee({...newEmployee, role: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary">Add New</button>
            </form>

            <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr key={emp.id}>
                      <td style={{ fontWeight: 500 }}>{emp.name}</td>
                      <td>{emp.role || '-'}</td>
                      <td style={{ width: '100px' }}>
                        <div className="action-buttons">
                          <button className="btn-icon edit-btn" onClick={() => setEditEmployeeData(emp)}><Edit2 size={16} /></button>
                          <button className="btn-icon delete-btn" onClick={() => handleDeleteEmployee(emp.id)}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showManageEmployees && editEmployeeData && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Employee</h3>
              <button className="btn-close" onClick={() => setEditEmployeeData(null)}><X size={24} /></button>
            </div>
            <form onSubmit={handleUpdateEmployee}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input type="text" className="form-input" required value={editEmployeeData.name} onChange={e => setEditEmployeeData({...editEmployeeData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <input type="text" className="form-input" value={editEmployeeData.role || ''} onChange={e => setEditEmployeeData({...editEmployeeData, role: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input type="text" className="form-input" value={editEmployeeData.phone || ''} onChange={e => setEditEmployeeData({...editEmployeeData, phone: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#475569' }} onClick={() => setEditEmployeeData(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update Employee</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AttendanceMain;
