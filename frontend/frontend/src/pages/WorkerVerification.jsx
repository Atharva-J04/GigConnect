import { useEffect, useState } from 'react';
import api from '../services/api';

function WorkerVerification() {
    const [statusData, setStatusData] = useState(null);
    const [documentType, setDocumentType] = useState('Aadhaar Card');
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');

    const fetchStatus = async () => {
        try {
            setLoading(true);
            const response = await api.get('/verification/my-status');
            setStatusData(response.data);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Could not load verification status.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            setSelectedFile(null);
            return;
        }

        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png'
        ];

        if (!allowedTypes.includes(file.type)) {
            setMessage('Only PDF, JPG, JPEG and PNG files are allowed.');
            event.target.value = '';
            setSelectedFile(null);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage('File size must be 5 MB or less.');
            event.target.value = '';
            setSelectedFile(null);
            return;
        }

        setMessage('');
        setSelectedFile(file);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!selectedFile) {
            setMessage('Please select a document first.');
            return;
        }

        const formData = new FormData();
        formData.append('documentType', documentType);
        formData.append('document', selectedFile);

        try {
            setUploading(true);
            setMessage('');

            const response = await api.post(
                '/verification/submit',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            setMessage(response.data.message);
            setSelectedFile(null);
            event.target.reset();
            setDocumentType('Aadhaar Card');
            await fetchStatus();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Document upload failed. Please try again.'
            );
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return <p>Loading verification details...</p>;
    }

    const status = statusData?.verificationStatus || 'pending';
    const documents = statusData?.verificationDocuments || [];

    return (
        <div>
            <h1>Worker Verification</h1>

            <h3>
                Current Status: {status.toUpperCase()}
            </h3>

            {status === 'verified' && (
                <p>Your worker profile has been verified.</p>
            )}

            {status === 'pending' && (
                <p>Your submitted documents are waiting for admin review.</p>
            )}

            {status === 'rejected' && (
                <div>
                    <p>Your verification was rejected.</p>
                    <p>
                        <strong>Reason:</strong>{' '}
                        {statusData?.rejectionReason || 'No reason provided.'}
                    </p>
                    <p>You can upload a corrected document below.</p>
                </div>
            )}

            {message && <p role="status">{message}</p>}

            <hr />

            <h2>Submitted Documents</h2>

            {documents.length === 0 ? (
                <p>No documents uploaded yet.</p>
            ) : (
                <ul>
                    {documents.map((document) => (
                        <li key={document._id}>
                            {document.documentType} — Uploaded on{' '}
                            {new Date(document.uploadedAt).toLocaleDateString()}
                        </li>
                    ))}
                </ul>
            )}

            {status !== 'verified' && (
                <>
                    <hr />
                    <h2>Upload Verification Document</h2>

                    <form onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="documentType">
                                Document type
                            </label>
                            <br />
                            <select
                                id="documentType"
                                value={documentType}
                                onChange={(event) =>
                                    setDocumentType(event.target.value)
                                }
                            >
                                <option value="Aadhaar Card">Aadhaar Card</option>
                                <option value="PAN Card">PAN Card</option>
                                <option value="Driving License">Driving License</option>
                                <option value="Voter ID">Voter ID</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <br />

                        <div>
                            <label htmlFor="verificationDocument">
                                Select file (PDF, JPG or PNG; maximum 5 MB)
                            </label>
                            <br />
                            <input
                                id="verificationDocument"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                            />
                        </div>

                        {selectedFile && (
                            <p>Selected: {selectedFile.name}</p>
                        )}

                        <button type="submit" disabled={uploading}>
                            {uploading ? 'Uploading...' : 'Upload Document'}
                        </button>
                    </form>
                </>
            )}
        </div>
    );
}

export default WorkerVerification;
