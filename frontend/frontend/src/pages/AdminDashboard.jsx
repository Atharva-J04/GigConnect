import { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import './admin-pages.css';

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [message, setMessage] = useState('Loading dashboard...');
    const navigate = useNavigate();
    useEffect(() => {
        const fetchStats = async () => {
            try { const response = await api.get('/admin/dashboard/stats'); setStats(response.data); setMessage(''); }
            catch (error) { setMessage(error.response?.data?.message || 'Could not load admin dashboard'); }
        };
        fetchStats();
    }, []);
    if (!stats) return <main className="page-shell admin-page"><div className="panel"><p>{message}</p></div></main>;
    const actions = [
        ['Manage Reviews','Review customer feedback','/admin-reviews'],['Manage Bookings','Monitor service bookings','/admin-bookings'],['Manage Users','View customer and worker accounts','/admin-users'],['Worker Verification','Review submitted documents','/admin-workers'],['Manage Categories','Maintain service categories','/admin-categories']
    ];
    return <main className="page-shell"><header className="page-heading"><span className="eyebrow">CONTROL CENTRE / OVERVIEW</span><h1 style={{marginTop:10}}>Admin dashboard</h1><p>Welcome back. Here’s what’s happening across GigConnect.</p></header>
        <div className="dashboard-grid">
            <div className="stat-card"><small>Total users</small><strong>{stats.users.total}</strong><p>{stats.users.customers} customers · {stats.users.workers} workers</p></div>
            <div className="stat-card"><small>Total bookings</small><strong>{stats.bookings.total}</strong><p>{stats.bookings.completed} completed · {stats.bookings.pending} pending</p></div>
            <div className="stat-card"><small>Total reviews</small><strong>{stats.totalReviews}</strong><p>Customer feedback received</p></div>
        </div>
        <section className="panel"><span className="eyebrow">WORKFORCE STATUS</span><h2 style={{margin:'9px 0 18px'}}>Worker verification</h2><div className="dashboard-grid" style={{margin:0}}><div><small className="muted">Verified</small><h2>{stats.workerVerification.verified}</h2></div><div><small className="muted">Pending</small><h2>{stats.workerVerification.pending}</h2></div><div><small className="muted">Rejected</small><h2>{stats.workerVerification.rejected}</h2></div></div></section>
        <section style={{marginTop:30}}><span className="eyebrow">ADMIN TOOLS</span><h2 style={{margin:'9px 0 18px'}}>Manage your platform</h2><div className="action-grid admin-tools-grid">{actions.map(([title,desc,path])=><button className="action-card" key={path} onClick={()=>navigate(path)}><strong>{title} ↗</strong><span>{desc}</span></button>)}</div></section>
    </main>;
}
export default AdminDashboard;
