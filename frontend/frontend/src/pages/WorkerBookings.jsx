import { useEffect, useState } from 'react';
import api from '../services/api';

function WorkerBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/bookings/worker');
            setBookings(response.data.bookings || []);
            setMessage('');
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not load bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBookings(); }, []);

    const handleBookingAction = async (bookingId, action) => {
        try {
            setUpdatingId(bookingId);
            setMessage('');
            if (action === 'complete') {
                await api.patch(`/bookings/${bookingId}/complete`);
            } else {
                await api.patch(`/bookings/${bookingId}/status`, { status: action });
            }
            await fetchBookings();
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not update booking');
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) return <main className="page-shell"><div className="panel"><p>Loading bookings...</p></div></main>;

    return (
        <main className="page-shell">
            <header className="page-heading">
                <span className="eyebrow">WORKER WORKSPACE</span>
                <h1>My bookings</h1>
                <p>Review incoming requests and keep your service schedule up to date.</p>
            </header>
            {message && <p className="message" role="alert">{message}</p>}
            {bookings.length === 0 ? (
                <div className="empty-state"><h3>No bookings yet</h3><p>New customer requests will appear here.</p></div>
            ) : (
                <div className="booking-grid">
                    {bookings.map((booking) => (
                        <article className="booking-card booking-tile" key={booking._id}>
                            <div className="booking-card-head">
                                <div><span className="eyebrow">CUSTOMER REQUEST</span><h3>{booking.customer?.name || 'Customer'}</h3></div>
                                <span className={`status-pill ${booking.status}`}>{booking.status}</span>
                            </div>
                            <p className="booking-email">{booking.customer?.email || 'Email unavailable'}</p>
                            <div className="booking-info-grid">
                                <div><small>Service</small><strong>{booking.serviceDescription || '—'}</strong></div>
                                <div><small>Date</small><strong>{new Date(booking.scheduledAt).toLocaleDateString()}</strong></div>
                                <div><small>Time</small><strong>{new Date(booking.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></div>
                                <div><small>Location</small><strong>{[booking.serviceAddress?.city, booking.serviceAddress?.state].filter(Boolean).join(', ') || '—'}</strong></div>
                            </div>
                            <div className="booking-address"><small>Service address</small><p>{booking.serviceAddress?.fullAddress || '—'}{booking.serviceAddress?.pincode ? ` · ${booking.serviceAddress.pincode}` : ''}</p></div>
                            {booking.status === 'pending' && (
                                <div className="booking-actions">
                                    <button disabled={updatingId === booking._id} onClick={() => handleBookingAction(booking._id, 'accepted')}>{updatingId === booking._id ? 'Updating…' : 'Accept request'}</button>
                                    <button className="button-quiet-danger" disabled={updatingId === booking._id} onClick={() => handleBookingAction(booking._id, 'rejected')}>Reject</button>
                                </div>
                            )}
                            {booking.status === 'accepted' && <div className="booking-actions"><button disabled={updatingId === booking._id} onClick={() => handleBookingAction(booking._id, 'complete')}>{updatingId === booking._id ? 'Updating…' : 'Mark as completed'}</button></div>}
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

export default WorkerBookings;
