import React, { useEffect } from "react";
import Header from "./Header/Header";
import NewYearThreeCanvas from "../components/NewYearThreeCanvas";
import NeonGlassesIcon from "../components/NeonGlassesIcon";
import logo from "../assets/logo_header.png";
import bullSquatImg from "../assets/bull_4_squat.png";
import AOS from "aos";
import "aos/dist/aos.css";
import "./AboutPage.css";
import { Link } from "react-router-dom";
import { FaAward, FaTicket } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

export default function AboutPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    AOS.init({ duration: 800, once: false });
  }, []);

  return (
    <div className="about-page-wrapper">
      <Header />

      {/* 3D Festive Party Background */}
      <div className="about-canvas-bg">
        <NewYearThreeCanvas />
      </div>

      <main className="about-main-container">
        {/* Hero Section */}
        <section className="about-hero-section">
          <div className="container text-center">
            <div className="festive-badge" data-aos="zoom-in">
              <NeonGlassesIcon variant="cyan" size={32} />
              <span>Rooted in Madurai • Celebrating Together</span>
              <NeonGlassesIcon variant="pink" size={32} />
            </div>

            <h1 className="about-hero-title" data-aos="fade-up" data-aos-delay="100">
              About <span className="gold-shimmer-text">Chithirai Creations</span>
            </h1>

            <p className="about-hero-tagline" data-aos="fade-up" data-aos-delay="200">
              Transforming events into unforgettable cultural memories & empowering our local community.
            </p>

            <div className="about-brand-logo-card" data-aos="zoom-in" data-aos-delay="300">
              <img src={logo} alt="Chithirai Creations" className="about-main-logo" />
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="about-story-section">
          <div className="container">
            <div className="story-card" data-aos="fade-up">
              <div className="story-content">
                <div className="section-pill">
                  <IoSparkles /> Our Journey & Vision
                </div>
                <h2 className="story-heading">
                  More Than Just Events — We Create <span className="highlight-text">Joy & Heritage</span>
                </h2>
                <p className="story-text">
                  A group of dynamic influencers came together to create Chithirai Creations, a registered
                  events company. Their dream was to do more than just organize events; they aimed to bring
                  joy to people's lives while raising awareness about important issues.
                </p>
                <p className="story-text">
                  Through spirited sports competitions and engaging activities, they created a unique
                  atmosphere that tied participants back to the roots of Madurai's culture and heritage.
                  Moreover, Chithirai Creations provided an exceptional platform for emerging brands in
                  Madurai, offering them high visibility and a chance to connect with the local community.
                </p>
                <p className="story-text highlighted-quote">
                  "Their vision continues to inspire, fostering a positive environment where people can
                  celebrate and grow together, all while promoting a healthier society."
                </p>
              </div>

              <div className="story-festive-visual-box">
                <div style={{ display: "flex", justifyContent: "center", marginBottom: "12px" }}>
                  <img
                    src={bullSquatImg}
                    alt="Chithirai Creations Mascot"
                    style={{
                      width: "auto",
                      maxHeight: "270px",
                      display: "block",
                      filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.68)) drop-shadow(0 0 12px rgba(247, 208, 91, 0.25))",
                    }}
                  />
                </div>
                <h3>Celebrating Culture &amp; Community</h3>
                <p>Madurai • Digital Diwali Villa • Ready Ah Maame 2027</p>
                <div className="festive-tags-row">
                  <span className="f-tag">✨ Heritage</span>
                  <span className="f-tag">🎉 Joy</span>
                  <span className="f-tag">🤝 Unity</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="about-stats-section">
          <div className="container">
            <div className="stats-grid">
              <div className="stat-card" data-aos="fade-up" data-aos-delay="100">
                <div className="stat-icon-wrap">🏆</div>
                <div className="stat-number">6+</div>
                <div className="stat-label">Signature Events</div>
              </div>

              <div className="stat-card" data-aos="fade-up" data-aos-delay="200">
                <div className="stat-icon-wrap">🌟</div>
                <div className="stat-number">5700+</div>
                <div className="stat-label">Happy Attendees</div>
              </div>

              <div className="stat-card" data-aos="fade-up" data-aos-delay="300">
                <div className="stat-icon-wrap">⏳</div>
                <div className="stat-number">2+</div>
                <div className="stat-label">Years of Excellence</div>
              </div>

              <div className="stat-card" data-aos="fade-up" data-aos-delay="400">
                <div className="stat-icon-wrap">❤️</div>
                <div className="stat-number">100%</div>
                <div className="stat-label">Satisfaction Rate</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features / What Makes Us Special */}
        <section className="about-features-section">
          <div className="container">
            <div className="text-center mb-5">
              <div className="section-pill" data-aos="fade-down">
                <FaAward /> What Sets Us Apart
              </div>
              <h2 className="section-title" data-aos="fade-up">
                What Makes Us <span className="gold-shimmer-text">Special</span>
              </h2>
              <p className="section-subtitle" data-aos="fade-up" data-aos-delay="100">
                Committed to delivering rich experiences that honor tradition and empower community talent.
              </p>
            </div>

            <div className="features-grid">
              <div className="feature-item" data-aos="fade-up" data-aos-delay="100">
                <div className="feature-icon-box">🎭</div>
                <h3>Cultural Authenticity</h3>
                <p>Deep-rooted in Madurai's traditions and customs</p>
              </div>

              <div className="feature-item" data-aos="fade-up" data-aos-delay="200">
                <div className="feature-icon-box">🌟</div>
                <h3>Creative Excellence</h3>
                <p>Innovative event concepts with attention to detail</p>
              </div>

              <div className="feature-item" data-aos="fade-up" data-aos-delay="300">
                <div className="feature-icon-box">🤝</div>
                <h3>Community Focus</h3>
                <p>Events that bring people together and create bonds</p>
              </div>

              <div className="feature-item" data-aos="fade-up" data-aos-delay="400">
                <div className="feature-icon-box">💫</div>
                <h3>Memorable Experiences</h3>
                <p>Creating moments that attendees cherish forever</p>
              </div>
            </div>

            <div className="cta-action-box text-center mt-5" data-aos="zoom-in">
              <h3>Experience Our Upcoming &amp; Signature Events</h3>
              <p>
                Join <strong>Ready Ah Maame – Welcome 2027</strong> (31 Dec 2026, Madurai) or revisit{" "}
                <strong>Digital Diwali Palagaram Villa</strong> &amp; our past celebrations!
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                <Link to="/" className="diwali-cta-btn">
                  <FaTicket /> Explore Welcome 2027 Event
                </Link>
                <Link
                  to="/events"
                  className="diwali-cta-btn"
                  style={{
                    background: "rgba(247, 208, 91, 0.14)",
                    color: "#f7d05b",
                    border: "1.5px solid #f7d05b",
                  }}
                >
                  🎉 View Digital Diwali &amp; Events
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="about-footer py-4 text-center">
        <p className="m-0">© 2026 Chithirai Creations. All rights reserved.</p>
      </footer>
    </div>
  );
}
