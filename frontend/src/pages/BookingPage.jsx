import { useEffect, useState } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  : null;

const BookingPageContent = () => {
  const { isAuthenticated } = useAuth();
  const stripe = useStripe();
  const elements = useElements();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({
    roomId: "",
    checkIn: dayjs().format("YYYY-MM-DD"),
    checkOut: dayjs().add(1, "day").format("YYYY-MM-DD"),
    payNow: false,
    guests: 1,
    specialRequest: "",
  });
  const selectedRoom = rooms.find((room) => room._id === form.roomId);
  const nights = Math.max(1, dayjs(form.checkOut).diff(dayjs(form.checkIn), "day"));
  const estimatedTotal = selectedRoom ? selectedRoom.price * nights : 0;
  const stripeEnabled = Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

  const loadData = async () => {
    setLoading(true);
    try {
      const requests = [API.get("/rooms")];
      if (isAuthenticated) requests.push(API.get("/bookings/my"));
      const [roomsRes, bookingRes] = await Promise.all(requests);
      setRooms(roomsRes.data.items || []);
      setBookings(bookingRes?.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load booking data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isAuthenticated]);

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error("Please login first to make a booking.");
    if (!form.roomId) return toast.error("Please select a room.");
    if (form.payNow && !stripeEnabled) return toast.error("Stripe is not configured on frontend.");
    if (dayjs(form.checkOut).isBefore(dayjs(form.checkIn).add(1, "day"))) {
      return toast.error("Check-out must be at least one day after check-in.");
    }
    setLoading(true);
    try {
      const payload = { roomId: form.roomId, checkIn: form.checkIn, checkOut: form.checkOut, payNow: form.payNow };
      const { data } = await API.post("/bookings", payload);
      if (form.payNow && data?.booking?._id) {
        if (!stripe || !elements || !data.clientSecret) {
          throw new Error("Stripe client is not available. Configure VITE_STRIPE_PUBLISHABLE_KEY.");
        }
        const card = elements.getElement(CardElement);
        const result = await stripe.confirmCardPayment(data.clientSecret, {
          payment_method: { card },
        });
        if (result.error) throw new Error(result.error.message);
        await API.post("/bookings/confirm-payment", {
          bookingId: data.booking._id,
          paymentIntentId: result.paymentIntent.id,
        });
      }
      toast.success("Booking created.");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Booking failed.");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    setLoading(true);
    try {
      await API.patch(`/bookings/${id}/cancel`);
      toast.success("Booking cancelled.");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Cancel booking failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Book Your Stay</h2>
      <p className="muted">Select room, travel dates, guest count, and payment option.</p>
      {!isAuthenticated && (
        <div className="notice">
          <p>You are viewing booking details as guest. Login/Register is required to complete booking.</p>
          <Link to="/auth">Go to Login/Register</Link>
        </div>
      )}
      <form className="column" onSubmit={submitBooking}>
        <fieldset className="booking-fields" disabled={!isAuthenticated || loading}>
        <label className="field-label">Room</label>
        <select value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
          <option value="">Choose room</option>
          {rooms.map((room) => (
            <option key={room._id} value={room._id}>{room.name} - ${room.price}</option>
          ))}
        </select>
        <label className="field-label">Check-in / Check-out</label>
        <div className="row">
        <input type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} />
        <input type="date" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />
        </div>
        <label className="field-label">Number of guests</label>
        <input
          type="number"
          min="1"
          max="8"
          value={form.guests}
          onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
        />
        <label className="field-label">Special request</label>
        <textarea
          className="text-area"
          placeholder="Early check-in, airport pickup, dietary requests..."
          value={form.specialRequest}
          onChange={(e) => setForm({ ...form, specialRequest: e.target.value })}
        />
        <label className="checkbox-row">
          <input type="checkbox" checked={form.payNow} onChange={(e) => setForm({ ...form, payNow: e.target.checked })} />
          <span>Pay with Stripe</span>
        </label>
        {form.payNow && !stripeEnabled && (
          <p className="muted">Stripe publishable key is not set. Add `VITE_STRIPE_PUBLISHABLE_KEY` to frontend/.env.</p>
        )}
        {form.payNow && stripeEnabled && (
          <div className="card-input">
            <CardElement />
          </div>
        )}
        </fieldset>
        <div className="booking-summary">
          <p><strong>Booking Summary</strong></p>
          <p className="muted">Room: {selectedRoom?.name || "Not selected"}</p>
          <p className="muted">Nights: {nights}</p>
          <p className="price">Estimated Total: ${estimatedTotal}</p>
        </div>
        <button disabled={loading || !isAuthenticated}>
          {loading ? "Processing..." : isAuthenticated ? "Book now" : "Login to book"}
        </button>
      </form>
      <h3>My Bookings</h3>
      {!isAuthenticated && <p className="muted">Login to see your previous bookings.</p>}
      {isAuthenticated && bookings.length === 0 && <p className="muted">No bookings yet.</p>}
      <div className="grid">
        {bookings.map((item) => (
          <div className="room-card" key={item._id}>
            <div className="row between">
              <strong>{item.room?.name}</strong>
              <span className={`badge ${item.status === "booked" ? "badge-success" : "badge-danger"}`}>{item.status}</span>
            </div>
            <p className="muted">Payment: {item.paymentStatus}</p>
            {item.status === "booked" && <button onClick={() => cancelBooking(item._id)}>Cancel booking</button>}
          </div>
        ))}
      </div>
    </section>
  );
};

const BookingPage = () => {
  if (!stripePromise) return <BookingPageContent />;
  return (
    <Elements stripe={stripePromise}>
      <BookingPageContent />
    </Elements>
  );
};

export default BookingPage;
