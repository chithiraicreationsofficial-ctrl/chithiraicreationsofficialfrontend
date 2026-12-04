import React, { useEffect, useState } from "react";
import Header from "./Header/Header";
import NewYearThreeCanvas from "../components/NewYearThreeCanvas";
import AOS from "aos";
import "aos/dist/aos.css";
import "./EventsPage.css";
import { Link } from "react-router-dom";
import { FaCamera, FaTicket, FaVideo, FaAward } from "react-icons/fa6";
import DiyaIcon from "../components/DiyaIcon";

import img101 from "../assets/101.JPG";
import img102 from "../assets/102.JPG";
import img103 from "../assets/103.JPG";
import img104 from "../assets/104.JPG";
import svsLogo from "../assets/diwali/svs_title_sponsor_cropped.png";
import tamilMallsLogo from "../assets/tamil_shopping_malls.jpg";
import bullJumpingImg from "../assets/bull_5_jumping.png";

const galleryImages = [img101, img102, img103, img104];

export default function EventsPage() {
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    AOS.init({ duration: 800, once: false });
  }, []);

  const pastEventsList = [
    {
      badge: "DIWALI CONTEST • PRIZE DISTRIBUTION SOON",
      icon: <DiyaIcon size={36} />,
      sponsorMini: svsLogo,
      title: "Digital Diwali Palagaram Villa 2026",
      desc: "State-wide festive sweet & snack contest (31 Oct – 22 Nov 2026) with total prizes worth ₹1,00,000 across Reel & Photo categories plus ₹250 SVS Gift Hampers for Top 50 scorers.",
      tags: ["₹1,00,000 Prizes", "Reel & Photo Categories", "Top 50 SVS Hampers"],
    },
    {
      badge: "NEW YEAR VIBE • FAMILY CELEBRATION",
      icon: "🎉",
      title: "Ready Ah Maame New Year Party (2026)",
      desc: "Madurai's biggest 100% non-alcoholic New Year celebration featuring live VJ & DJ night, high-fun activities, neon glasses, and unlimited festive dining.",
      tags: ["VJ & DJ Night", "100% Non-Alcoholic", "High-Fun Activities"],
    },
    {
      badge: "CULINARY CHAMPIONSHIP",
      icon: "👑",
      title: "Maduraiyin Samayal Rani",
      desc: "Celebrated Madurai's home culinary queens at V.S Chellam Century Hall (24 May 2025) with renowned chef judges, cash prizes up to ₹50,000, and brand awards.",
      tags: ["Madurai Queens", "₹50,000 Prizes", "Media Coverage"],
    },
    {
      badge: "CULTURAL CELEBRATION",
      icon: "🪔",
      title: "Chithirai Thiruvizha Contest",
      desc: "A grand cultural extravaganza celebrating Madurai's iconic Chithirai festival with traditional attire, heritage contests, and community games.",
      tags: ["Madurai Heritage", "Cultural Fest"],
    },
    {
      badge: "SPORTS CHAMPIONSHIP",
      icon: "🏏",
      title: "Blackcaps Cricket Tournament Season 2",
      desc: "An adrenaline-pumping turf & field cricket championship bringing together top amateur teams across South Tamil Nadu with massive trophies and cash rewards.",
      tags: ["Season 2 Trophy", "Turf Cricket"],
    },
  ];

  return (
    <div className="events-page-wrapper">
      <Header />

      {/* 3D Festive Party Background */}
      <div className="events-canvas-bg">
        <NewYearThreeCanvas />
      </div>

      <main className="events-main-container">
        {/* 1. UPCOMING FLAGSHIP EVENT: Ready Ah Maame – Welcome 2027 */}
        <section className="live-event-banner-section">
          <div className="container">
            <div className="diwali-live-card" data-aos="zoom-in">
              <div
                className="live-badge-glow"
                style={{
                  background: "rgba(247, 208, 91, 0.16)",
                  borderColor: "#f7d05b",
                  color: "#ffe484",
                }}
              >
                <span
                  className="live-dot"
                  style={{ background: "#f7d05b", boxShadow: "0 0 8px #f7d05b" }}
                ></span>{" "}
                UPCOMING NEW YEAR VIBE PARTY • REGISTRATION OPEN SOON!
              </div>

              <div className="diwali-live-grid">
                <div className="diwali-live-info">
                  <div className="presented-sub">
                    <span>Chithirai Creations Presents</span>
                    <span className="dot-sep">•</span>
                    <span className="sponsor-tag">
                      Official Partner:{" "}
                      <span
                        style={{
                          background: "#ffffff",
                          padding: "3px 8px",
                          borderRadius: "8px",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                      >
                        <img
                          src={tamilMallsLogo}
                          alt="Tamil Shopping Malls"
                          style={{ height: "22px", width: "auto", mixBlendMode: "multiply" }}
                        />
                      </span>
                    </span>
                  </div>

                  <h1 className="diwali-live-title" style={{ color: "#ffffff" }}>
                    READY ah maame <span className="gold-shimmer-text">– Welcome 2027</span>
                  </h1>

                  <p className="diwali-live-desc">
                    A 100% Non-Alcoholic New Year Vibe Party for families, children, youngsters &amp; senior guests!
                    Featuring live DJ &amp; dance, <strong>Buzzer Gamer</strong>,{" "}
                    <strong>Inflatable Play Zone</strong>, neon glasses, and{" "}
                    <strong>Unlimited Non-Veg Food</strong>.
                  </p>

                  <div className="live-dates-pill">
                    <span>📅 Date: <strong>31 Dec 2026</strong></span>
                    <span>📍 Venue: <strong>Party Hall, Madurai</strong></span>
                    <span>🎧 Highlights: <strong>Live VJ, DJ &amp; High-Fun Activities</strong></span>
                    <span>🎟️ Passes: <strong>Bookings Open!</strong></span>
                    <span>
                      📞 Bookings:{" "}
                      <a href="tel:+917010240042" style={{ color: "#f7d05b", fontWeight: 900, textDecoration: "none" }}>
                        +91 70102 40042
                      </a>
                    </span>
                    <span>
                      👥 Bulk Booking:{" "}
                      <a href="tel:+918189986901" style={{ color: "#f7d05b", fontWeight: 900, textDecoration: "none" }}>
                        +91 81899 86901
                      </a>
                    </span>
                  </div>

                  <div className="live-card-actions">
                    <Link to="/" className="btn-explore-diwali">
                      <FaTicket /> Explore Welcome 2027 Event Details
                    </Link>
                  </div>
                </div>

                <div className="diwali-live-badge-card">
                  <img
                    src={bullJumpingImg}
                    alt="Ready Ah Maame Mascot"
                    style={{
                      width: "auto",
                      maxHeight: "310px",
                      margin: "0 auto 12px",
                      display: "block",
                      filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.68)) drop-shadow(0 0 12px rgba(247, 208, 91, 0.22))",
                    }}
                  />
                  <div className="live-prize-big" style={{ fontSize: "1.65rem" }}>
                    WELCOME 2027
                  </div>
                  <div className="live-prize-sub" style={{ marginBottom: "8px" }}>
                    100% Non-Alcoholic Vibe Party
                  </div>
                  <p className="live-contest-motto">31 Dec 2026 • Party Hall, Madurai</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. DIGITAL DIWALI PALAGARAM VILLA — CATEGORIES & REWARDS */}
        <section className="event-categories-section" style={{ paddingTop: "36px" }}>
          <div className="container">
            <div className="text-center mb-4">
              <div className="exclusive-badge" data-aos="fade-down">
                <DiyaIcon size={18} /> Recent Signature Contest
              </div>
              <h2 className="section-title" data-aos="fade-up">
                Digital Diwali <span className="gold-shimmer-text">Palagaram Villa Categories</span>
              </h2>
              <p className="lead-text text-center" style={{ maxWidth: "700px", margin: "8px auto 0" }}>
                Completed festive culinary contest (31 Oct – 22 Nov 2026) with Title Sponsor{" "}
                <img src={svsLogo} alt="SVS" style={{ height: "22px", verticalAlign: "middle", margin: "0 4px" }} />{" "}
                — <strong style={{ color: "#f7d05b" }}>Prize Distribution Soon!</strong>
              </p>
            </div>

            <div className="categories-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
              <div className="category-badge-card" data-aos="fade-up" data-aos-delay="80">
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaVideo className="cat-icon" />
                  <span>REEL CATEGORY</span>
                </div>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.78)", fontSize: "0.9rem" }}>
                  90-sec original recipe video showcasing 5 making stages with your own voiceover. 🥇 Winner • 🥈 1st Runner-up • 🥉 2nd Runner-up.
                </p>
              </div>

              <div className="category-badge-card" data-aos="fade-up" data-aos-delay="140">
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaCamera className="cat-icon" />
                  <span>PHOTO CATEGORY</span>
                </div>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.78)", fontSize: "0.9rem" }}>
                  5 sequential dish preparation photos with full ingredients &amp; steps. 🥇 Winner • 🥈 1st Runner-up • 🥉 2nd Runner-up.
                </p>
              </div>

              <div className="category-badge-card" data-aos="fade-up" data-aos-delay="200">
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaAward className="cat-icon" />
                  <span>₹1,00,000 PRIZES + TOP 50 HAMPERS</span>
                </div>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.78)", fontSize: "0.9rem" }}>
                  Total prizes worth ₹1 Lakh plus ₹250 SVS Festive Gift Hampers for the Top 50 high-scoring participants.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ALL SIGNATURE & PAST EVENTS */}
        <section className="past-events-collection-section py-5">
          <div className="container">
            <div className="text-center mb-5">
              <div className="exclusive-badge" data-aos="fade-down">
                🏆 Event Milestones
              </div>
              <h2 className="section-title" data-aos="fade-up">
                All Chithirai Creations <span className="gold-shimmer-text">Events</span>
              </h2>
              <p className="lead-text text-center text-white-50" data-aos="fade-up" data-aos-delay="100">
                A legacy of bringing Madurai's vibrant culture, sports championships, culinary contests, and celebrations to life.
              </p>
            </div>

            <div className="row g-4 justify-content-center">
              {pastEventsList.map((ev, idx) => (
                <div key={idx} className="col-lg-6 col-md-6" data-aos="fade-up" data-aos-delay={(idx % 3) * 80}>
                  <div className="past-event-feature-card">
                    <div className="past-event-badge">{ev.badge}</div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "10px",
                        gap: "12px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div className="past-event-icon" style={{ marginBottom: 0 }}>
                        {ev.icon}
                      </div>
                      {ev.sponsorMini && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "0.78rem",
                            color: "#ffe082",
                            background: "rgba(255,255,255,0.08)",
                            padding: "4px 10px",
                            borderRadius: "10px",
                          }}
                        >
                          Title Sponsor: <img src={ev.sponsorMini} alt="SVS" style={{ height: "20px", width: "auto" }} />
                        </span>
                      )}
                    </div>
                    <h3>{ev.title}</h3>
                    <p>{ev.desc}</p>
                    <div className="past-event-tags">
                      {ev.tags.map((tag, ti) => (
                        <span key={ti}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. EVENT GALLERY */}
        <section className="event-gallery-section">
          <div className="container">
            <div className="text-center mb-5">
              <div className="exclusive-badge" data-aos="fade-down">
                📸 Memorable Moments
              </div>
              <h2 className="section-title" data-aos="fade-up">
                Event <span className="gold-shimmer-text">Gallery</span>
              </h2>
            </div>

            <div className="gallery-grid">
              {galleryImages.map((image, index) => (
                <div
                  key={index}
                  className="gallery-item-wrap"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                  onClick={() => setSelectedImage(image)}
                >
                  <img src={image} alt={`Gallery Event ${index + 1}`} className="gallery-photo" />
                  <div className="gallery-hover-overlay">
                    <FaCamera /> View Photo
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox for Gallery Photo */}
      {selectedImage && (
        <div className="gallery-lightbox" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-lightbox-btn" onClick={() => setSelectedImage(null)}>
              ✕
            </button>
            <img src={selectedImage} alt="Enlarged view" className="lightbox-img" />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="events-footer py-4 text-center">
        <p className="m-0">© 2026 Chithirai Creations. All rights reserved.</p>
      </footer>
    </div>
  );
}
