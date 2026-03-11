import React, { useState } from 'react';

const CheckoutModal = ({ artwork, user, onSubmit, onClose }) => {
    const [formData, setFormData] = useState({
        customerName: user?.name || '',
        customerEmail: user?.email || '',
        customerAddress: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 1000, padding: '20px'
        }}>
            <div className="modal-content glass" style={{
                maxWidth: '500px', width: '100%', padding: '30px',
                borderRadius: '15px', color: '#fff', border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <h2 style={{ marginBottom: '10px' }}>Checkout: <span>{artwork.title}</span></h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>Please provide your details to proceed with the purchase.</p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '5px' }}>Full Name</label>
                        <input
                            type="text"
                            name="customerName"
                            value={formData.customerName}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                        />
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '5px' }}>Email Address</label>
                        <input
                            type="email"
                            name="customerEmail"
                            value={formData.customerEmail}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                        />
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '5px' }}>Delivery Address (for digital receipt)</label>
                        <textarea
                            name="customerAddress"
                            value={formData.customerAddress}
                            onChange={handleChange}
                            required
                            rows="3"
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                        ></textarea>
                    </div>

                    <div style={{ marginTop: '10px', fontSize: '1.2rem', fontWeight: 'bold' }}>
                        Total: <span style={{ color: 'var(--primary-accent)' }}>${artwork.price}</span>
                    </div>

                    <div className="modal-actions" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, padding: '12px' }}>Cancel</button>
                        <button type="submit" className="btn-primary" style={{ flex: 2, padding: '12px' }}>Proceed to Payment</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckoutModal;
