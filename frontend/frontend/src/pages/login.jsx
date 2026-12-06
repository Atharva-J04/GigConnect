
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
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

            const response = await api.post(
                '/users/login-user',
                formData
            );

            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            setFormData({
                email: '',
                password: ''
            });

            if (user.role === 'worker') {
                try {
                    await api.get('/workers/my-profile');
                    navigate('/worker-dashboard');
                } catch (error) {
                    if (error.response?.status === 404) {
                        navigate('/worker-profile');
                    } else {
                        setMessage(
                            error.response?.data?.message ||
                            'Could not check worker profile'
                        );
                    }
                }

            } else if (user.role === 'customer') {
                navigate('/customer-dashboard');

            } else if (user.role === 'admin') {
                navigate('/admin-dashboard');

            } else {
                setMessage('Invalid user role');
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Login failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="form-page">
            <h1>Login to GigConnect</h1>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>

                {message && <p>{message}</p>}
            </form>
        </main>
    );
}

export default Login;
