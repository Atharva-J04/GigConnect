import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import '../worker-details.css';

function WorkerDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [worker, setWorker] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        let isMounted = true;

        const fetchWorkerDetails = async () => {
            try {
                setLoading(true);
                setMessage('');

                const response = await api.get(`/workers/${id}`);
                const workerData = response.data.worker;

                if (!isMounted) return;
                setWorker(workerData);

                // Reviews are supplementary; the profile should still load if reviews fail.
                try {
                    const reviewResponse = await api.get(`/reviews/worker/${id}`);
                    if (isMounted) {
                        setReviews(reviewResponse.data.reviews || []);
                    }
                } catch (reviewError) {
                    console.error('Could not load worker reviews:', reviewError);
                }
            } catch (error) {
                if (isMounted) {
                    setMessage(
                        error.response?.data?.message ||
                        'Could not load worker details. Please try again.'
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchWorkerDetails();

        return () => {
            isMounted = false;
        };
    }, [id]);

    if (loading) {
        return (
            <main className="worker-details-page">
                <p>Loading worker details...</p>
            </main>
        );
    }

    if (message || !worker) {
        return (
            <main className="worker-details-page">
                <p role="alert">{message || 'Worker not found.'}</p>
                <button type="button" onClick={() => navigate('/browse-workers')}>
                    Back to Browse Workers
                </button>
            </main>
        );
    }

    const workerName = worker.user?.name || 'Worker';
    const locationText = [
        worker.location?.city,
        worker.location?.state
    ].filter(Boolean).join(', ');

    return (
        <main className="worker-details-page">
            <button
                type="button"
                className="worker-back-button"
                onClick={() => navigate('/browse-workers')}
            >
                ← Back to Workers
            </button>

            <section className="worker-details-card">
                <div className="worker-details-heading">
                    <div>
                        <p className="worker-details-eyebrow">WORKER PROFILE</p>
                        <h1>{workerName}</h1>
                        <p className="worker-details-category">
                            {worker.category?.name || 'Service Provider'}
                        </p>
                    </div>

                    <span className={`worker-availability ${worker.availability ? 'online' : 'offline'}`}>
                        {worker.availability ? 'Available' : 'Currently unavailable'}
                    </span>
                </div>

                {worker.verificationStatus === 'verified' && (
                    <p className="worker-verified-label">✓ Verified Worker</p>
                )}

                <div className="worker-details-stats">
                    <div>
                        <strong>{worker.experience ?? 0} years</strong>
                        <span>Experience</span>
                    </div>
                    <div>
                        <strong>{worker.averageRating ?? 0} / 5</strong>
                        <span>Average rating</span>
                    </div>
                    <div>
                        <strong>{worker.totalReviews ?? 0}</strong>
                        <span>Total reviews</span>
                    </div>
                </div>

                <div className="worker-details-content-grid">
                <div className="worker-details-section">
                    <h2>About the Worker</h2>
                    <p>{worker.description || 'No description provided.'}</p>
                </div>

                <div className="worker-details-section">
                    <h2>Skills</h2>
                    {worker.skills?.length ? (
                        <div className="worker-skill-list">
                            {worker.skills.map((skill, index) => (
                                <span key={`${skill}-${index}`}>{skill}</span>
                            ))}
                        </div>
                    ) : (
                        <p>Skills not provided.</p>
                    )}
                </div>

                <div className="worker-details-section">
                    <h2>Location</h2>
                    <p>{locationText || 'Location not provided.'}</p>
                    {worker.location?.pincode && (
                        <p>Pincode: {worker.location.pincode}</p>
                    )}
                </div>
                </div>

                <div className="worker-details-booking">
                    <p>
                        {worker.availability
                            ? 'This worker is currently accepting booking requests.'
                            : 'This worker is offline and cannot be booked right now.'}
                    </p>

                    <button
                        type="button"
                        disabled={!worker.availability}
                        onClick={() =>
                            navigate('/create-booking', {
                                state: { worker }
                            })
                        }
                    >
                        Book Now
                    </button>
                </div>
            </section>

            <section className="worker-reviews-section">
                <h2>Customer Reviews</h2>

                {reviews.length === 0 ? (
                    <p>No customer reviews yet.</p>
                ) : (
                    <div className="worker-reviews-list">
                        {reviews.map((review) => (
                            <article className="worker-review-card" key={review._id}>
                                <div className="worker-review-top">
                                    <strong>{review.customer?.name || 'Customer'}</strong>
                                    <span>
                                        {'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                                        {'☆'.repeat(5 - Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                                        {' '}({review.rating}/5)
                                    </span>
                                </div>
                                <p>{review.comment || 'No comment provided.'}</p>
                                {review.createdAt && (
                                    <small>
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </small>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default WorkerDetails;
