import React from 'react';
import './Navbar.css';

const Navbar = ({ onRegisterClick, onLoginClick, onLogout, user }) => {
    return (
        <nav className="navbar glass">
            <div className="container nav-content">
                <div className="logo" style={{ cursor: 'pointer' }} onClick={() => window.location.href = '/'}>
                    Digital<span>Art</span>
                </div>
                <ul className="nav-links">
                    <li><a href="#artworks">Artworks</a></li>
                    <li><a href="#artists">Artists</a></li>
                    {user && <li><a href="#dashboard">My Dashboard</a></li>}
                </ul>
                <div className="nav-actions">
                    {user ? (
                        <>
                            <span className="user-welcome">Hi, {user.name}</span>
                            <button className="btn-secondary" onClick={onLogout}>Logout</button>
                        </>
                    ) : (
                        <>
                            <button className="btn-secondary" onClick={onLoginClick}>Login</button>
                            <button className="btn-primary" onClick={onRegisterClick}>Register</button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
