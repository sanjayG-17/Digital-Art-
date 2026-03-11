import React from 'react';
import './Hero.css';

const Hero = ({ onExplore, onMeetArtists }) => {
    return (
        <section className="hero">
            {/* Decorative floating shapes */}
            <div className="hero-shape hero-shape-1" />
            <div className="hero-shape hero-shape-2" />

            <div className="container hero-content fade-in">
                {/* Live badge */}
                <div className="hero-badge">
                    <span></span>
                    Premium Digital Art Marketplace
                </div>

                <h1>
                    Discover &amp; Collect<br />
                    <span className="gradient-text">Extraordinary</span> Art
                </h1>

                <p>
                    Connect with the world's most talented digital artists.
                    Browse unique original artworks and commission custom creations
                    crafted just for you.
                </p>

                <div className="hero-btns">
                    <button className="btn-primary" onClick={onExplore}>
                        ✦ Explore Artworks
                    </button>
                    <button className="btn-secondary" onClick={onMeetArtists}>
                        Meet Artists
                    </button>
                </div>

                <div className="hero-stats">
                    <div className="hero-stat">
                        <div className="stat-number">500+</div>
                        <div className="stat-label">Artworks</div>
                    </div>
                    <div className="hero-stat">
                        <div className="stat-number">120+</div>
                        <div className="stat-label">Artists</div>
                    </div>
                    <div className="hero-stat">
                        <div className="stat-number">2K+</div>
                        <div className="stat-label">Happy Collectors</div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
