
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function EditWorkerProfile() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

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

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profileResponse, categoryResponse] =
                    await Promise.all([
                        api.get('/workers/my-profile'),
                        api.get('/categories')
                    ]);

                const worker = profileResponse.data.worker;

                setCategories(categoryResponse.data.categories);

                setFormData({
                    skills: worker.skills.join(', '),
                    category: worker.category?._id || '',
                    experience: worker.experience,
                    description: worker.description,
                    city: worker.location?.city || '',
                    state: worker.location?.state || '',
                    pincode: worker.location?.pincode || '',
                    longitude:
                        worker.geoLocation?.coordinates?.[0] ?? '',
                    latitude:
                        worker.geoLocation?.coordinates?.[1] ?? ''
                });

            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    'Could not load profile'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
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
            setSaving(true);
            setMessage('');

            const updateData = {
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
                }
            };

            // Update GeoJSON only when both coordinates are entered
            if (
                formData.longitude !== '' &&
                formData.latitude !== ''
            ) {
                updateData.geoLocation = {
                    type: 'Point',
                    coordinates: [
                        Number(formData.longitude),
                        Number(formData.latitude)
                    ]
                };
            }

            const response = await api.patch(
                '/workers/my-profile',
                updateData
            );

            setMessage(response.data.message);

            navigate('/worker-dashboard');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Profile update failed'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading profile...</p>;
    }

    return (
        <div>
            <h1>Edit Worker Profile</h1>

            {message && <p>{message}</p>}

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Skills (comma separated)</label>
                    <input
                        type="text"
                        name="skills"
                        value={formData.skills}
                        onChange={handleChange}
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
                    />
                </div>

                <button type="submit" disabled={saving}>
                    {saving ? 'Updating...' : 'Save Changes'}
                </button>

                <button
                    type="button"
                    onClick={() => navigate('/worker-dashboard')}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}

export default EditWorkerProfile;
