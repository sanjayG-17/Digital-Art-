import React, { useState, useEffect } from 'react';
import { artworkApi, artTypeApi } from '../api/api';
import './AddArtworkModal.css';

const AddArtworkModal = ({ user, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        imageUrl: '',
        artType: '',
        userId: user ? user.id : null
    });
    const [artTypes, setArtTypes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchArtTypes = async () => {
            try {
                const res = await artTypeApi.getAll();
                setArtTypes(res.data);
                if (res.data.length > 0) {
                    setFormData(prev => ({ ...prev, artType: res.data[0] }));
                }
            } catch (err) {
                console.error('Error fetching art types:', err);
                // Fallback types
                setArtTypes(['DIGITAL_ART', 'TRADITIONAL_ART', 'AI_GENERATED', 'NFT', 'PAINTING', 'SKETCH']);
            }
        };
        fetchArtTypes();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'price' ? parseFloat(value) || '' : value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit for base64
                setError('File too large. Please select an image under 2MB.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, imageUrl: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.imageUrl) {
            setError('Please select an artwork photo.');
            return;
        }
        setLoading(true);
        setError(null);
        try {
            await artworkApi.create(formData);
            onSuccess();
            onClose();
        } catch (err) {
            console.error('Error creating artwork:', err);
            setError(err.response?.data?.message || 'Failed to add artwork. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content add-artwork-modal">
                <button className="close-btn" onClick={onClose}>&times;</button>
                <h2>Add New <span>Artwork</span></h2>
                <p className="modal-subtitle">Share your creativity with the world.</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Artwork Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Neon Horizon"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Tell the story behind this piece..."
                            required
                        ></textarea>
                    </div>

                    <div className="form-row">
                        <div className="form-group half">
                            <label>Price ($)</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="0.00"
                                step="0.01"
                                min="0"
                                required
                            />
                        </div>
                        <div className="form-group half">
                            <label>Art Type</label>
                            <select name="artType" value={formData.artType} onChange={handleChange} required>
                                {artTypes.map(type => (
                                    <option key={type} value={type}>{type.replace(/_/g, ' ')}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Upload Artwork Photo</label>
                        <div className="file-input-wrapper">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                id="file-upload"
                                className="hidden-file-input"
                            />
                            <label htmlFor="file-upload" className="file-input-label">
                                {formData.imageUrl ? 'Change Photo' : 'Choose from Device'}
                            </label>
                        </div>

                        {formData.imageUrl && (
                            <div className="image-preview">
                                <img src={formData.imageUrl} alt="Preview" />
                            </div>
                        )}
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Publish Artwork'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddArtworkModal;
