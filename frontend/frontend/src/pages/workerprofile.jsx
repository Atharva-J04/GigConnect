
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function WorkerProfile() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);

    const [formData, setFormData] = useState({
        skills: '',
        category: '',
        experience: '',
        description: '',
        city: '',
        state: '',
        pincode: '',
        longitude: '',
        latitude: ''
    });

    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await api.get('/categories');
                setCategories(response.data.categories);
            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    'Could not load categories'
                );
            }
        };

        fetchCategories();
    }, []);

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

            const profileData = {
                skills: formData.skills
                    .split(',')
                    .map(skill => skill.trim())
                    .filter(skill => skill !== ''),

                category: formData.category,
                experience: Number(formData.experience),
                description: formData.description,

                location: {
                    city: formData.city,
                    state: formData.state,
                    pincode: formData.pincode
                },

                geoLocation: {
                    type: 'Point',
                    coordinates: [
                        Number(formData.longitude),
                        Number(formData.latitude)
                    ]
                }
            };

            const response = await api.post(
                '/workers/profile',
                profileData
            );

            setMessage(response.data.message);

            setFormData({
                skills: '',
                category: '',
                experience: '',
                description: '',
                city: '',
                state: '',
                pincode: '',
                longitude: '',
                latitude: ''
            });

            navigate('/worker-dashboard');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Profile creation failed'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1>Create Worker Profile</h1>
           <button
    type="button"
    onClick={() => navigate('/worker-dashboard')}
>
    Test Dashboard Navigation
</button>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Skills (comma separated)</label>
                    <input
                        type="text"
                        name="skills"
                        value={formData.skills}
                        onChange={handleChange}
                        placeholder="Plumbing, Pipe Repair"
                        required
                    />
                </div>

                <div>
                    <label>Category</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Category</option>

                        {categories.map(category => (
                            <option
                                key={category._id}
                                value={category._id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Experience (years)</label>
                    <input
                        type="number"
                        name="experience"
                        min="0"
                        value={formData.experience}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe your work experience..."
                        required
                    />
                </div>

                <h3>Address</h3>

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

                <h3>Geo Location</h3>

                <div>
                    <label>Longitude</label>
                    <input
                        type="number"
                        step="any"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Latitude</label>
                    <input
                        type="number"
                        step="any"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating Profile...' : 'Create Profile'}
                </button>

                {message && <p>{message}</p>}
            </form>
        </div>
    );
}

export default WorkerProfile;
