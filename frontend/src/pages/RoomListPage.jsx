import { useEffect, useState } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import API from "../services/api";

const roomImages = {
  deluxe: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
  suite: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
  standard: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
  default: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
};

const getStars = (roomType = "") => {
  const type = roomType.toLowerCase();
  if (type.includes("suite")) return "★★★★★";
  if (type.includes("deluxe")) return "★★★★☆";
  return "★★★☆☆";
};

const getRoomImage = (roomType = "") => {
  const type = roomType.toLowerCase();
  if (type.includes("suite")) return roomImages.suite;
  if (type.includes("deluxe")) return roomImages.deluxe;
  if (type.includes("standard")) return roomImages.standard;
  return roomImages.default;
};

const RoomListPage = () => {
  const [rooms, setRooms] = useState([]);
  const [totalRooms, setTotalRooms] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkIn, setCheckIn] = useState(dayjs().format("YYYY-MM-DD"));
  const [checkOut, setCheckOut] = useState(dayjs().add(1, "day").format("YYYY-MM-DD"));
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(
        `/rooms?checkIn=${checkIn}&checkOut=${checkOut}&search=${encodeURIComponent(search)}&type=${type}&sortBy=price&order=asc`
      );
      setRooms(data.items || []);
      setTotalRooms(data.total || 0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  return (
    <section className="card">
      <h2>Available Rooms</h2>
      <div className="row">
        <input placeholder="Search room by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="suite">Suite</option>
          <option value="deluxe">Deluxe</option>
          <option value="standard">Standard</option>
        </select>
        <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
        <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        <button onClick={fetchRooms}>Check Calendar</button>
      </div>
      <p className="muted">Showing {rooms.length} of {totalRooms} rooms</p>
      {loading ? (
        <p>Loading rooms...</p>
      ) : (
        <>
          {rooms.length === 0 && (
            <p className="muted">No rooms found yet. Add rooms from admin or run backend seeder.</p>
          )}
          <div className="grid">
            {rooms.map((room) => (
              <article className="room-card" key={room._id}>
                <img className="room-image" src={getRoomImage(room.type)} alt={`${room.name} room`} />
                <div className="row between">
                  <h3>{room.name}</h3>
                  <span className={`badge ${room.calendarStatus === "booked" ? "badge-danger" : "badge-success"}`}>
                    {room.calendarStatus || room.status}
                  </span>
                </div>
                <p className="muted">Type: {room.type}</p>
                <p className="stars">{getStars(room.type)}</p>
                <p className="price">${room.price} / night</p>
                <p className="muted">Status: {room.status}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default RoomListPage;
