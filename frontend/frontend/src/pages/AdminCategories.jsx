import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './admin-categories.css';

function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await api.get('/categories');
            setCategories(response.data.categories || []);
            setError('');
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                'Could not load categories'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const resetForm = () => {
        setName('');
        setDescription('');
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setError('');

        if (!name.trim()) {
            setError('Category name is required');
            return;
        }

        try {
            setSaving(true);

            if (editingId) {
                await api.patch(`/categories/${editingId}`, {
                    name: name.trim(),
                    description: description.trim()
                });
                setMessage('Category updated successfully');
            } else {
                await api.post('/categories', {
                    name: name.trim(),
                    description: description.trim()
                });
                setMessage('Category created successfully');
            }

            resetForm();
            await fetchCategories();
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                'Could not save category'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (category) => {
        setEditingId(category._id);
        setName(category.name || '');
        setDescription(category.description || '');
        setMessage('');
        setError('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `Delete "${category.name}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setMessage('');
        setError('');

        try {
            const response = await api.delete(`/categories/${category._id}`);
            setMessage(response.data.message || 'Category deleted successfully');

            if (editingId === category._id) {
                resetForm();
            }

            await fetchCategories();
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                'Could not delete category'
            );
        }
    };

    return (
        <main className="admin-categories-page">
            <div className="admin-categories-header">
                <div>
                    <h1>Manage Categories</h1>
                    <p>Add, edit, and manage service categories.</p>
                </div>

                <button
                    type="button"
                    className="category-back-button"
                    onClick={() => navigate('/admin-dashboard')}
                >
                    Back to Dashboard
                </button>
            </div>

            {message && <p className="category-message success">{message}</p>}
            {error && <p className="category-message error">{error}</p>}

            <section className="category-form-card">
                <h2>{editingId ? 'Edit Category' : 'Add New Category'}</h2>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="category-name">Category Name</label>
                    <input
                        id="category-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="e.g. Plumber"
                        maxLength={60}
                        required
                    />

                    <label htmlFor="category-description">Description</label>
                    <textarea
                        id="category-description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Short description of this service"
                        rows={3}
                        maxLength={300}
                    />

                    <div className="category-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Category'
                                    : 'Add Category'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="category-cancel-button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="category-list-section">
                <h2>Existing Categories ({categories.length})</h2>

                {loading ? (
                    <p>Loading categories...</p>
                ) : categories.length === 0 ? (
                    <p>No categories found. Add your first category above.</p>
                ) : (
                    <div className="category-list">
                        {categories.map((category) => (
                            <article className="category-item" key={category._id}>
                                <div className="category-item-details">
                                    <h3>{category.name}</h3>
                                    <p>
                                        {category.description ||
                                            'No description provided'}
                                    </p>
                                </div>

                                <div className="category-item-actions">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(category)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="category-delete-button"
                                        onClick={() => handleDelete(category)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default AdminCategories;
