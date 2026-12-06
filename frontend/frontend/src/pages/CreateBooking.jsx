
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

function CreateBooking() {
    const location = useLocation();
    const navigate = useNavigate();

    const worker = location.state?.worker;

    const [formData, setFormData] = useState({
        serviceDescription: '',
        scheduledAt: '',
        city: '',
        state: '',
        pincode: '',
        fullAddress: ''
    });

    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage('');

            const bookingData = {
                workerId: worker._id,
                serviceDescription: formData.serviceDescription,
                scheduledAt: new Date(formData.scheduledAt).toISOString(),
                serviceAddress: {
                    city: formData.city,
                    state: formData.state,
                    pincode: formData.pincode,
                    fullAddress: formData.fullAddress
                }
            };

            const response = await api.post('/bookings', bookingData);

            setMessage(response.data.message);

            setTimeout(() => {
                navigate('/customer-dashboard');
            }, 1000);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Could not create booking'
            );
        } finally {
            setLoading(false);
        }
    };

    if (!worker) {
        return (
            <div>
                <p>Please select a worker first.</p>
                <button onClick={() => navigate('/browse-workers')}>
                    Browse Workers
                </button>
            </div>
        );
    }

    return (
        <div>
            <h1>Create Booking</h1>

            <h2>Selected Worker: {worker.user?.name}</h2>

            <p>
                <strong>Category:</strong> {worker.category?.name}
            </p>

            <p>
                <strong>Skills:</strong> {worker.skills?.join(', ')}
            </p>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Service Description</label>
                    <textarea
                        name="serviceDescription"
                        value={formData.serviceDescription}
                        onChange={handleChange}
                        placeholder="Describe the service you need"
                        required
                    />
                </div>

                <div>
                    <label>Booking Date and Time</label>
                    <input
                        type="datetime-local"
                        name="scheduledAt"
                        value={formData.scheduledAt}
                        onChange={handleChange}
                        min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                            .toISOString().slice(0, 16)}
                        required
                    />
                </div>

                <h3>Service Address</h3>

                <div>
                    <label>Full Address</label>
                    <textarea
                        name="fullAddress"
                        value={formData.fullAddress}
                        onChange={handleChange}
                        placeholder="House number, street, area"
                        required
                    />
                </div>

                <div>
                    <label>City</label>
                    <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>State</label>
                    <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Pincode</label>
                    <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating Booking...' : 'Confirm Booking'}
                </button>
            </form>

            {message && <p>{message}</p>}
        </div>
    );
}

export default CreateBooking;
