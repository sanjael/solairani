import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit2, Trash2, X } from 'lucide-react';
import API_BASE_URL from '../../utils/apiConfig';

const LoadsMain = () => {
  const [collections, setCollections] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [view, setView] = useState('collection'); // collection or dispatch
  
  const initialFormData = {
    datetime: new Date().toISOString().slice(0, 16),
    vehicleNumber: '', scrapType: '', weight: '', rate: '', 
    driverName: '', customerName: '', destination: '', status: 'Loaded'
  };

  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [view]);

  const fetchData = async () => {
    try {
      if (view === 'collection') {
        const res = await axios.get(`${API_BASE_URL}/api/loads/collection`);
        setCollections(res.data);
      } else {
        const res = await axios.get(`${API_BASE_URL}/api/loads/dispatch`);
        setDispatches(res.data);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = `${API_BASE_URL}/api/loads/${view}`;
      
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
        await axios.delete(`${API_BASE_URL}/api/loads/${view}/${id}`);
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
      // Date formatting for input type="datetime-local" (YYYY-MM-DDTHH:mm)
      datetime: item.datetime ? item.datetime.replace(' ', 'T').slice(0, 16) : initialFormData.datetime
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
          <label className="form-label">Date & Time</label>
          <input type="datetime-local" className="form-input" required value={formData.datetime} onChange={e => setFormData({...formData, datetime: e.target.value})} />
        </div>
        <div className="form-group">
          <label className="form-label">Vehicle Number</label>
          <input type="text" className="form-input" required value={formData.vehicleNumber || ''} placeholder="e.g. MH-12 AB-1234" onChange={e => setFormData({...formData, vehicleNumber: e.target.value})} />
        </div>
        
        {view === 'collection' ? (
          <div className="form-group">
            <label className="form-label">Supplier/Customer Name</label>
            <input type="text" className="form-input" value={formData.customerName || ''} onChange={e => setFormData({...formData, customerName: e.target.value})} />
          </div>
        ) : (
          <div className="form-group">
            <label className="form-label">Destination</label>
            <input type="text" className="form-input" required value={formData.destination || ''} onChange={e => setFormData({...formData, destination: e.target.value})} />
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Scrap Type</label>
          <input type="text" className="form-input" list="loads-scrap-types" required value={formData.scrapType || ''} onChange={e => setFormData({...formData, scrapType: e.target.value})} placeholder="Select or type scrap type" />
          <datalist id="loads-scrap-types">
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

        {view === 'dispatch' && (
          <div className="form-group">
            <label className="form-label">Status</label>
            <input type="text" className="form-input" list="load-statuses" value={formData.status || ''} onChange={e => setFormData({...formData, status: e.target.value})} placeholder="e.g. Loaded, Delivered" />
            <datalist id="load-statuses">
              <option value="Loaded" />
              <option value="In-transit" />
              <option value="Delivered" />
              <option value="Payment received" />
            </datalist>
          </div>
        )}
      </>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <button className={`btn ${view === 'collection' ? 'btn-primary' : ''}`} style={{ backgroundColor: view !== 'collection' ? '#e2e8f0' : '', color: view !== 'collection' ? '#475569' : '' }} onClick={() => setView('collection')}>Scrap Collection</button>
        <button className={`btn ${view === 'dispatch' ? 'btn-primary' : ''}`} style={{ backgroundColor: view !== 'dispatch' ? '#e2e8f0' : '', color: view !== 'dispatch' ? '#475569' : '' }} onClick={() => setView('dispatch')}>Load Dispatch</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'clamp(280px, 35%, 400px) 1fr', gap: '24px' }}>
        <div className="card">
          <h3>Add {view === 'collection' ? 'Collection' : 'Dispatch'}</h3>
          <form onSubmit={handleSubmit}>
            {renderFormFields()}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Save Record</button>
          </form>
        </div>

        <div className="card">
          <h3>History</h3>
          <div className="table-container">
            <table>
              <thead>
                {view === 'collection' ? (
                  <tr>
                    <th>Date & Time</th>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th>Weight</th>
                    <th>Total Value</th>
                    <th>Actions</th>
                  </tr>
                ) : (
                  <tr>
                    <th>Date & Time</th>
                    <th>Vehicle</th>
                    <th>Destination</th>
                    <th>Weight</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {view === 'collection' && collections.map(item => (
                  <tr key={item.id}>
                    <td>{item.datetime.replace(' ', 'T').slice(0, 16).replace('T', ' ')}</td>
                    <td style={{ fontWeight: 500 }}>{item.vehicleNumber}</td>
                    <td><span className="badge badge-info">{item.scrapType}</span></td>
                    <td>{item.weight} kg</td>
                    <td style={{ fontWeight: 600 }}>₹{item.totalValue}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {view === 'dispatch' && dispatches.map(item => (
                  <tr key={item.id}>
                    <td>{item.datetime.replace(' ', 'T').slice(0, 16).replace('T', ' ')}</td>
                    <td style={{ fontWeight: 500 }}>{item.vehicleNumber}</td>
                    <td>{item.destination}</td>
                    <td>{item.weight} kg</td>
                    <td>
                      <span className={`badge ${item.status === 'Delivered' || item.status === 'Payment received' ? 'badge-success' : 'badge-warning'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon edit-btn" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                        <button className="btn-icon delete-btn" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {((view === 'collection' && collections.length === 0) || 
                  (view === 'dispatch' && dispatches.length === 0)) && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'rgba(255, 255, 255, 0.7)' }}>
                      No records found.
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

export default LoadsMain;
