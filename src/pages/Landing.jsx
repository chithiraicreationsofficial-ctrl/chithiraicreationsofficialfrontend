import React, { useEffect, useRef, useState } from "react";
import Header from "./Header/Header";
import NewYearThreeCanvas from "../components/NewYearThreeCanvas";
import NeonGlassesIcon from "../components/NeonGlassesIcon";
import { Link } from "react-router-dom";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { toast } from "react-hot-toast";
import AOS from "aos";
import "aos/dist/aos.css";
import "./Landing.css";

// Assets
import bullMascotImg from "../assets/bull_mascot.png";
import bullPointingImg from "../assets/bull_3_pointing.png";
import bullArmsCrossedImg from "../assets/bull_2_arms_crossed.png";
import bullChillImg from "../assets/bull_1_chill.png";
import bullSquatImg from "../assets/bull_4_squat.png";
import tamilMallsLogo from "../assets/tamil_shopping_malls.jpg";

// Icons
import {
  IoCalendarOutline,
  IoLocationOutline,
  IoSparkles,
  IoMusicalNotesOutline,
} from "react-icons/io5";
import {
  FaInstagram,
  FaWhatsapp,
  FaYoutube,
  FaEnvelope,
  FaArrowRight,
  FaAward,
  FaTicket,
  FaPhone,
} from "react-icons/fa6";

export default function Landing() {
  const scrollStageRef = useRef(null);

  // Single unified Bull scroll progress (0 at Hero top -> 1 when Countdown reaches right dock)
  const { scrollYProgress } = useScroll({
    target: scrollStageRef,
    offset: ["start start", "end 592px"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    mass: 0.5,
  });

  // Left (Hero) -> smoothly glides Right (Countdown) as you scroll down
  const bullLeft = useTransform(smoothProgress, [0.06, 0.68], ["0%", "100%"]);
  const bullTranslateX = useTransform(smoothProgress, [0.06, 0.68], ["0%", "-100%"]);
  const bullRotate = useTransform(smoothProgress, [0.06, 0.38, 0.68], [-3, 4, 0]);

  // Live countdown to Dec 31, 2026 18:00 IST
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    AOS.init({ duration: 750, once: false });

    const targetDate = new Date("2026-12-31T18:00:00+05:30").getTime();
    const updateTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, targetDate - now);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRegisterSoonClick = () => {
    toast(
      "🎟️ Registration Open Soon! Call or WhatsApp +91 70102 40042 for pass & group booking inquiries.",
      {
        icon: "🐂",
        duration: 4500,
      }
    );
    const el = document.getElementById("ticket-prices") || document.getElementById("newyear-countdown");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const eventFeatures = [
    {
      icon: "🚫",
      title: "100% Non-Alcoholic",
      desc: "Safe, welcoming for all ages",
    },
    {
      icon: "🍗",
      title: "Unlimited Non-Veg Food",
      desc: "Generous festive dining",
    },
    {
      icon: "👨‍👩‍👧‍👦",
      title: "Family-Friendly",
      desc: "Kids, adults and seniors",
    },
    {
      icon: "💃",
      title: "DJ & Dance Team",
      desc: "High-energy vibe dance",
    },
    {
      icon: "🎆",
      title: "DJ Lights & Shows",
      desc: "Concert-grade lighting",
    },
    {
      icon: "🎯",
      title: "Children's Games",
      desc: "Interactive play zones",
    },
    {
      icon: "🕶️",
      title: "Neon Glasses",
      desc: "Glowing party accessories",
    },
    {
      icon: "🛡️",
      title: "Safety & Security",
      desc: "Venue supervision for guests",
    },
  ];

  const summaryRows = [
    { label: "Event Name", value: "Ready Ah Maame – Welcome 2027 (Non-Alcoholic Vibe Party)" },
    { label: "Organiser", value: "Chithirai Creations" },
    { label: "Event Date", value: "31 Dec 2026" },
    { label: "Venue", value: "Party Hall, Madurai" },
    {
      label: "Ticket Prices",
      value: "Kids (4–10): FREE • Individual (11+): ₹1,999 • Group 10+: ₹1,800 • Group 20+: ₹1,700",
    },
    {
      label: "Booking Inquiry (Call / WhatsApp)",
      value: (
        <span className="d-inline-flex flex-wrap align-items-center gap-3">
          <a href="tel:+917010240042">📞 +91 70102 40042</a>
          <span>•</span>
          <a href="https://wa.me/917010240042" target="_blank" rel="noopener noreferrer">
            WhatsApp Inquiry
          </a>
        </span>
      ),
    },
    {
      label: "Email",
      value: (
        <a href="mailto:chithiraicreationsofficial@gmail.com">
          chithiraicreationsofficial@gmail.com
        </a>
      ),
    },
    {
      label: "Website",
      value: (
        <a href="https://www.chithiraicreations.in/" target="_blank" rel="noopener noreferrer">
          https://www.chithiraicreations.in/
        </a>
      ),
    },
  ];

  return (
    <div className="landing-page-root" id="top">
      <Header />

      {/* 3D Interactive Party & Neon Confetti Canvas */}
      <div className="landing-three-canvas-wrap">
        <NewYearThreeCanvas />
      </div>

      {/* ========================================================
          ONE UNIFIED SCROLL STAGE: HERO + "THE NEW YEAR" COUNTDOWN
          A single jumping Bull starts on the Left in Hero and glides
          smoothly Left -> Right on scroll into Welcome 2027 below!
          ======================================================== */}
      <div ref={scrollStageRef} className="bull-scroll-stage-wrapper">
        {/* Desktop Sticky Animated Single Bull (Strictly bounded to Hero + Countdown) */}
        <div className="bull-track-layer">
          <div className="bull-sticky-desktop-overlay">
            <div className="container" style={{ position: "relative", height: "100%", display: "flex", alignItems: "flex-end" }}>
              <div style={{ position: "relative", width: "100%", height: "440px" }}>
                <motion.div
                  className="bull-glide-actor"
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: bullLeft,
                    x: bullTranslateX,
                    rotate: bullRotate,
                  }}
                >
                  <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
                    <div className="bull-neon-aura" />
                    <img
                      src={bullMascotImg}
                      alt="Ready Ah Maame Animated Bull Mascot"
                      className="bull-mascot-cutout"
                    />
                  </div>
                  <div className="bull-spotlight-ring" />
                  <div className="up-down-float-badge" style={{ marginTop: "6px", fontSize: "0.75rem" }}>
                    ✨ Welcome 2027 • Ready Ah Maame!
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================
            SECTION 1: HERO BANNER (PDF PAGE 1)
            ======================================================== */}
        <section className="ram-hero-section">
          <div className="floating-neon-decor" style={{ top: "14%", right: "7%" }}>
            <NeonGlassesIcon variant="pink" size={84} />
          </div>
          <div className="floating-neon-decor delay-1" style={{ bottom: "14%", left: "4%" }}>
            <NeonGlassesIcon variant="cyan" size={74} />
          </div>

          <div className="container position-relative">
            <div className="hero-split-grid">
              {/* Desktop Left Spacer Reserved for the Single Jumping Bull */}
              <div className="hero-bull-desktop-slot" aria-hidden="true" />

              {/* Mobile Single Jumping Bull (Displayed only on <992px screens) */}
              <div className="hero-bull-mobile-slot">
                <div className="bull-stage-card">
                  <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
                    <div className="bull-neon-aura" />
                    <img
                      src={bullMascotImg}
                      alt="Ready Ah Maame Animated Bull Mascot"
                      className="bull-mascot-cutout"
                    />
                  </div>
                  <div className="bull-spotlight-ring" />
                  <div className="up-down-float-badge" style={{ marginTop: "8px", fontSize: "0.78rem" }}>
                    ✨ Welcome 2027 • Ready Ah Maame!
                  </div>
                </div>
              </div>

            {/* Right Column: PDF Hero Title, Compact Sponsor & Highlight Pills */}
            <div className="hero-copy-column">
              <div className="presents-top-bar" data-aos="fade-down">
                <IoSparkles /> CHITHIRAI CREATIONS PRESENTS
              </div>

              {/* Official Sponsor Pill (Compact Logo Size) */}
              <div className="hero-sponsor-card-wrap" data-aos="zoom-in" data-aos-delay="100">
                <div className="hero-sponsor-card">
                  <div className="hero-sponsor-tag">
                    <small>Official Partner</small>
                    <span>Tamil Shopping Malls</span>
                  </div>
                  <img
                    src={tamilMallsLogo}
                    alt="தமிழ் ஷாப்பிங் மால்ஸ் - Official Partner"
                    className="hero-sponsor-logo-img"
                  />
                </div>
              </div>

              <div className="vibe-party-subpill" data-aos="fade-up" data-aos-delay="120">
                NON-ALCOHOLIC VIBE PARTY
              </div>
              <p className="hero-dec-subtitle" data-aos="fade-up" data-aos-delay="150">
                We’re hosting a fantastic New Year’s Evening celebration on December 31st!
              </p>

              <h1 className="hero-ram-main-title marquee-title-serif" data-aos="zoom-in" data-aos-delay="180">
                READYah
                <span className="hero-ram-title-line-2 marquee-title-serif">maame</span>
              </h1>

              {/* Up & Down Bouncing "THE NEW YEAR • REGISTRATION OPEN SOON" Pill */}
              <div className="up-down-float-badge crimson-variant mb-3">
                <FaTicket /> The New Year 2027 • Registration Open Soon!
              </div>

              {/* 3 Gold Highlight Stat Pills (PDF Page 1) */}
              <div className="hero-three-gold-pills" data-aos="fade-up" data-aos-delay="220">
                <div className="gold-stat-pill">
                  <strong>700+</strong>
                  <span>walk-ins in 2026</span>
                </div>
                <div className="gold-stat-pill">
                  <strong>100%</strong>
                  <span>non-alcoholic</span>
                </div>
                <div className="gold-stat-pill">
                  <strong>Unlimited</strong>
                  <span>non-veg food</span>
                </div>
              </div>

              <p className="hero-family-note" data-aos="fade-up" data-aos-delay="260">
                A family-friendly New Year celebration built around music, entertainment, games and great food.
              </p>

              {/* Action CTAs */}
              <div className="hero-cta-row" data-aos="fade-up" data-aos-delay="300">
                <button
                  type="button"
                  onClick={handleRegisterSoonClick}
                  className="btn-register-soon-pill"
                >
                  <FaTicket /> Registration Open Soon
                </button>
                <a href="#ticket-prices" className="btn-gold-outline">
                  <FaTicket /> Ticket Prices
                </a>
                <a href="#the-event" className="btn-gold-outline">
                  <IoSparkles /> Explore Event
                </a>
                <Link to="/events" className="btn-gold-outline">
                  🎉 Past &amp; Diwali Events
                </Link>
              </div>

              {/* Booking Inquiry Contact Bar */}
              <div className="hero-booking-inquiry-bar" data-aos="fade-up" data-aos-delay="320">
                <span className="inquiry-status-badge">🎟️ Registration Open Soon</span>
                <span className="inquiry-text">Booking &amp; Group Inquiry:</span>
                <div className="inquiry-contact-links">
                  <a href="tel:+917010240042" className="inquiry-phone-pill">
                    <FaPhone /> +91 70102 40042
                  </a>
                  <a
                    href="https://wa.me/917010240042?text=Hi%20Chithirai%20Creations!%20I%20would%20like%20to%20inquire%20about%20Ready%20Ah%20Maame%20Welcome%202027%20passes."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inquiry-wa-pill"
                  >
                    <FaWhatsapp /> WhatsApp
                  </a>
                </div>
              </div>

              {/* Bottom Event Meta Strip (PDF Page 1) */}
              <div className="hero-event-meta-strip" data-aos="fade-up" data-aos-delay="340">
                <div className="meta-strip-col">
                  <small>EVENT DATE</small>
                  <strong>31 Dec 2026</strong>
                </div>
                <div className="meta-strip-col">
                  <small>VENUE</small>
                  <strong>Party Hall, Madurai</strong>
                </div>
                <div className="meta-strip-col">
                  <small>PASSES FROM</small>
                  <strong>₹1,700 • Kids FREE</strong>
                </div>
                <div className="meta-strip-col">
                  <small>BOOKING INQUIRY</small>
                  <strong>
                    <a href="tel:+917010240042" style={{ color: "#ffffff", textDecoration: "none" }}>
                      +91 70102 40042
                    </a>
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 2: "THE NEW YEAR" • REGISTRATION OPEN SOON
          Scrolling below brings the Bull gliding smoothly Left -> Right
          into the right side right beside the Countdown Card!
          ======================================================== */}
      <section className="newyear-countdown-section" id="newyear-countdown">
        <div className="floating-neon-decor delay-2" style={{ top: "10%", right: "10%" }}>
          <NeonGlassesIcon variant="cyan" size={72} />
        </div>

        <div className="container position-relative">
          <div className="newyear-split-grid">
            {/* Left Side: Bouncing "The New Year / Register Open Soon" + Countdown */}
            <div className="newyear-spotlight-card" data-aos="fade-right">
              <div className="up-down-badges-row">
                <span className="up-down-float-badge">
                  🎉 THE NEW YEAR • WELCOME 2027
                </span>
                <span className="up-down-float-badge crimson-variant">
                  🎟️ REGISTER OPEN SOON!
                </span>
              </div>

              <h2 className="marquee-title-serif" style={{ fontSize: "clamp(2rem, 4.2vw, 3.2rem)", marginBottom: "12px" }}>
                Welcome 2027 in Style!
              </h2>
              <p style={{ color: "rgba(255,247,230,0.9)", fontSize: "1.02rem", lineHeight: 1.65, marginBottom: "16px" }}>
                Madurai’s biggest <strong>100% Non-Alcoholic New Year Vibe Party</strong> is back on{" "}
                <strong style={{ color: "#f7d05b" }}>31 December 2026</strong> at{" "}
                <strong style={{ color: "#f7d05b" }}>Party Hall, Madurai</strong>. Passes &amp; online
                registrations will open very soon — stay tuned or reach out to book group slots!
              </p>

              {/* Live Countdown to New Year's Eve 2026 */}
              <div className="countdown-grid-4">
                <div className="countdown-box">
                  <span>{String(timeLeft.days).padStart(2, "0")}</span>
                  <small>Days</small>
                </div>
                <div className="countdown-box">
                  <span>{String(timeLeft.hours).padStart(2, "0")}</span>
                  <small>Hours</small>
                </div>
                <div className="countdown-box">
                  <span>{String(timeLeft.mins).padStart(2, "0")}</span>
                  <small>Minutes</small>
                </div>
                <div className="countdown-box">
                  <span>{String(timeLeft.secs).padStart(2, "0")}</span>
                  <small>Seconds</small>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-3 align-items-center mt-3">
                <a href="tel:+917010240042" className="btn-register-soon-pill">
                  <FaPhone /> Call +91 70102 40042
                </a>
                <a
                  href="https://wa.me/917010240042?text=Hi%20Chithirai%20Creations!%20I%20want%20to%20inquire%20about%20Ready%20Ah%20Maame%20Welcome%202027%20passes."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold-outline"
                >
                  <FaWhatsapp /> WhatsApp Inquiry
                </a>
                <span style={{ fontSize: "0.88rem", color: "#ffe484", fontWeight: 700 }}>
                  <IoLocationOutline /> Party Hall, Madurai • 31 Dec 2026
                </span>
              </div>
            </div>

              {/* Right Side Reserved Space for the Single Jumping Bull Landing on the Right */}
              <div className="newyear-bull-desktop-slot" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>

      {/* ========================================================
          SECTION 2.5: TICKET PRICES & BOOKING INQUIRY
          ======================================================== */}
      <section className="ticket-pricing-section" id="ticket-prices">
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="section-header-center" data-aos="fade-up">
            <span className="marquee-pill-badge">
              🎟️ PASSES &amp; GROUP PRICING • REGISTRATION OPEN SOON
            </span>
            <h2 className="marquee-title-serif mt-2">
              Welcome 2027 Ticket Prices
            </h2>
            <p className="section-lead-text">
              Choose individual or group passes for Madurai&apos;s{" "}
              <strong>100% Non-Alcoholic New Year Vibe Party</strong> — includes Unlimited Non-Veg
              Food, Live DJ, Buzzer Gamer, Neon Glasses &amp; Entertainment Zones!
            </p>
          </div>

          <div className="ticket-pricing-grid-4" data-aos="fade-up" data-aos-delay="120">
            <div className="pricing-tier-card kids-tier">
              <span className="pricing-tier-tag">KIDS SPECIAL</span>
              <h3>Kids (Age 4 – 10)</h3>
              <div className="pricing-amount-row">
                <span className="pricing-currency">₹0</span>
                <span className="pricing-unit">/ FREE ENTRY</span>
              </div>
              <p className="pricing-desc">
                Complimentary entry for children aged 4 to 10 years with attending family/adult pass holders.
              </p>
              <div className="pricing-meta-chip">👶 Age 4 – 10 Years Free</div>
            </div>

            <div className="pricing-tier-card">
              <span className="pricing-tier-tag">STANDARD PASS</span>
              <h3>Individual (Age 11+)</h3>
              <div className="pricing-amount-row">
                <span className="pricing-currency">₹1,999</span>
                <span className="pricing-unit">/ Ticket</span>
              </div>
              <p className="pricing-desc">
                Single &amp; small bookings (1 to 9 paid tickets). Full access to DJ, games &amp; Unlimited Dinner.
              </p>
              <div className="pricing-meta-chip">🎫 1 – 9 Paid Tickets</div>
            </div>

            <div className="pricing-tier-card">
              <span className="pricing-tier-tag">SAVE ₹199 / TICKET</span>
              <h3>Group of 10+ People</h3>
              <div className="pricing-amount-row">
                <span className="pricing-currency">₹1,800</span>
                <span className="pricing-unit">/ Ticket</span>
              </div>
              <p className="pricing-desc">
                Special squad rate when booking 10 to 19 paid tickets (Age 11+) together in one group.
              </p>
              <div className="pricing-meta-chip">👥 10 – 19 Paid Tickets</div>
            </div>

            <div className="pricing-tier-card featured-best">
              <span className="pricing-tier-tag gold-highlight">BEST VALUE • SAVE ₹299/TICKET</span>
              <h3>Group of 20+ People</h3>
              <div className="pricing-amount-row">
                <span className="pricing-currency">₹1,700</span>
                <span className="pricing-unit">/ Ticket</span>
              </div>
              <p className="pricing-desc">
                Maximum group discount for large friends, college &amp; corporate squads of 20+ paid guests!
              </p>
              <div className="pricing-meta-chip">🔥 20+ Paid Tickets</div>
            </div>
          </div>

          <div className="pricing-inquiry-banner" data-aos="zoom-in" data-aos-delay="180">
            <div className="pricing-inquiry-copy">
              <div className="pricing-inquiry-badge">🎟️ REGISTRATION OPEN SOON</div>
              <h4>For Advance Booking, Corporate &amp; Group Pass Inquiries</h4>
              <p>
                Contact our Madurai booking desk directly at <strong>+91 70102 40042</strong>.{" "}
                <span style={{ opacity: 0.85 }}>
                  (18% GST applicable on invoice • Strictly Non-Alcoholic • Non-Refundable)
                </span>
              </p>
            </div>
            <div className="pricing-inquiry-actions">
              <a href="tel:+917010240042" className="btn-register-soon-pill">
                <FaPhone /> Call +91 70102 40042
              </a>
              <a
                href="https://wa.me/917010240042?text=Hi%20Chithirai%20Creations!%20I%20would%20like%20to%20inquire%20about%20Welcome%202027%20tickets%20and%20group%20pricing."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-outline"
              >
                <FaWhatsapp /> WhatsApp Inquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 3: THE EVENT & FEATURED EXPERIENCE ZONES (PDF PAGE 2)
          ======================================================== */}
      <section className="the-event-section" id="the-event">
        <div className="floating-neon-decor" style={{ top: "8%", right: "6%" }}>
          <NeonGlassesIcon variant="pink" size={82} />
        </div>
        <div className="floating-neon-decor delay-1" style={{ bottom: "12%", left: "5%" }}>
          <NeonGlassesIcon variant="cyan" size={74} />
        </div>

        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="event-intro-with-bull" data-aos="fade-up">
            <div className="event-intro-text-col">
              <div className="section-mini-pill">
                <IoMusicalNotesOutline /> Chithirai Creations Presents
              </div>
              <h2 className="section-main-heading marquee-title-serif">The Event</h2>
              <p className="section-lead-text" style={{ marginLeft: 0, textAlign: "left" }}>
                A 100% non-alcoholic New Year vibe party for families, children, youngsters and senior guests.
                The 2026 edition recorded <strong style={{ color: "#f7d05b" }}>700+ walk-ins</strong>.
              </p>
            </div>
            <div className="section-bull-pedestal" data-aos="zoom-in">
              <img
                src={bullPointingImg}
                alt="Ready Ah Maame Pointing Bull"
                className="section-static-bull bull-pose-pointing"
              />
              <div className="static-bull-ground-glow" />
            </div>
          </div>

          {/* 8 Highlight Features from PDF Page 2 */}
          <div className="event-features-grid-8">
            {eventFeatures.map((feat, idx) => (
              <div
                key={idx}
                className="event-feature-outline-card"
                data-aos="fade-up"
                data-aos-delay={(idx % 4) * 80}
              >
                <div className="feature-icon-circle">{feat.icon}</div>
                <div className="feature-text-col">
                  <h4>{feat.title}</h4>
                  <p>{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Featured Experience Zones */}
          <div className="experience-zones-wrap">
            <div className="zones-subhead" data-aos="fade-up">
              FEATURED EXPERIENCE ZONES
            </div>
            <div className="experience-zones-grid">
              <div className="gold-zone-card" data-aos="zoom-in" data-aos-delay="100">
                <span className="zone-eyebrow">⚡ INTERACTIVE GAME</span>
                <h3>Buzzer Gamer</h3>
                <p>Wire-loop reflex challenge with sound and light buzzers.</p>
              </div>

              <div className="gold-zone-card" data-aos="zoom-in" data-aos-delay="200">
                <span className="zone-eyebrow">🎈 FUN FOR CHILDREN</span>
                <h3>Inflatable Play Zone</h3>
                <p>Giant colourful slide and bounce arena, supervised.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 4: OFFICIAL SPONSOR SPOTLIGHT (COMPACT TAMIL SHOPPING MALLS)
          ======================================================== */}
      <section className="official-sponsor-section">
        <div className="container text-center">
          <div className="section-mini-pill" data-aos="fade-down">
            <FaAward /> Official Event Partner
          </div>
          <h2 className="section-main-heading marquee-title-serif mb-4" data-aos="fade-up">
            Our Featured Sponsor
          </h2>

          <div className="sponsor-showcase-with-bull" data-aos="zoom-in">
            <div className="section-bull-pedestal sponsor-bull-pedestal">
              <img
                src={bullArmsCrossedImg}
                alt="Ready Ah Maame Proud Partner Bull"
                className="section-static-bull bull-pose-sponsor"
              />
              <div className="static-bull-ground-glow" />
            </div>

            <div className="sponsor-spotlight-box">
              <div className="sponsor-crown-badge">⭐ OFFICIAL PARTNER ⭐</div>
              <img
                src={tamilMallsLogo}
                alt="தமிழ் ஷாப்பிங் மால்ஸ் - Tamil Shopping Malls"
                className="sponsor-full-logo-img"
              />
              <p className="sponsor-box-caption">
                தமிழ் ஷாப்பிங் மால்ஸ் • Supporting Ready Ah Maame – Welcome 2027, Madurai
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 5: LET'S MAKE WELCOME 2027 UNFORGETTABLE (PDF PAGE 4)
          ======================================================== */}
      <section className="welcome-contact-section" id="contact-details">
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="text-center" data-aos="fade-up">
            <div className="section-mini-pill">
              <IoCalendarOutline /> Event Brief &amp; Contact
            </div>
            <h2 className="section-main-heading marquee-title-serif">
              Let’s make Welcome 2027 unforgettable
            </h2>
            <p className="section-lead-text">
              Be part of a high-energy, non-alcoholic celebration that brings families and the wider Madurai
              community together, with sustained visibility across digital promotions and on-ground branding.
            </p>
          </div>

          <div className="contact-bull-layout" data-aos="zoom-in">
            <div className="event-summary-table-card">
              {summaryRows.map((row, idx) => (
                <div key={idx} className="summary-row-item">
                  <div className="summary-row-label">{row.label}</div>
                  <div className="summary-row-value">{row.value}</div>
                </div>
              ))}
            </div>

            <div className="section-bull-pedestal contact-bull-pedestal">
              <img
                src={bullChillImg}
                alt="Ready Ah Maame Chill Pose Bull"
                className="section-static-bull bull-pose-chill"
              />
              <div className="static-bull-ground-glow" />
            </div>
          </div>

          <div className="thank-you-gold-pill" data-aos="fade-up">
            Thank you for celebrating with Chithirai Creations!
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 6: DISCOVER MORE (ABOUT & PAST EVENTS)
          ======================================================== */}
      <section className="discover-more-section">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5" data-aos="fade-right">
              <div className="discover-card">
                <span className="discover-mini-tag">OUR STORY &amp; VISION</span>
                <h3>About Chithirai Creations</h3>
                <p>
                  A registered events company founded by dynamic influencers bringing joy, celebrating Madurai's
                  heritage, and empowering emerging brands and community talent.
                </p>
                <Link to="/about" className="btn-discover-link">
                  Explore About Us <FaArrowRight />
                </Link>
              </div>
            </div>

            <div className="col-lg-2 text-center" data-aos="zoom-in">
              <div className="discover-bull-center">
                <img
                  src={bullSquatImg}
                  alt="Ready Ah Maame Shaka Pose Bull"
                  className="section-static-bull bull-pose-squat"
                />
                <div className="static-bull-ground-glow" />
              </div>
            </div>

            <div className="col-lg-5" data-aos="fade-left">
              <div className="discover-card">
                <span className="discover-mini-tag">OUR SIGNATURE PRODUCTIONS</span>
                <h3>Past &amp; Diwali Events</h3>
                <p>
                  Celebrating Madurai's greatest memories: <strong>Digital Diwali Palagaram Villa</strong>,{" "}
                  <strong>Maduraiyin Samayal Rani</strong>, <strong>Chithirai Thiruvizha Contest</strong>,
                  and <strong>Ready Ah Maame 2026 (700+ Walk-ins)</strong>!
                </p>
                <div className="past-events-inline-chips mb-3">
                  <span className="event-chip">🪔 Digital Diwali Villa</span>
                  <span className="event-chip">👑 Samayal Rani</span>
                  <span className="event-chip">🐂 Ready Ah Maame</span>
                  <span className="event-chip">🏏 Blackcaps Season 2</span>
                </div>
                <Link to="/events" className="btn-discover-link">
                  Explore All Events <FaArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          FOOTER
          ======================================================== */}
      <footer className="ram-landing-footer">
        <div className="container text-center">
          <div style={{ marginBottom: "10px", fontWeight: 800, color: "#f7d05b", letterSpacing: "2px", fontSize: "0.85rem" }}>
            READY AH MAAME • WELCOME 2027 • MADURAI
          </div>
          <p style={{ color: "rgba(255, 247, 230, 0.72)", fontSize: "0.9rem", marginBottom: "16px" }}>
            All Rights Reserved © Copyright 2026 • Chithirai Creations
          </p>

          <div className="footer-social-row">
            <a href="tel:+917010240042" className="social-pill">
              <FaPhone /> +91 70102 40042
            </a>
            <a
              href="https://www.instagram.com/chithirai.creations?igsh=ZG15MnZzbXU1bWZu"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill"
            >
              <FaInstagram /> Instagram
            </a>
            <a
              href="https://wa.me/917010240042"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill"
            >
              <FaWhatsapp /> WhatsApp
            </a>
            <a
              href="https://youtube.com/@chithiraicreations?si=RyqEiTLtjW-MKKa4"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill"
            >
              <FaYoutube /> YouTube
            </a>
            <a href="mailto:chithiraicreationsofficial@gmail.com" className="social-pill">
              <FaEnvelope /> Email
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
