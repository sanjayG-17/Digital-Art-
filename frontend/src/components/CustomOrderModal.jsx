import React, { useState, useEffect } from 'react';
import { customRequestApi, artTypeApi } from '../api/api';
import './AddArtworkModal.css'; // Reusing modal styles

const CustomOrderModal = ({ artist, user, onClose }) => {
    const [formData, setFormData] = useState({
        description: '',
        budget: '',
        artType: '',
        artistId: artist.userId,
        userId: user.id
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
                setArtTypes(['DIGITAL_ART', 'TRADITIONAL_ART', 'AI_GENERATED', 'NFT', 'PAINTING', 'SKETCH']);
            }
        };
        fetchArtTypes();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'budget' ? parseFloat(value) || '' : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await customRequestApi.create(formData);
            alert('Custom request submitted! The artist will review it soon.');
            onClose();
        } catch (err) {
            console.error('Request failed:', err);
            setError('Failed to submit request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content add-artwork-modal">
                <button className="close-btn" onClick={onClose}>&times;</button>
                <h2>Request <span>Custom Art</span></h2>
                <p className="modal-subtitle">Work with <strong>{artist.userName}</strong> on a unique piece.</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Art Type</label>
                        <select name="artType" value={formData.artType} onChange={handleChange} required>
                            {artTypes.map(type => (
                                <option key={type} value={type}>{type.replace(/_/g, ' ')}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Order Details</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe what you want the artist to create... (style, dimensions, theme)"
                            required
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label>Your Budget ($)</label>
                        <input
                            type="number"
                            name="budget"
                            value={formData.budget}
                            onChange={handleChange}
                            placeholder="0.00"
                            min="1"
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Send Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CustomOrderModal;
