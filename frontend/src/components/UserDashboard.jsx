import React, { useState, useEffect } from 'react';
import { dashboardApi } from '../api/api';
import ChatSection from './ChatSection';
import './Dashboard.css';

const UserDashboard = ({ user, refreshTrigger }) => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeChat, setActiveChat] = useState(null); // { requestId, artistId, artistName }

    useEffect(() => {
        fetchDashboardData();
    }, [refreshTrigger]);

    const fetchDashboardData = async () => {
        try {
            const res = await dashboardApi.getUser(user.id);
            setDashboardData(res.data);
        } catch (err) {
            console.error('Error fetching user dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };


    const getProgress = (status) => {
        switch (status) {
            case 'PENDING': return 25;
            case 'COMPLETED': return 100;
            case 'CANCELLED': return 0;
            case 'OPEN': return 10;
            case 'ACCEPTED': return 50;
            case 'REJECTED': return 0;
            default: return 0;
        }
    };

    if (loading) return <div className="container">Loading dashboard...</div>;
    if (!dashboardData) return <div className="container">No dashboard data available.</div>;

    const { orders, customRequests, totalSpent, activeOrdersCount } = dashboardData;

    return (
        <div className="dashboard container">
            <header className="dashboard-header">
                <h1>Welcome, <span>{user.name}</span></h1>
                <p>Track your orders and requests.</p>
            </header>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Spent</h3>
                    <div className="stat-value">${totalSpent.toFixed(2)}</div>
                </div>
                <div className="stat-card">
                    <h3>Active Orders</h3>
                    <div className="stat-value">{activeOrdersCount}</div>
                </div>
            </div>

            <section className="dashboard-section">
                <h2>My Orders</h2>
                <div className="table-container">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Artwork</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Progress</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>{order.artworkTitle}</td>
                                    <td>${order.price}</td>
                                    <td><span className={`status-badge ${order.status.toLowerCase()}`}>{order.status}</span></td>
                                    <td>
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{ width: `${getProgress(order.status)}%` }}></div>
                                        </div>
                                        {order.status === 'COMPLETED' && (
                                            <a
                                                href={`/api/artworks/${order.artworkId}/download`}
                                                download
                                                className="btn-small btn-primary"
                                                style={{ display: 'inline-block', marginTop: '10px', textDecoration: 'none', padding: '5px 10px', fontSize: '0.75rem' }}
                                            >
                                                ⬇ Download Art
                                            </a>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && <tr><td colSpan="5" className="text-center">No orders found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="dashboard-section">
                <h2>Custom Requests</h2>
                <div className="table-container">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Request ID</th>
                                <th>Description</th>
                                <th>Budget</th>
                                <th>Status</th>
                                <th>Reason / Progress</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customRequests.map(req => (
                                <tr key={req.id}>
                                    <td>#{req.id}</td>
                                    <td className="text-truncate">{req.description}</td>
                                    <td>${req.budget}</td>
                                    <td><span className={`status-badge ${req.status.toLowerCase()}`}>{req.status}</span></td>
                                    <td>
                                        {req.status === 'REJECTED' ? (
                                            <span className="decline-reason" title={req.declineReason}>{req.declineReason || 'No reason provided'}</span>
                                        ) : (
                                            <div className="progress-bar">
                                                <div className="progress-fill" style={{ width: `${getProgress(req.status)}%` }}></div>
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        {req.status === 'ACCEPTED' && (
                                            <button
                                                className="btn-small btn-primary"
                                                onClick={() => setActiveChat({
                                                    requestId: req.id,
                                                    otherUser: { id: req.artistId, name: 'Artist' }
                                                })}
                                            >
                                                Chat
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {customRequests.length === 0 && <tr><td colSpan="5" className="text-center">No requests found.</td></tr>}
                        </tbody>
                    </table>
                </div>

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
            </section>
        </div>
    );
};

export default UserDashboard;
