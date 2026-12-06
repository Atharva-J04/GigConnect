import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function CustomerDashboard() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [ratings, setRatings] = useState({});
    const [comments, setComments] = useState({});
    const [reviewedBookings, setReviewedBookings] = useState([]);
    const [reviewingId, setReviewingId] = useState(null);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/bookings/my-bookings');
            const customerBookings = response.data.bookings || [];
            setBookings(customerBookings);
            setMessage('');

            const completedBookings = customerBookings.filter(booking => booking.status === 'completed');
            const reviewResults = await Promise.all(completedBookings.map(async (booking) => {
                const workerId = booking.worker?._id;
                if (!workerId) return [];
                try {
                    const reviewResponse = await api.get(`/reviews/worker/${workerId}`);
                    return (reviewResponse.data.reviews || [])
                        .filter(review => String(review.booking) === String(booking._id))
                        .map(review => String(review.booking));
                } catch (error) {
                    console.error('Could not fetch reviews:', error);
                    return [];
                }
            }));
            setReviewedBookings(reviewResults.flat());
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not load your bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBookings(); }, []);

    const handleCancelBooking = async (bookingId) => {
        try {
            setUpdatingId(bookingId);
            setMessage('');
            await api.patch(`/bookings/${bookingId}/cancel`);
            await fetchBookings();
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not cancel booking');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleSubmitReview = async (bookingId) => {
        try {
            const rating = ratings[bookingId];
            const comment = comments[bookingId] || '';
            if (!rating) {
                setMessage('Please select a rating first');
                return;
            }
            setReviewingId(bookingId);
            setMessage('');
            await api.post('/reviews', { bookingId, rating, comment });
            setReviewedBookings(prev => [...prev, bookingId]);
            setMessage('Review submitted successfully!');
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not submit review');
        } finally {
            setReviewingId(null);
        }
    };

    if (loading) return <main className="page-shell"><div className="panel"><p>Loading your bookings...</p></div></main>;

    return (
        <main className="page-shell">
            <header className="page-heading page-heading-row">
                <div><span className="eyebrow">CUSTOMER WORKSPACE</span><h1>My bookings</h1><p>Track your service requests and share feedback with professionals.</p></div>
                <button type="button" onClick={() => navigate('/browse-workers')}>Browse workers</button>
            </header>
            {message && <p className="message" role="status">{message}</p>}
            {bookings.length === 0 ? (
                <div className="empty-state"><h3>No bookings yet</h3><p>Find a local professional and your service requests will appear here.</p><button onClick={() => navigate('/browse-workers')}>Explore workers</button></div>
            ) : (
                <div className="booking-grid">
                    {bookings.map(booking => (
                        <article className="booking-card booking-tile" key={booking._id}>
                            <div className="booking-card-head">
                                <div><span className="eyebrow">SERVICE BOOKING</span><h3>{booking.worker?.user?.name || 'Worker'}</h3><p className="booking-subtitle">{booking.worker?.category?.name || 'Service professional'}</p></div>
                                <span className={`status-pill ${booking.status}`}>{booking.status}</span>
                            </div>
                            <div className="booking-info-grid">
                                <div><small>Service</small><strong>{booking.serviceDescription || '—'}</strong></div>
                                <div><small>Date</small><strong>{new Date(booking.scheduledAt).toLocaleDateString()}</strong></div>
                                <div><small>Time</small><strong>{new Date(booking.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></div>
                                <div><small>Location</small><strong>{[booking.serviceAddress?.city, booking.serviceAddress?.state].filter(Boolean).join(', ') || '—'}</strong></div>
                            </div>
                            <div className="booking-address"><small>Service address</small><p>{booking.serviceAddress?.fullAddress || '—'}</p></div>
                            {['pending', 'accepted'].includes(booking.status) && <div className="booking-actions"><button className="button-quiet-danger" disabled={updatingId === booking._id} onClick={() => handleCancelBooking(booking._id)}>{updatingId === booking._id ? 'Cancelling…' : 'Cancel booking'}</button></div>}
                            {booking.status === 'completed' && (
                                <div className="review-form-panel">
                                    <h4>Rate your experience</h4>
                                    {reviewedBookings.includes(booking._id) ? <p>You have already reviewed this booking.</p> : <>
                                        <div className="rating-picker" aria-label="Select rating">
                                            {[1, 2, 3, 4, 5].map(star => <button className={`rating-star ${ratings[booking._id] >= star ? 'selected' : ''}`} key={star} type="button" aria-label={`${star} stars`} onClick={() => setRatings(prev => ({ ...prev, [booking._id]: star }))}>★</button>)}
                                        </div>
                                        <textarea placeholder="Write your review..." value={comments[booking._id] || ''} maxLength={500} onChange={e => setComments(prev => ({ ...prev, [booking._id]: e.target.value }))} />
                                        <button disabled={reviewingId === booking._id} onClick={() => handleSubmitReview(booking._id)}>{reviewingId === booking._id ? 'Submitting…' : 'Submit review'}</button>
                                    </>}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

export default CustomerDashboard;
