import { useEffect, useState } from 'react';
import api from '../services/api';
import './admin-pages.css';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const fetchUsers = async () => {
    try { setLoading(true); const response = await api.get('/admin/users'); setUsers(response.data.users || []); setMessage(''); }
    catch (error) { setMessage(error.response?.data?.message || 'Could not fetch users'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchUsers(); }, []);
  const customers = users.filter(user => user.role === 'customer').length;
  const workers = users.filter(user => user.role === 'worker').length;
  return <main className="page-shell admin-page">
    <header className="page-heading-row"><div className="page-heading"><span className="eyebrow">PLATFORM / ACCOUNTS</span><h1>Manage users</h1><p>Review registered customer and worker accounts.</p></div><button className="admin-refresh" onClick={fetchUsers} disabled={loading}>{loading ? 'Refreshing…' : '↻ Refresh users'}</button></header>
    <div className="admin-summary-grid"><article className="admin-summary-card"><span>Total accounts</span><strong>{users.length}</strong></article><article className="admin-summary-card"><span>Customers</span><strong>{customers}</strong></article><article className="admin-summary-card"><span>Workers</span><strong>{workers}</strong></article></div>
    {message && <p className="message" role="status">{message}</p>}
    {loading ? <div className="panel admin-empty">Loading users…</div> : users.length === 0 ? <div className="empty-state">No users found.</div> : <div className="admin-card-grid">{users.map(user => <article className="panel admin-record-card" key={user._id}><div className="admin-record-top"><div className="admin-avatar">{(user.name || 'U').charAt(0).toUpperCase()}</div><span className={`status-pill ${user.role}`}>{user.role}</span></div><h3>{user.name || 'Unnamed user'}</h3><p className="admin-record-email">{user.email}</p><div className="admin-record-detail"><span>Registered on</span><strong>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Not available'}</strong></div></article>)}</div>}
  </main>;
}
export default AdminUsers;
