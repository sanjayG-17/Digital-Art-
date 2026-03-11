import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './ChatSection.css';

const ChatSection = ({ requestId, currentUser, otherUser }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 5000); // Poll for new messages
        return () => clearInterval(interval);
    }, [requestId]);

    useEffect(scrollToBottom, [messages]);

    const fetchMessages = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api'}/chat/${requestId}`);
            setMessages(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch messages:', err);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const messageData = {
            senderId: currentUser.id,
            receiverId: otherUser.id,
            content: newMessage,
            customRequestId: requestId
        };

        try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api'}/chat`, messageData);
            setNewMessage('');
            fetchMessages();
        } catch (err) {
            console.error('Failed to send message:', err);
        }
    };

    if (loading) return <div className="chat-loading">Loading chat...</div>;

    return (
        <div className="chat-section glass">
            <div className="chat-header">
                <h3>Chat with <span>{otherUser.name || otherUser.userName}</span></h3>
            </div>
            <div className="chat-messages">
                {messages.map((msg, index) => (
                    <div key={index} className={`message ${msg.senderId === currentUser.id ? 'sent' : 'received'}`}>
                        <div className="message-content">
                            {msg.content}
                            <span className="timestamp">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form className="chat-input" onSubmit={handleSend}>
                <button type="submit" className="btn-primary">Send</button>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                />
            </form>
        </div>
    );
};

export default ChatSection;
