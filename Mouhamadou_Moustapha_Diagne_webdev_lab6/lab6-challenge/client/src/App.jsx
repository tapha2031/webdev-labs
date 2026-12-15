import { useEffect, useState } from "react";
import { api, refreshSession, setAccessToken } from "./api.js";
import AdminPanel from "./components/AdminPanel.jsx";
import AuthForm from "./components/AuthForm.jsx";
import EventForm from "./components/EventForm.jsx";

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api("/api/events")
      .then((data) => setEvents(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refreshSession()
      .then((me) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  function handleCreated(newEvent) {
    setEvents((prev) => [...prev, newEvent]);
  }

  async function handleLogout() {
    await api("/api/auth/logout", { method: "POST" });
    setAccessToken(null);
    setUser(null);
  }

  async function handleDelete(id) {
    setError("");
    try {
      await api(`/api/events/${id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      if (err.status === 401) {
        setAccessToken(null);
        setUser(null);
      }
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Campus Events</h1>

      {user && (
        <header>
          <span>{user.email} ({user.role})</span>
          <button type="button" onClick={handleLogout}>Log out</button>
        </header>
      )}

      {!checking && (user
        ? <EventForm onCreated={handleCreated} onUnauthorized={() => setUser(null)} />
        : <AuthForm onLogin={setUser} />)}

      {user?.role === "admin" && <AdminPanel events={events} />}

      {loading && <p>Loading events…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No events yet.</p>}

      <ul className="events">
        {events.map((event) => {
          const canDelete = user && (user.role === "admin" || user.id === event.ownerId);
          return (
            <li key={event.id}>
              <span>
                <strong>{event.title}</strong>
                <br />
                <small>{event.date} · {event.place}</small>
              </span>
              {canDelete && (
                <button type="button" onClick={() => handleDelete(event.id)}>Delete</button>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default App;
