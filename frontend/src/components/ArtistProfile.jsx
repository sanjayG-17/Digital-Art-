import React, { useState, useEffect } from 'react';
import { artistApi, artworkApi } from '../api/api';
import ArtworkCard from './ArtworkCard';
import CustomOrderModal from './CustomOrderModal';
import './ArtistProfile.css';

const ArtistProfile = ({ userId, currentUser, onLoginClick }) => {
    const [profile, setProfile] = useState(null);
    const [artworks, setArtworks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showOrderModal, setShowOrderModal] = useState(false);

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                setLoading(true);
                const [profileRes, artworksRes] = await Promise.all([
                    artistApi.getProfile(userId),
                    artworkApi.getByUser(userId)
                ]);
                setProfile(profileRes.data);
                setArtworks(artworksRes.data);
            } catch (err) {
                console.error('Error fetching artist profile:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfileData();
    }, [userId]);

    const handleBuyNow = async (artwork) => {
        if (!currentUser) {
            onLoginClick();
            return;
        }
        // Consistent with App.jsx buy logic
        alert('Purchase logic triggered for: ' + artwork.title);
    };

    if (loading) return <div className="loading">Loading Profile...</div>;
    if (!profile) return <div className="error">Artist profile not found.</div>;

    return (
        <div className="artist-profile container">
            <header className="profile-header glass">
                <div className="profile-info">
                    <div className="profile-avatar">
                        {profile.userName.charAt(0)}
                    </div>
                    <div className="profile-meta">
                        <h1>{profile.userName}</h1>
                        <p className="bio">{profile.bio}</p>
                        <div className="specialties">
                            {profile.specialties.split(',').map((s, i) => (
                                <span key={i} className="badge">{s.trim()}</span>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="profile-actions">
                    <button className="btn-primary" onClick={() => currentUser ? setShowOrderModal(true) : onLoginClick()}>
                        Request Custom Order
                    </button>
                    {profile.portfolioUrl && (
                        <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                            Visit Website
                        </a>
                    )}
                </div>
            </header>

            <section className="artist-portfolio">
                <h2>Artworks by <span>{profile.userName}</span></h2>
                <div className="artwork-grid">
                    {artworks.map(art => (
                        <ArtworkCard key={art.id} artwork={art} onBuy={handleBuyNow} />
                    ))}
                </div>
                {artworks.length === 0 && <p className="no-artwork">No artworks uploaded yet.</p>}
            </section>

            {showOrderModal && (
                <CustomOrderModal
                    artist={profile}
                    user={currentUser}
                    onClose={() => setShowOrderModal(false)}
                />
            )}
        </div>
    );
};

export default ArtistProfile;
