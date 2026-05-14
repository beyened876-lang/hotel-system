import { Link } from "react-router-dom";

const HomePage = () => (
  <>
    <section className="hero card hero-image">
      <div>
        <p className="hero-tag">5-Star Booking Experience</p>
        <h2>Find your perfect room in minutes</h2>
        <p className="muted">
          Premium rooms, flexible dates, instant booking confirmation, and secure online payments.
        </p>
        <div className="row">
          <Link className="btn-primary" to="/rooms">Explore Rooms</Link>
          <Link className="btn-outline" to="/booking">Book Now</Link>
        </div>
      </div>
      <div className="hero-stats">
        <div>
          <strong>120+</strong>
          <span>Luxury Rooms</span>
        </div>
        <div>
          <strong>24/7</strong>
          <span>Guest Support</span>
        </div>
        <div>
          <strong>4.9</strong>
          <span>Guest Rating</span>
        </div>
      </div>
    </section>

    <section className="grid">
      <article className="card feature-card">
        <h3>Real-time availability</h3>
        <p className="muted">Check in/out dates and instantly see which rooms are free.</p>
      </article>
      <article className="card feature-card">
        <h3>Secure payment flow</h3>
        <p className="muted">Use Stripe-ready booking flow with payment status tracking.</p>
      </article>
      <article className="card feature-card">
        <h3>Manage bookings</h3>
        <p className="muted">View and cancel reservations from your personal dashboard.</p>
      </article>
    </section>

    <section className="card">
      <h3>Hotel Services</h3>
      <div className="grid">
        <article className="testimonial">
          <h4>High-Speed Wi-Fi</h4>
          <p>Reliable internet access in every room and public area.</p>
        </article>
        <article className="testimonial">
          <h4>Breakfast Included</h4>
          <p>Fresh local and continental breakfast served every morning.</p>
        </article>
        <article className="testimonial">
          <h4>Airport Pickup</h4>
          <p>On-request airport transfer for a smooth arrival and departure.</p>
        </article>
        <article className="testimonial">
          <h4>Fitness & Wellness</h4>
          <p>Access to gym facilities and wellness support for guests.</p>
        </article>
        <article className="testimonial">
          <h4>Swimming Pool</h4>
          <p>Relax in our clean and comfortable indoor/outdoor pool areas.</p>
        </article>
        <article className="testimonial">
          <h4>24/7 Front Desk</h4>
          <p>Anytime assistance for booking, check-in, and guest needs.</p>
        </article>
      </div>
    </section>

    <section className="card contact-card">
      <h3>Contact Us</h3>
      <p className="muted">Need help with bookings or group reservations? Reach out anytime.</p>
      <div className="grid">
        <div>
          <p><strong>Email:</strong> reservations@hotelmanagement.com</p>
          <p><strong>Phone:</strong> +251 900 000 000</p>
        </div>
        <div>
          <p><strong>Address:</strong> Addis Ababa, Ethiopia</p>
          <p><strong>Hours:</strong> 24/7 Support</p>
        </div>
      </div>
    </section>
  </>
);

export default HomePage;
