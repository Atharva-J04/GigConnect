import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function WorkerDashboard() {
    const navigate = useNavigate();
    const [worker, setWorker] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [message, setMessage] = useState('Loading dashboard...');
    const [updatingAvailability, setUpdatingAvailability] = useState(false);
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/workers/my-profile');
                const workerData = response.data.worker;
                setWorker(workerData); setMessage('');
                try { const reviewResponse = await api.get(`/reviews/worker/${workerData._id}`); setReviews(reviewResponse.data.reviews || []); }
                catch (reviewError) { console.error('Review fetch error:', reviewError); }
            } catch (error) { setMessage(error.response?.data?.message || 'Could not load worker profile'); }
        };
        fetchProfile();
    }, []);
    const handleAvailabilityToggle = async () => {
        try {
            setUpdatingAvailability(true); setMessage('');
            const response = await api.patch('/workers/my-profile', { availability: !worker.availability });
            setWorker(prev => ({ ...prev, availability: response.data.worker.availability }));
        } catch (error) { setMessage(error.response?.data?.message || 'Could not update availability'); }
        finally { setUpdatingAvailability(false); }
    };
    if (!worker) return <main className="page-shell"><div className="panel"><p>{message}</p></div></main>;
    return <main className="page-shell">
        <header className="page-heading"><span className="eyebrow">YOUR WORKSPACE</span><h1 style={{marginTop:10}}>Good to see you, {worker.user?.name}.</h1><p>Manage your profile, availability and customer feedback.</p></header>
        {message && <p className="message">{message}</p>}
        <section className="panel" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:20,flexWrap:'wrap'}}><div><span className="eyebrow">PROFILE STATUS</span><h2 style={{margin:'8px 0'}}>{worker.category?.name || 'Service professional'}</h2><p style={{margin:0}}>{worker.location?.city}, {worker.location?.state}</p></div><div><span className={`status-pill ${worker.verificationStatus}`}>{worker.verificationStatus || 'pending'} verification</span><span className={`status-pill ${worker.availability ? 'verified' : 'pending'}`} style={{marginLeft:8}}>{worker.availability ? 'Online' : 'Offline'}</span></div></section>
        <div className="dashboard-grid"><div className="stat-card"><small>Average rating</small><strong>{worker.averageRating || 0}<span style={{fontSize:'1rem',color:'var(--accent)'}}> / 5</span></strong><p>Based on customer feedback</p></div><div className="stat-card"><small>Total reviews</small><strong>{worker.totalReviews || 0}</strong><p>Reviews received</p></div><div className="stat-card"><small>Experience</small><strong>{worker.experience || 0}<span style={{fontSize:'1rem'}}> yrs</span></strong><p>Professional experience</p></div></div>
        <div className="action-grid"><button className="action-card" onClick={()=>navigate('/edit-worker-profile')}><strong>Edit profile ↗</strong><span>Update your skills and details</span></button><button className="action-card" onClick={()=>navigate('/worker-verification')}><strong>Verification ↗</strong><span>Manage your verification documents</span></button><button className="action-card" onClick={()=>navigate('/worker-bookings')}><strong>My bookings ↗</strong><span>Review and manage service requests</span></button><button className="action-card" onClick={handleAvailabilityToggle} disabled={updatingAvailability}><strong>{updatingAvailability?'Updating…':worker.availability?'Go offline':'Go online'}</strong><span>Control whether customers can find you</span></button></div>
        <section><span className="eyebrow">PROFILE DETAILS</span><h2 style={{margin:'9px 0 18px'}}>Your information</h2><div className="panel"><div className="booking-meta"><p><strong>Email</strong><br/>{worker.user?.email}</p><p><strong>Category</strong><br/>{worker.category?.name}</p><p><strong>Skills</strong><br/>{worker.skills?.join(', ')}</p><p><strong>Experience</strong><br/>{worker.experience} years</p><p><strong>City</strong><br/>{worker.location?.city}</p><p><strong>Pincode</strong><br/>{worker.location?.pincode}</p></div>{worker.description && <p style={{marginBottom:0}}>{worker.description}</p>}</div></section>
        <section style={{marginTop:32}}><span className="eyebrow">CUSTOMER FEEDBACK</span><h2 style={{margin:'9px 0 18px'}}>Recent reviews</h2>{reviews.length===0?<div className="empty-state"><h3>No reviews yet</h3><p>Customer feedback will appear here after completed bookings.</p></div>:<div className="content-list">{reviews.map(review=><article className="review-card" key={review._id}><div style={{display:'flex',justifyContent:'space-between',gap:15,flexWrap:'wrap'}}><strong>{review.customer?.name||'Customer'}</strong><span style={{color:'var(--accent2)'}}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)} ({review.rating}/5)</span></div><p>{review.comment||'No comment provided'}</p><small className="muted">{new Date(review.createdAt).toLocaleDateString()}</small></article>)}</div>}</section>
    </main>;
}
export default WorkerDashboard;
