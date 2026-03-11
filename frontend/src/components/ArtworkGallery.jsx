import React, { useEffect } from 'react';
import './ArtworkGallery.css';

const ArtworkGallery = ({ artwork, onClose, onBuy, onLike }) => {
    // Prevent scrolling when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    if (!artwork) return null;

    return (
        <div className="artwork-gallery-overlay" onClick={onClose}>
            <div className="artwork-gallery-content glass" onClick={(e) => e.stopPropagation()}>
                <button className="close-gallery" onClick={onClose}>&times;</button>

                <div className="gallery-layout">
                    <div className="gallery-image-container">
                        <img
                            src={artwork.imageUrl || 'https://via.placeholder.com/1200x800'}
                            alt={artwork.title}
                            className="gallery-main-image"
                        />
                    </div>

                    <div className="gallery-sidebar">
                        <div className="gallery-header">
                            <span className="gallery-art-type">{artwork.artType}</span>
                            <h1>{artwork.title}</h1>
                            <p className="artist-attribution">by <span>{artwork.userName}</span></p>
                        </div>

                        <div className="gallery-description">
                            <h3>About this piece</h3>
                            <p>{artwork.description}</p>
                        </div>

                        <div className="gallery-stats">
                            <div className="stat-item">
                                <span className="stat-icon">❤️</span>
                                <span className="stat-label">{artwork.likesCount || 0} Likes</span>
                            </div>
                        </div>

                        <div className="gallery-price-section">
                            <div className="price-tag">
                                <span className="currency">$</span>
                                <span className="amount">{artwork.price}</span>
                            </div>
                        </div>

                        <div className="gallery-actions">
                            <button className="btn-primary buy-now-btn" onClick={() => onBuy(artwork)}>
                                Buy Now
                            </button>
                            <button className="btn-secondary like-btn" onClick={() => onLike(artwork.id)}>
                                ❤️ Like
                            </button>
                        </div>

                        <div className="gallery-footer">
                            <p>Created on {new Date(artwork.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ArtworkGallery;
