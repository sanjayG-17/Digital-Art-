import React, { useState, useEffect } from 'react';
import { orderApi, paymentApi } from '../api/api';

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (document.getElementById('razorpay-script')) {
            resolve(true);
            return;
        }
        const script = document.createElement('script');
        script.id = 'razorpay-script';
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const PaymentPage = ({ orderId, onPaymentComplete, onCancel }) => {
    const [order, setOrder] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const numericOrderId = parseInt(orderId, 10);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await orderApi.getById(numericOrderId);
                setOrder(res.data);
            } catch (err) {
                console.error('Failed to fetch order', err);
                setError('Could not load order details. Please go back and try again.');
            }
        };
        if (numericOrderId) fetchOrder();
    }, [numericOrderId]);

    const handlePayment = async () => {
        setProcessing(true);
        setError(null);

        try {
            // Step 1: Load Razorpay checkout script
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                throw new Error('Failed to load Razorpay checkout. Check your internet connection.');
            }

            // Step 2: Create Razorpay order via our backend
            const { data: rzpOrder } = await paymentApi.createOrder({
                orderId: numericOrderId,
                currency: 'INR'
            });

            // Step 3: Open Razorpay checkout popup
            const options = {
                key: rzpOrder.keyId,
                amount: rzpOrder.amount,
                currency: rzpOrder.currency,
                name: 'DigitalArt Marketplace',
                description: `Purchase: ${rzpOrder.artworkTitle}`,
                order_id: rzpOrder.razorpayOrderId,
                prefill: {
                    name: rzpOrder.customerName,
                    email: rzpOrder.customerEmail,
                },
                theme: {
                    color: '#6366f1',
                },
                handler: async (response) => {
                    // Step 4: Verify payment signature with our backend
                    try {
                        await paymentApi.verifyPayment({
                            internalOrderId: rzpOrder.internalOrderId,
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                        });
                        setSuccess(true);
                        setProcessing(false);
                        // Redirect to dashboard after 2 seconds
                        setTimeout(() => {
                            onPaymentComplete();
                        }, 2000);
                    } catch (verifyErr) {
                        console.error('Payment verification failed:', verifyErr);
                        setError('Payment verification failed. Please contact support with your payment ID: ' + response.razorpay_payment_id);
                        setProcessing(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        setProcessing(false);
                        setError('Payment was cancelled. You can try again.');
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (response) => {
                setError(`Payment failed: ${response.error.description}`);
                setProcessing(false);
            });
            rzp.open();

        } catch (err) {
            console.error('Payment failed', err);
            const msg = err.response?.data?.message || err.message || 'Payment failed. Please try again.';
            setError(msg);
            setProcessing(false);
        }
    };

    if (!order && !error) {
        return (
            <div className="container" style={{ color: '#fff', textAlign: 'center', padding: '100px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '20px' }}>⏳</div>
                Loading payment details...
            </div>
        );
    }

    if (error && !order) {
        return (
            <div className="container" style={{ color: '#fff', textAlign: 'center', padding: '100px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '20px', color: '#ef4444' }}>⚠️</div>
                <p style={{ color: '#ef4444', marginBottom: '20px' }}>{error}</p>
                <button className="btn-secondary" onClick={onCancel}>Go Back</button>
            </div>
        );
    }

    if (success) {
        return (
            <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="glass" style={{ maxWidth: '500px', width: '100%', padding: '50px', borderRadius: '20px', textAlign: 'center', color: '#fff' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '20px' }}>✅</div>
                    <h2 style={{ marginBottom: '10px', color: '#22c55e' }}>Payment Successful!</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '10px' }}>
                        Your artwork <strong style={{ color: '#fff' }}>{order?.artworkTitle}</strong> has been purchased.
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Redirecting to your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ minHeight: '100vh', padding: '120px 20px 60px', overflowY: 'auto' }}>
            <div className="glass" style={{ maxWidth: '600px', margin: '0 auto', width: '100%', padding: '40px', borderRadius: '20px', textAlign: 'center', color: '#fff' }}>
                <h1 style={{ marginBottom: '8px' }}>Secure <span>Payment</span></h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '0.9rem' }}>
                    Powered by Razorpay — UPI, Card, Netbanking & Wallets
                </p>

                {/* Order Summary */}
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '15px', marginBottom: '30px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Artwork:</span>
                        <span style={{ fontWeight: 'bold' }}>{order?.artworkTitle}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Customer:</span>
                        <span style={{ fontWeight: 'bold' }}>{order?.customerName}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Email:</span>
                        <span>{order?.customerEmail}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px', marginTop: '10px', fontSize: '1.2rem' }}>
                        <span>Total Amount:</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--primary-accent)' }}>₹{order?.price}</span>
                    </div>
                </div>

                {/* Payment Methods Info */}
                <div style={{ marginBottom: '24px', padding: '12px', background: 'rgba(99,102,241,0.1)', borderRadius: '10px', border: '1px solid rgba(99,102,241,0.3)' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '8px' }}>
                        Accepted payment methods:
                    </p>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {['💳 Credit/Debit Card', '📱 UPI', '🏦 Netbanking', '👛 Wallets'].map(m => (
                            <span key={m} style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.08)', borderRadius: '20px', fontSize: '0.78rem' }}>{m}</span>
                        ))}
                    </div>
                </div>

                {/* Error message */}
                {error && (
                    <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '10px', padding: '12px', marginBottom: '20px', color: '#ef4444', fontSize: '0.9rem' }}>
                        ⚠️ {error}
                    </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '15px' }}>
                    <button
                        className="btn-secondary"
                        onClick={onCancel}
                        style={{ flex: 1, padding: '15px' }}
                        disabled={processing}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn-primary"
                        onClick={handlePayment}
                        style={{ flex: 2, padding: '15px', position: 'relative' }}
                        disabled={processing}
                    >
                        {processing ? (
                            <span>Opening Razorpay...</span>
                        ) : (
                            <span>🔒 Pay ₹{order?.price} Now</span>
                        )}
                    </button>
                </div>

                <p style={{ marginTop: '15px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    🛡️ Payments are secured by Razorpay with 256-bit SSL encryption
                </p>
            </div>
        </div>
    );
};

export default PaymentPage;
