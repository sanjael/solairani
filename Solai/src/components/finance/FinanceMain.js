import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit2, Trash2, X } from 'lucide-react';
import API_BASE_URL from '../../utils/apiConfig';

const FinanceMain = () => {
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [businessmen, setBusinessmen] = useState([]);
  const [labours, setLabours] = useState([]);
  const [view, setView] = useState('income'); // income, expense, businessman, or labour
  
  const initialFormData = {
    date: new Date().toISOString().split('T')[0],
    scrapType: '', weight: '', rate: '', customerName: '', 
    category: '', amount: '', description: '', billNumber: '',
    paymentMode: 'Cash', businessmanName: '', phone: '', entryType: '', labourName: ''
  };
  
  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [view]);

  const fetchData = async () => {
    try {
      if (view === 'income') {
        const res = await axios.get(`${API_BASE_URL}/api/finance/income`);
        setIncomes(res.data);
      } else if (view === 'expense') {
        const res = await axios.get(`${API_BASE_URL}/api/finance/expense`);
        setExpenses(res.data);
      } else if (view === 'businessman') {
        const res = await axios.get(`${API_BASE_URL}/api/finance/businessman`);
        setBusinessmen(res.data);
      } else if (view === 'labour') {
        const res = await axios.get(`${API_BASE_URL}/api/finance/labour`);
        setLabours(res.data);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = `${API_BASE_URL}/api/finance/${view}`;
      
      if (editingId) {
        await axios.put(`${endpoint}/${editingId}`, formData);
        setEditingId(null);
        setShowModal(false);
      } else {
        await axios.post(endpoint, formData);
      }
      
      setFormData(initialFormData);
      fetchData();
    } catch (err) {
      console.error("Error saving record:", err);
      alert("Error saving record. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        await axios.delete(`${API_BASE_URL}/api/finance/${view}/${id}`);
        fetchData();
      } catch (err) {
        console.error("Error deleting record:", err);
        alert("Error deleting record.");
      }
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      ...initialFormData,
      ...item,
      // Date formatting for input type="date"
      date: item.date ? item.date.split(' ')[0] : initialFormData.date
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData(initialFormData);
  };

  const renderFormFields = () => {
    return (
      <>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input type="date" className="form-input" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
        </div>
        
        {view === 'income' && (
          <>
            <div className="form-group">
              <label className="form-label">Scrap Type</label>
              <input type="text" className="form-input" list="scrap-types" required value={formData.scrapType || ''} onChange={e => setFormData({...formData, scrapType: e.target.value})} placeholder="Select or type scrap type" />
              <datalist id="scrap-types">
                <option value="Iron" />
                <option value="Copper" />
                <option value="Aluminum" />
                <option value="Brass" />
                <option value="Mixed" />
              </datalist>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input type="number" step="any" className="form-input" required value={formData.weight || ''} onChange={e => setFormData({...formData, weight: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Rate (₹/kg)</label>
                <input type="number" step="any" className="form-input" required value={formData.rate || ''} onChange={e => setFormData({...formData, rate: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Customer Name (Optional)</label>
              <input type="text" className="form-input" value={formData.customerName || ''} onChange={e => setFormData({...formData, customerName: e.target.value})} />
            </div>
          </>
        )}

        {view === 'expense' && (
          <>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input type="text" className="form-input" list="expense-categories" required value={formData.category || ''} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Select or type category" />
              <datalist id="expense-categories">
                <option value="Salary" />
                <option value="Fuel" />
                <option value="Maintenance" />
                <option value="Rent" />
                <option value="Electricity" />
                <option value="Others" />
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input type="number" step="any" className="form-input" required value={formData.amount || ''} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input type="text" className="form-input" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
          </>
        )}

        {view === 'businessman' && (
          <>
            <div className="form-group">
              <label className="form-label">Businessman Name</label>
              <input type="text" className="form-input" required value={formData.businessmanName || ''} onChange={e => setFormData({...formData, businessmanName: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Entry Type</label>
              <input 
                type="text" 
                className="form-input" 
                list="businessman-entry-types"
                required 
                value={formData.entryType || ''} 
                onChange={e => setFormData({...formData, entryType: e.target.value})} 
                placeholder="e.g. Give Amount, Buy Scrap, Old Balance"
              />
              <datalist id="businessman-entry-types">
                <option value="Give Amount" />
                <option value="Buy Scrap" />
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input type="number" step="any" className="form-input" required value={formData.amount || ''} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number (Optional)</label>
              <input type="text" className="form-input" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Description / Remarks</label>
              <input type="text" className="form-input" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
          </>
        )}

        {view === 'labour' && (
          <>
            <div className="form-group">
              <label className="form-label">Labour Name</label>
              <input type="text" className="form-input" required value={formData.labourName || ''} onChange={e => setFormData({...formData, labourName: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Entry Type</label>
              <input type="text" className="form-input" list="labour-entry-types" required value={formData.entryType || ''} onChange={e => setFormData({...formData, entryType: e.target.value})} placeholder="e.g. Advance Given, Wage Payment" />
              <datalist id="labour-entry-types">
                <option value="Advance Given" />
                <option value="Wage Payment" />
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input type="number" step="any" className="form-input" required value={formData.amount || ''} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Description / Remarks</label>
              <input type="text" className="form-input" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
          </>
        )}

        <div className="form-group">
          <label className="form-label">Payment Mode</label>
          <input type="text" className="form-input" list="payment-modes" value={formData.paymentMode || ''} onChange={e => setFormData({...formData, paymentMode: e.target.value})} placeholder="e.g. Cash, UPI, Bank" />
          <datalist id="payment-modes">
            <option value="Cash" />
            <option value="UPI" />
            <option value="Bank" />
          </datalist>
        </div>
      </>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <button className={`btn ${view === 'income' ? 'btn-primary' : ''}`} style={{ backgroundColor: view !== 'income' ? '#e2e8f0' : '', color: view !== 'income' ? '#475569' : '' }} onClick={() => setView('income')}>Income (Sales)</button>
        <button className={`btn ${view === 'expense' ? 'btn-primary' : ''}`} style={{ backgroundColor: view !== 'expense' ? '#e2e8f0' : '', color: view !== 'expense' ? '#475569' : '' }} onClick={() => setView('expense')}>Expenses</button>
        <button className={`btn ${view === 'businessman' ? 'btn-primary' : ''}`} style={{ backgroundColor: view !== 'businessman' ? '#e2e8f0' : '', color: view !== 'businessman' ? '#475569' : '' }} onClick={() => setView('businessman')}>Businessman</button>
        <button className={`btn ${view === 'labour' ? 'btn-primary' : ''}`} style={{ backgroundColor: view !== 'labour' ? '#e2e8f0' : '', color: view !== 'labour' ? '#475569' : '' }} onClick={() => setView('labour')}>Labours</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'clamp(280px, 35%, 400px) 1fr', gap: '24px' }}>
        <div className="card">
          <h3>Add New {view.charAt(0).toUpperCase() + view.slice(1)}</h3>
          <form onSubmit={handleSubmit}>
            {renderFormFields()}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Save Entry</button>
          </form>
        </div>

        <div className="card">
          <h3>Recent Records</h3>
          <div className="table-container">
            <table>
              <thead>
                {view === 'income' && (
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Weight</th>
                    <th>Total Amnt</th>
                    <th>Actions</th>
                  </tr>
                )}
                {view === 'expense' && (
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Desc</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                )}
                {view === 'businessman' && (
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                )}
                {view === 'labour' && (
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {view === 'income' && incomes.map(item => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td><span className="badge badge-info">{item.scrapType}</span></td>
                    <td>{item.weight} kg</td>
                    <td style={{ fontWeight: 600, color: '#10b981' }}>+₹{item.totalAmount}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {view === 'expense' && expenses.map(item => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td><span className="badge badge-warning">{item.category}</span></td>
                    <td>{item.description || '-'}</td>
                    <td style={{ fontWeight: 600, color: '#ef4444' }}>-₹{item.amount}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {view === 'businessman' && businessmen.map(item => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td style={{ fontWeight: 500 }}>{item.businessmanName}</td>
                    <td>
                      <span className={`badge ${item.entryType === 'Buy Scrap' ? 'badge-info' : 'badge-warning'}`}>
                        {item.entryType}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: item.entryType === 'Buy Scrap' ? '#3b82f6' : '#f59e0b' }}>
                      ₹{item.amount}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {view === 'labour' && labours.map(item => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td style={{ fontWeight: 500 }}>{item.labourName}</td>
                    <td>
                      <span className={`badge ${item.entryType === 'Advance Given' ? 'badge-warning' : 'badge-success'}`}>
                        {item.entryType}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: '#ef4444' }}>
                      ₹{item.amount}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {((view === 'income' && incomes.length === 0) || 
                  (view === 'expense' && expenses.length === 0) || 
                  (view === 'businessman' && businessmen.length === 0) ||
                  (view === 'labour' && labours.length === 0)) && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'rgba(255, 255, 255, 0.7)' }}>
                      No records found. Add one on the left.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Record</h3>
              <button className="btn-close" onClick={closeModal}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              {renderFormFields()}
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#475569' }} onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceMain;
