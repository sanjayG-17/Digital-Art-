import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ArtworkCard from './components/ArtworkCard';
import RegisterForm from './components/RegisterForm';
import LoginForm from './components/LoginForm';
import UserDashboard from './components/UserDashboard';
import ArtistDashboard from './components/ArtistDashboard';
import ArtistProfile from './components/ArtistProfile';
import ArtworkGallery from './components/ArtworkGallery';
import CheckoutModal from './components/CheckoutModal';
import PaymentPage from './components/PaymentPage';
import Background from './components/Background';
import { artworkApi, artTypeApi, artistApi, orderApi } from './api/api';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [filteredArtworks, setFilteredArtworks] = useState([]);
  const [artTypes, setArtTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedArtType, setSelectedArtType] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [refreshDashboard, setRefreshDashboard] = useState(0);

  const [artists, setArtists] = useState([]);

  useEffect(() => {
    // Check for saved user in localStorage (simple session)
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    fetchData();

    const handleHashChange = () => setCurrentHash(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    // Filter logic
    let result = artworks;
    if (selectedArtType) {
      result = result.filter(art => art.artType === selectedArtType);
    }
    setFilteredArtworks(result);
  }, [artworks, selectedArtType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [artworksRes, artTypesRes, artistsRes] = await Promise.all([
        artworkApi.getAll(),
        artTypeApi.getAll(),
        artistApi.getAllProfiles()
      ]);
      setArtworks(artworksRes.data);
      setFilteredArtworks(artworksRes.data);
      setArtTypes(artTypesRes.data);
      setArtists(artistsRes.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to fetch data from backend. Showing demos.');

      const demoArtworks = [
        { id: 1, title: 'Ethereal Dreams', description: 'A journey through digital realms.', price: 299, artType: 'DIGITAL', imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800' },
        { id: 2, title: 'Cyber Pulse', description: 'The rhythm of the machine.', price: 450, artType: 'NFT', imageUrl: 'https://images.unsplash.com/photo-1634017835964-50576e52104e?w=800' },
        { id: 3, title: 'Neon Oasis', description: 'Peace in the digital storm.', price: 120, artType: 'SKETCH', imageUrl: 'https://images.unsplash.com/photo-1633167606207-d840b5070fc2?w=800' },
      ];
      setArtworks(demoArtworks);
      setFilteredArtworks(demoArtworks);
      setArtTypes(['DIGITAL', 'NFT', 'SKETCH', 'PAINTING']);
      setArtists([
        { id: 1, userName: 'John Doe', bio: 'Digital Artist', specialties: 'Sci-Fi, Cyberpunk' },
        { id: 2, userName: 'Jane Smith', bio: 'Traditional Painter', specialties: 'Oil, Acrylic' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      if (!searchKeyword.trim()) {
        const res = await artworkApi.getAll();
        setArtworks(res.data);
        return;
      }
      const res = await artworkApi.search(searchKeyword);
      setArtworks(res.data);
    } catch (err) {
      console.error("Search failed", err);
    }
  };

  const handleArtTypeClick = (type) => {
    if (selectedArtType === type) {
      setSelectedArtType(null); // Deselect
    } else {
      setSelectedArtType(type);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowLogin(false);
    // Don't auto-redirect if on a specific artist profile
    if (!window.location.hash.startsWith('#artist/')) {
      window.location.hash = '#dashboard';
    }
  };

  const handleBuyNow = (artwork) => {
    if (!user) {
      setShowLogin(true);
      return;
    }
    setSelectedArtwork(artwork);
    setShowCheckout(true);
  };

  const handleCheckoutSubmit = async (customerDetails) => {
    try {
      const res = await orderApi.create({
        artworkId: selectedArtwork.id,
        userId: user.id,
        ...customerDetails
      });
      setShowCheckout(false);
      setSelectedArtwork(null); // Clear this so the gallery modal doesn't flash open
      setCurrentOrderId(res.data.id);
      window.location.hash = `#payment/${res.data.id}`;
    } catch (err) {
      console.error('Order creation failed:', err);
      alert('Failed to initiate order. Please try again.');
    }
  };

  const handlePaymentComplete = () => {
    setCurrentOrderId(null);
    setSelectedArtwork(null);
    setRefreshDashboard(prev => prev + 1);
    window.location.hash = '#dashboard';
    setTimeout(() => alert('Payment successful! You can now download your artwork from the dashboard.'), 300);
  };

  const handleLike = async (id) => {
    try {
      await artworkApi.like(id);
      // Refresh artworks to show new like count
      const res = await artworkApi.getAll();
      setArtworks(res.data);
      // Update selected artwork if it's open
      if (selectedArtwork && selectedArtwork.id === id) {
        const updated = res.data.find(a => a.id === id);
        if (updated) setSelectedArtwork(updated);
      }
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const handleViewArtwork = async (artwork) => {
    setSelectedArtwork(artwork);
    try {
      const res = await artworkApi.recordView(artwork.id, user?.id);
      // Update artworks list with new view count
      const updatedArtworks = artworks.map(art =>
        art.id === artwork.id ? res.data : art
      );
      setArtworks(updatedArtworks);
      // Update selected artwork state to show new view count in modal
      setSelectedArtwork(res.data);
      // Trigger dashboard refresh to update "Reach (Views)"
      setRefreshDashboard(prev => prev + 1);
    } catch (err) {
      console.error('View record failed:', err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const handleRegisterSuccess = (userData) => {
    alert(`Registration successful! Welcome ${userData.name}`);
    handleLoginSuccess(userData);
    setShowRegister(false);
  };

  return (
    <div className="app">
      <Background />
      <Navbar
        user={user}
        onRegisterClick={() => setShowRegister(true)}
        onLoginClick={() => setShowLogin(true)}
        onLogout={handleLogout}
      />
      {showRegister && (
        <RegisterForm
          onClose={() => setShowRegister(false)}
          onRegisterSuccess={handleRegisterSuccess}
        />
      )}
      {showLogin && (
        <LoginForm
          onClose={() => setShowLogin(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {user && currentHash === '#dashboard' ? (
        <div className="dashboard-view">
          {user.role === 'ARTIST' ?
            <ArtistDashboard
              user={user}
              onViewArtwork={handleViewArtwork}
              refreshTrigger={refreshDashboard}
            /> :
            <UserDashboard user={user} refreshTrigger={refreshDashboard} />
          }
        </div>
      ) : currentHash.startsWith('#artist/') ? (
        <ArtistProfile
          userId={currentHash.split('/')[1]}
          currentUser={user}
          onLoginClick={() => setShowLogin(true)}
        />
      ) : currentHash.startsWith('#payment/') ? (
        <PaymentPage
          orderId={currentHash.split('/')[1]}
          onPaymentComplete={handlePaymentComplete}
          onCancel={() => window.location.hash = '#artworks'}
        />
      ) : (
        <>
          {/* Animated 3D background */}
          <div className="grid-overlay" />

          <Hero
            onExplore={() => document.getElementById('artworks')?.scrollIntoView({ behavior: 'smooth' })}
            onMeetArtists={() => document.getElementById('artists')?.scrollIntoView({ behavior: 'smooth' })}
          />

          <main className="container main-content" id="artworks">
            <div className="section-header">
              <div className="section-label">✦ Gallery</div>
              <h2>Trending <span className="gradient-text">Artworks</span></h2>
              <p style={{ maxWidth: '480px', margin: '0 auto 2rem', fontSize: '1rem' }}>Discover breathtaking digital creations by independent artists from around the world.</p>

              {/* Search bar */}
              <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', maxWidth: '440px', margin: '0 auto 1.25rem' }}>
                <input
                  type="text"
                  placeholder="Search artworks..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  style={{ flex: 1, padding: '0.75rem 1.1rem', borderRadius: 'var(--radius-full)' }}
                />
                <button type="submit" className="btn-primary" style={{ padding: '0.75rem 1.3rem', borderRadius: 'var(--radius-full)' }}>Search</button>
              </form>

              {/* Art type filter pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                <span
                  onClick={() => { setSelectedArtType(null); setFilteredArtworks(artworks); }}
                  style={{
                    padding: '0.35rem 0.9rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem',
                    cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s',
                    background: !selectedArtType ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${!selectedArtType ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.1)'}`,
                    color: !selectedArtType ? 'var(--primary-accent)' : 'var(--text-secondary)'
                  }}
                >All</span>
                {artTypes.map((type, index) => (
                  <span
                    key={index}
                    onClick={() => handleArtTypeClick(type)}
                    style={{
                      padding: '0.35rem 0.9rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem',
                      cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s',
                      background: selectedArtType === type ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${selectedArtType === type ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.1)'}`,
                      color: selectedArtType === type ? 'var(--primary-accent)' : 'var(--text-secondary)'
                    }}
                  >{type}</span>
                ))}
              </div>
            </div>

            {error && <div className="error-notice">{error}</div>}

            <div className="artwork-grid">
              {filteredArtworks.map(artwork => (
                <ArtworkCard
                  key={artwork.id}
                  artwork={artwork}
                  onBuy={handleBuyNow}
                  onLike={handleLike}
                  onView={() => handleViewArtwork(artwork)}
                />
              ))}
            </div>

            {/* Artists section */}
            <div id="artists" className="section-header" style={{ marginTop: '90px' }}>
              <div className="section-label">✦ Creators</div>
              <h2>Featured <span className="gradient-text">Artists</span></h2>
              <p>Meet the creative minds behind these extraordinary works.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem', marginTop: '2rem', marginBottom: '4rem' }}>
              {artists.map(artist => (
                <div
                  key={artist.id}
                  className="glass"
                  onClick={() => window.location.hash = `#artist/${artist.userId}`}
                  style={{
                    padding: '2rem', textAlign: 'center', cursor: 'pointer',
                    borderRadius: 'var(--radius-lg)', transition: 'all 0.3s ease',
                    position: 'relative', overflow: 'hidden'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = 'rgba(129,140,248,0.4)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = ''; }}
                >
                  {/* Avatar */}
                  <div style={{
                    width: '72px', height: '72px',
                    background: 'linear-gradient(135deg, var(--accent-glow), var(--accent-violet))',
                    borderRadius: '50%', margin: '0 auto 1rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.8rem', fontWeight: 800, color: '#fff',
                    boxShadow: '0 8px 24px rgba(99,102,241,0.35)'
                  }}>
                    {artist.userName.charAt(0).toUpperCase()}
                  </div>
                  <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1.05rem' }}>{artist.userName}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{artist.bio}</p>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {artist.specialties && artist.specialties.split(',').slice(0, 3).map((s, i) => (
                      <span key={i} style={{
                        padding: '0.25rem 0.65rem',
                        background: 'rgba(99,102,241,0.1)',
                        border: '1px solid rgba(99,102,241,0.2)',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.7rem', color: 'var(--primary-accent)', fontWeight: 600
                      }}>{s.trim()}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </main>
        </>
      )}

      <footer className="footer">
        <div className="container">
          <div className="footer-brand">Digital<span style={{ fontStyle: 'normal' }}>Art</span></div>
          <p>© {new Date().getFullYear()} DigitalArt Marketplace. All rights reserved.</p>
        </div>
      </footer>

      {selectedArtwork && !showCheckout && (
        <ArtworkGallery
          artwork={selectedArtwork}
          onClose={() => setSelectedArtwork(null)}
          onBuy={handleBuyNow}
          onLike={handleLike}
        />
      )}

      {showCheckout && (
        <CheckoutModal
          artwork={selectedArtwork}
          user={user}
          onSubmit={handleCheckoutSubmit}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
}

export default App;
