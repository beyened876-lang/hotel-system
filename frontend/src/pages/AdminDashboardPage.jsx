import { useEffect, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import toast from "react-hot-toast";
import API from "../services/api";

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState("");
  const [roomForm, setRoomForm] = useState({
    name: "",
    type: "standard",
    price: 100,
    description: "",
    status: "available",
    capacity: 2,
  });

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [statsRes, roomsRes] = await Promise.all([API.get("/admin/stats"), API.get("/rooms?limit=100")]);
      const data = statsRes.data;
      setStats(data);
      setRooms(roomsRes.data.items || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <section className="card"><p>Loading dashboard...</p></section>;
  if (!stats) return <section className="card"><p>No data.</p></section>;

  const resetForm = () =>
    setRoomForm({
      name: "",
      type: "standard",
      price: 100,
      description: "",
      status: "available",
      capacity: 2,
    });

  const saveRoom = async (e) => {
    e.preventDefault();
    try {
      if (editingRoomId) {
        await API.put(`/rooms/${editingRoomId}`, roomForm);
        toast.success("Room updated.");
      } else {
        await API.post("/rooms", roomForm);
        toast.success("Room created.");
      }
      setEditingRoomId("");
      resetForm();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save room.");
    }
  };

  const startEdit = (room) => {
    setEditingRoomId(room._id);
    setRoomForm({
      name: room.name,
      type: room.type,
      price: room.price,
      description: room.description || "",
      status: room.status,
      capacity: room.capacity || 2,
    });
  };

  const removeRoom = async (roomId) => {
    try {
      await API.delete(`/rooms/${roomId}`);
      toast.success("Room deleted.");
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete room.");
    }
  };

  return (
    <section className="card">
      <h2>Admin Dashboard</h2>
      <div className="grid">
        <div className="metric-card">
          <p className="muted">Total Bookings</p>
          <h3>{stats.totalBookings}</h3>
        </div>
        <div className="metric-card">
          <p className="muted">Revenue</p>
          <h3>${stats.revenue}</h3>
        </div>
        <div className="metric-card">
          <p className="muted">Available Rooms</p>
          <h3>{stats.availableRooms}</h3>
        </div>
        <div className="metric-card">
          <p className="muted">Booked Rooms</p>
          <h3>{stats.bookedRooms}</h3>
        </div>
      </div>
      <div className="chart-grid">
        <Bar
          data={{
            labels: ["Bookings", "Revenue"],
            datasets: [{ label: "Stats", data: [stats.totalBookings, stats.revenue], backgroundColor: ["#0ea5e9", "#10b981"] }],
          }}
        />
        <Doughnut
          data={{
            labels: ["Available", "Booked"],
            datasets: [{ data: [stats.availableRooms, stats.bookedRooms], backgroundColor: ["#22c55e", "#f97316"] }],
          }}
        />
      </div>

      <section className="card">
        <h3>{editingRoomId ? "Edit Room" : "Add Room"}</h3>
        <form className="column" onSubmit={saveRoom}>
          <input placeholder="Room name" value={roomForm.name} onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })} required />
          <select value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}>
            <option value="standard">Standard</option>
            <option value="deluxe">Deluxe</option>
            <option value="suite">Suite</option>
          </select>
          <input type="number" min="0" value={roomForm.price} onChange={(e) => setRoomForm({ ...roomForm, price: Number(e.target.value) })} required />
          <input type="number" min="1" value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: Number(e.target.value) })} required />
          <textarea className="text-area" placeholder="Description" value={roomForm.description} onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })} />
          <select value={roomForm.status} onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}>
            <option value="available">Available</option>
            <option value="maintenance">Maintenance</option>
          </select>
          <div className="row">
            <button>{editingRoomId ? "Update Room" : "Create Room"}</button>
            {editingRoomId && (
              <button type="button" onClick={() => { setEditingRoomId(""); resetForm(); }}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h3>Room Inventory</h3>
        <div className="grid">
          {rooms.map((room) => (
            <article className="room-card" key={room._id}>
              <h4>{room.name}</h4>
              <p className="muted">{room.type} | ${room.price}</p>
              <p className="muted">Capacity: {room.capacity} | Status: {room.status}</p>
              <div className="row">
                <button type="button" onClick={() => startEdit(room)}>Edit</button>
                <button type="button" onClick={() => removeRoom(room._id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
};

export default AdminDashboardPage;
