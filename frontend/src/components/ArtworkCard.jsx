import React from 'react';
import './ArtworkCard.css';

const ArtworkCard = ({ artwork, onBuy, onLike, onView }) => {
    return (
        <div className="artwork-card" onClick={onView}>
            <div className="artwork-image">
                <img
                    src={artwork.imageUrl || 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600'}
                    alt={artwork.title}
                />
                <div className="artwork-badge">{artwork.artType}</div>
                <div className="artwork-likes-overlay">
                    ❤ {artwork.likesCount || 0}
                </div>
                {/* Hover overlay */}
                <div className="artwork-overlay">
                    <button className="artwork-overlay-btn" onClick={(e) => { e.stopPropagation(); onView(); }}>
                        View Details
                    </button>
                </div>
            </div>

            <div className="artwork-info">
                <h3>{artwork.title}</h3>
                {artwork.userName && (
                    <div className="artwork-artist">by <span>{artwork.userName}</span></div>
                )}
                <p>{artwork.description}</p>

                <div className="artwork-footer">
                    <span className="price">₹{artwork.price}</span>
                    <button
                        className="like-btn btn-secondary"
                        onClick={(e) => { e.stopPropagation(); onLike(artwork.id); }}
                        title="Like artwork"
                    >
                        ❤ Like
                    </button>
                    <button
                        className="buy-btn btn-primary"
                        onClick={(e) => { e.stopPropagation(); onBuy(artwork); }}
                    >
                        Buy Now
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ArtworkCard;
