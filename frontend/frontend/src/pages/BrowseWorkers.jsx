import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function BrowseWorkers() {
    const navigate = useNavigate();

    const [workers, setWorkers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState('');
    const [cityInput, setCityInput] = useState('');
    const [appliedCity, setAppliedCity] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [categoryError, setCategoryError] = useState('');

    const fetchWorkers = async (selectedCategory = category, selectedCity = appliedCity) => {
        try {
            setLoading(true);
            setMessage('');

            const params = {};
            if (selectedCategory) params.category = selectedCategory;
            if (selectedCity.trim()) params.city = selectedCity.trim();

            const response = await api.get('/workers', { params });
            setWorkers(response.data.workers || []);
        } catch (error) {
            setWorkers([]);
            setMessage(
                error.response?.data?.message ||
                'Could not load workers. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const categoriesResponse = await api.get('/categories');
                setCategories(categoriesResponse.data.categories || []);
            } catch (error) {
                setCategoryError('Categories could not be loaded.');
            }

            await fetchWorkers('', '');
        };

        fetchInitialData();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const nextCity = cityInput.trim();
        setAppliedCity(nextCity);
        fetchWorkers(category, nextCity);
    };

    const handleCategoryChange = (e) => {
        const nextCategory = e.target.value;
        setCategory(nextCategory);
        fetchWorkers(nextCategory, appliedCity);
    };

    const handleClearFilters = () => {
        setCategory('');
        setCityInput('');
        setAppliedCity('');
        fetchWorkers('', '');
    };

    return (
        <section className="browse-workers-page">
            <h1>Browse Workers</h1>
            <p>Find available workers by service category and city.</p>

            <form className="worker-filter-form" onSubmit={handleSearch}>
                <div>
                    <label htmlFor="worker-category">Category</label>
                    <select
                        id="worker-category"
                        value={category}
                        onChange={handleCategoryChange}
                    >
                        <option value="">All Categories</option>
                        {categories.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                    {categoryError && <small>{categoryError}</small>}
                </div>

                <div>
                    <label htmlFor="worker-city">City</label>
                    <input
                        id="worker-city"
                        type="text"
                        value={cityInput}
                        onChange={(e) => setCityInput(e.target.value)}
                        placeholder="Enter city, e.g. Bhopal"
                    />
                </div>

                <div className="worker-filter-actions">
                    <button type="submit" disabled={loading}>
                        Search
                    </button>
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={handleClearFilters}
                        disabled={loading && !workers.length}
                    >
                        Clear Filters
                    </button>
                </div>
            </form>

            {loading && <p>Loading workers...</p>}
            {!loading && message && <p role="alert">{message}</p>}

            {!loading && !message && (
                <>
                    <p className="worker-results-count">
                        {workers.length} available worker{workers.length === 1 ? '' : 's'} found
                    </p>

                    {workers.length === 0 ? (
                        <p>No available workers match these filters. Try another category or city.</p>
                    ) : (
                        <div className="worker-results-list">
                            {workers.map((worker) => (
                                <article className="worker-result-card" key={worker._id}>
                                    <h2>{worker.user?.name || 'Worker'}</h2>

                                    <p>
                                        <strong>Skills:</strong>{' '}
                                        {worker.skills?.length ? worker.skills.join(', ') : 'Not provided'}
                                    </p>

                                    <p>
                                        <strong>Category:</strong>{' '}
                                        {worker.category?.name || 'N/A'}
                                    </p>

                                    <p>
                                        <strong>Experience:</strong>{' '}
                                        {worker.experience} years
                                    </p>

                                    <p>
                                        <strong>Description:</strong>{' '}
                                        {worker.description}
                                    </p>

                                    <p>
                                        <strong>Location:</strong>{' '}
                                        {[worker.location?.city, worker.location?.state]
                                            .filter(Boolean)
                                            .join(', ') || 'Not provided'}
                                    </p>

                                    <p>
                                        <strong>Rating:</strong>{' '}
                                        {worker.averageRating ?? 0} / 5
                                    </p>

                                    <p>
                                        <strong>Reviews:</strong>{' '}
                                        {worker.totalReviews ?? 0}
                                    </p>

                                    <div className="worker-card-actions">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/workers/${worker._id}`)
                                            }
                                        >
                                            View Details
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate('/create-booking', {
                                                    state: { worker }
                                                })
                                            }
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

export default BrowseWorkers;
