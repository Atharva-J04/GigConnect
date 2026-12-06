import { useEffect, useState } from 'react';
import api from '../services/api';
import './admin-pages.css';

function AdminWorkers() {
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [rejectionReasons, setRejectionReasons] = useState({});
    const [updatingId, setUpdatingId] = useState(null);
    const [openingDocumentId, setOpeningDocumentId] = useState(null);

    const fetchWorkers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/workers');
            setWorkers(response.data.workers || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Could not fetch workers'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkers();
    }, []);

    const handleVerification = async (workerId, status) => {
        const worker = workers.find(item => item._id === workerId);

        if (!worker || !worker.verificationDocuments?.length) {
            setMessage('Worker has not submitted verification documents.');
            return;
        }

        if (worker.verificationStatus === 'verified') {
            setMessage('Worker is already verified.');
            return;
        }

        const requestData = { status };

        if (status === 'rejected') {
            const reason = rejectionReasons[workerId]?.trim();

            if (!reason) {
                setMessage('Please enter a rejection reason.');
                return;
            }

            requestData.rejectionReason = reason;
        }

        try {
            setUpdatingId(workerId);
            setMessage('');

            const response = await api.patch(
                `/admin/workers/${workerId}/verification`,
                requestData
            );

            setMessage(
                response.data.message ||
                `Worker ${status} successfully!`
            );

            const updatedResponse = await api.get('/admin/workers');
            setWorkers(updatedResponse.data.workers || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Could not update worker verification'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleViewDocument = async (workerId, documentId) => {
        const newWindow = window.open('about:blank', '_blank');

        if (!newWindow) {
            setMessage('Please allow pop-ups to view verification documents.');
            return;
        }

        try {
            setOpeningDocumentId(documentId);
            setMessage('');

            const response = await api.get(
                `/verification/admin-document/${workerId}/${documentId}`
            );

            if (!response.data.url) {
                throw new Error('Document URL was not returned.');
            }

            newWindow.location.href = response.data.url;
        } catch (error) {
            newWindow.close();
            setMessage(
                error.response?.data?.message ||
                error.message ||
                'Could not open verification document.'
            );
        } finally {
            setOpeningDocumentId(null);
        }
    };

    if (loading) return <main className="page-shell admin-page"><div className="panel admin-empty">Loading workers…</div></main>;

    return (
        <main className="page-shell admin-page">
            <header className="page-heading-row"><div className="page-heading"><span className="eyebrow">PLATFORM / TRUST & SAFETY</span><h1>Worker verification</h1><p>Review submitted documents and approve eligible workers.</p></div><button className="admin-refresh" onClick={fetchWorkers}>↻ Refresh workers</button></header>
            <div className="admin-summary-grid">
                <article className="admin-summary-card"><span>Total workers</span><strong>{workers.length}</strong></article>
                <article className="admin-summary-card"><span>Verified</span><strong>{workers.filter(w => w.verificationStatus === 'verified').length}</strong></article>
                <article className="admin-summary-card"><span>Pending review</span><strong>{workers.filter(w => !w.verificationStatus || w.verificationStatus === 'pending').length}</strong></article>
            </div>
            {message && <p className="message" role="status">{message}</p>}
            {workers.length === 0 ? <div className="empty-state">No workers found.</div> : <div className="admin-card-grid">{workers.map(worker => {
                const hasDocuments = worker.verificationDocuments?.length > 0;
                return <article className="panel admin-record-card" key={worker._id}>
                    <div className="admin-record-top"><span className="eyebrow">WORKER PROFILE</span><span className={`status-pill ${worker.verificationStatus || 'pending'}`}>{worker.verificationStatus || 'pending'}</span></div>
                    <h3>{worker.user?.name || 'Unknown Worker'}</h3><p className="admin-record-email">{worker.user?.email || 'No email'}</p>
                    <div className="admin-two-col">
                        <div className="admin-record-detail"><span>Category</span><strong>{worker.category?.name || 'N/A'}</strong></div>
                        <div className="admin-record-detail"><span>Experience</span><strong>{worker.experience ?? 'N/A'} years</strong></div>
                        <div className="admin-record-detail"><span>Location</span><strong>{worker.location?.city || 'N/A'}, {worker.location?.state || ''}</strong></div>
                        <div className="admin-record-detail"><span>Availability</span><strong>{worker.availability ? 'Online' : 'Offline'}</strong></div>
                    </div>
                    <div className="admin-record-detail"><span>Skills</span><strong>{worker.skills?.join(', ') || 'Not specified'}</strong></div>
                    {worker.description && <p className="admin-worker-description">{worker.description}</p>}
                    {worker.rejectionReason && <p className="admin-rejection-note">Previous rejection: {worker.rejectionReason}</p>}
                    <div className="admin-document-area"><strong>Verification documents</strong>
                        {!hasDocuments ? <p>No documents submitted yet.</p> : worker.verificationDocuments.map(doc => <button className="admin-document-button" key={doc._id} type="button" onClick={() => handleViewDocument(worker._id, doc._id)} disabled={openingDocumentId === doc._id}>{openingDocumentId === doc._id ? 'Opening…' : `View ${doc.documentType || 'document'} ↗`}</button>)}
                    </div>
                    {worker.verificationStatus === 'verified' ? <p className="admin-verified-note">✓ Worker already verified</p> : <div className="admin-verification-actions">
                        <label htmlFor={`reject-${worker._id}`}>Rejection reason (required to reject)</label>
                        <input id={`reject-${worker._id}`} type="text" placeholder="Explain why the documents are rejected" value={rejectionReasons[worker._id] || ''} onChange={event => setRejectionReasons(prev => ({...prev, [worker._id]: event.target.value}))} />
                        <div className="admin-action-row"><button type="button" onClick={() => handleVerification(worker._id, 'verified')} disabled={!hasDocuments || updatingId === worker._id}>{updatingId === worker._id ? 'Updating…' : 'Approve worker'}</button><button type="button" className="admin-danger-button" onClick={() => handleVerification(worker._id, 'rejected')} disabled={!hasDocuments || updatingId === worker._id}>Reject</button></div>
                        {!hasDocuments && <small>Actions become available after documents are submitted.</small>}
                    </div>}
                </article>;
            })}</div>}
        </main>
    );
}

export default AdminWorkers;
