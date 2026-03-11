import React, { useState, useEffect } from 'react';
import { dashboardApi, customRequestApi } from '../api/api';
import AddArtworkModal from './AddArtworkModal';
import ChatSection from './ChatSection';
import './Dashboard.css';

const ArtistDashboard = ({ user, onViewArtwork, refreshTrigger }) => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [activeChat, setActiveChat] = useState(null);
    const [selectedRequest, setSelectedRequest] = useState(null);

    useEffect(() => {
        fetchArtistData();
    }, [refreshTrigger]);

    const fetchArtistData = async () => {
        try {
            const res = await dashboardApi.getArtist(user.id);
            setDashboardData(res.data);
        } catch (err) {
            console.error('Error fetching artist dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (requestId, status, req) => {
        let reason = null;
        if (status === 'REJECTED') {
            reason = prompt('Please provide a reason for declining this request:');
            if (!reason) return; // Cancelled
        }

        try {
            await customRequestApi.updateStatus(requestId, status, reason);
            // Re-fetch to get updated list
            const res = await dashboardApi.getArtist(user.id);
            const updatedData = res.data;
            setDashboardData(updatedData);

            if (status === 'ACCEPTED' && req) {
                // Use the original req object (already in scope) — don't search pendingRequests
                // because the accepted request is no longer in pendingRequests after refresh
                setActiveChat({
                    requestId: requestId,
                    otherUser: { id: req.userId, name: req.userName || 'Collector' }
                });
            }
        } catch (err) {
            console.error('Failed to update status:', err);
            const errorMsg = err.response?.data?.message || err.message || 'Unknown error';
            alert(`Action failed: ${errorMsg}. Please ensure the backend is running and try again.`);
        }
    };

    if (loading) return <div className="container">Loading artist console...</div>;
    if (!dashboardData) return <div className="container">No dashboard data available.</div>;

    const { totalEarnings, activeOrdersCount, totalArtworks, totalLikes, totalViews, recentArtworks, pendingRequests } = dashboardData;

    return (
        <div className="dashboard container">
            {/* ... header ... */}
            <header className="dashboard-header">
                <div>
                    <h1>Artist Console: <span>{user.name}</span></h1>
                    <p>Manage your reach and responses.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowAddModal(true)}>+ Add Artwork</button>
            </header>

            {/* ... stats ... */}
            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Reach (Views)</h3>
                    <div className="stat-value">{totalViews}</div>
                    <p className="stat-label">Total artwork visibility</p>
                </div>
                <div className="stat-card">
                    <h3>Engagement (Likes)</h3>
                    <div className="stat-value">{totalLikes}</div>
                    <p className="stat-label">Fan appreciation</p>
                </div>
                <div className="stat-card">
                    <h3>Revenue (Sales)</h3>
                    <div className="stat-value">${totalEarnings.toFixed(2)}</div>
                    <p className="stat-label">Total earnings to date</p>
                </div>
                <div className="stat-card">
                    <h3>Active Orders</h3>
                    <div className="stat-value">{activeOrdersCount}</div>
                    <p className="stat-label">Work in progress</p>
                </div>
            </div>

            {/* ... artworks table ... */}
            <section className="dashboard-section">
                <h2>My Artworks & Analytics</h2>
                <div className="artworks-mini-grid">
                    {recentArtworks.map(art => (
                        <div key={art.id} className="artwork-mini-card">
                            <img src={art.imageUrl} alt={art.title} onClick={() => onViewArtwork(art)} style={{ cursor: 'pointer' }} />
                            <div className="artwork-mini-info">
                                <h4>{art.title}</h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '10px' }}>
                                        {art.artType}
                                    </span>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--primary-accent)' }}>
                                        ${art.price}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--glass-border)', paddingTop: '8px', marginTop: '4px' }}>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Views</div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{art.viewCount || 0}</div>
                                    </div>
                                    <div style={{ width: '1px', background: 'var(--glass-border)' }}></div>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Likes</div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{art.likesCount || 0}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {recentArtworks.length === 0 && <p className="text-center" style={{ gridColumn: '1 / -1' }}>No artworks found.</p>}
                </div>
            </section>

            <section className="dashboard-section">
                <h2>Custom Requests & Orders</h2>
                <div className="requests-list">
                    {pendingRequests.map(req => (
                        <div key={req.id} className={`request-card glass ${req.status.toLowerCase()}`}>
                            <div className="request-header" onClick={() => setSelectedRequest(req)} style={{ cursor: 'pointer' }}>
                                <h3>#{req.id} - Budget: ${req.budget}</h3>
                                <span className={`status-badge ${req.status.toLowerCase()}`}>{req.status}</span>
                            </div>
                            <p className="request-desc">{req.description}</p>
                            <div className="request-actions">
                                {req.status === 'OPEN' ? (
                                    <>
                                        <button className="btn-primary" onClick={() => handleStatusUpdate(req.id, 'ACCEPTED', req)}>Accept</button>
                                        <button className="btn-secondary" onClick={() => handleStatusUpdate(req.id, 'REJECTED', req)}>Decline</button>
                                    </>
                                ) : (
                                    <button
                                        className="btn-primary"
                                        onClick={() => setActiveChat({
                                            requestId: req.id,
                                            otherUser: { id: req.userId, name: req.userName || 'Collector' }
                                        })}
                                    >
                                        Chat with Collector
                                    </button>
                                )}
                                <button className="btn-small" onClick={() => setSelectedRequest(req)}>View Details</button>
                            </div>
                        </div>
                    ))}
                    {pendingRequests.length === 0 && <p className="text-center">No custom requests found.</p>}
                </div>
            </section>

            {/* Request Details Modal */}
            {selectedRequest && (
                <div className="modal-overlay">
                    <div className="modal-content glass" style={{ maxWidth: '600px', padding: '30px' }}>
                        <button className="close-btn" onClick={() => setSelectedRequest(null)}>&times;</button>
                        <h2 style={{ marginBottom: '20px' }}>Request <span>Details</span></h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                            <div className="detail-row" style={{ margin: 0 }}>
                                <strong>Request ID:</strong> #{selectedRequest.id}
                            </div>
                            <div className="detail-row" style={{ margin: 0 }}>
                                <strong>Budget:</strong> <span style={{ color: 'var(--primary-accent)', fontWeight: 'bold' }}>${selectedRequest.budget}</span>
                            </div>
                            <div className="detail-row" style={{ margin: 0 }}>
                                <strong>Client:</strong> {selectedRequest.userName || 'Collector'}
                            </div>
                            <div className="detail-row" style={{ margin: 0 }}>
                                <strong>Status:</strong> <span className={`status-badge ${selectedRequest.status.toLowerCase()}`}>{selectedRequest.status}</span>
                            </div>
                        </div>

                        <div className="detail-row" style={{ flexDirection: 'column', alignItems: 'flex-start', margin: 0 }}>
                            <strong style={{ marginBottom: '8px' }}>Description:</strong>
                            <p style={{ width: '100%', background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', lineHeight: '1.6', fontSize: '0.95rem' }}>
                                {selectedRequest.description}
                            </p>
                        </div>

                        <div className="modal-footer" style={{ marginTop: '30px', display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                            {selectedRequest.status === 'OPEN' ? (
                                <>
                                    <button className="btn-secondary" onClick={() => { handleStatusUpdate(selectedRequest.id, 'REJECTED', selectedRequest); setSelectedRequest(null); }}>Decline</button>
                                    <button className="btn-primary" onClick={() => { handleStatusUpdate(selectedRequest.id, 'ACCEPTED', selectedRequest); setSelectedRequest(null); }}>Accept Request</button>
                                </>
                            ) : selectedRequest.status === 'ACCEPTED' ? (
                                <button
                                    className="btn-primary"
                                    onClick={() => {
                                        setSelectedRequest(null);
                                        setActiveChat({
                                            requestId: selectedRequest.id,
                                            otherUser: { id: selectedRequest.userId, name: selectedRequest.userName || 'Collector' }
                                        });
                                    }}
                                >
                                    Chat with Collector
                                </button>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}

            {showAddModal && (
                <AddArtworkModal
                    user={user}
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => {
                        fetchArtistData();
                        alert('Artwork added successfully!');
                    }}
                />
            )}

            {activeChat && (
                <div className="dashboard-chat-overlay">
                    <div className="chat-modal">
                        <button className="close-btn" onClick={() => setActiveChat(null)}>&times;</button>
                        <ChatSection
                            requestId={activeChat.requestId}
                            currentUser={user}
                            otherUser={activeChat.otherUser}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ArtistDashboard;
