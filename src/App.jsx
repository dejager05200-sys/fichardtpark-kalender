import { useEffect, useState } from "react";

function App() {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    date: "",
    time: "",
    category: "admin"
  });

  useEffect(() => {
    const sheetID = "1ykuxEoyBTp1UZGGipgoTp29kjj0OqFMlK8LmOT13aNo";
    const url = `https://opensheet.elk.sh/${sheetID}/Sheet1`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setEvents(data);
      });
  }, []);

  const saveEvent = () => {
    if (!form.title || !form.date) return;

    const updated = [...events, form];
    setEvents(updated);
    localStorage.setItem("events", JSON.stringify(updated));

    setForm({ title: "", date: "", time: "", category: "admin" });
    setShowForm(false);
  };

  const getColor = (cat) => {
    if (cat === "sport") return "#2e7d32";
    if (cat === "eksamen") return "#c62828";
    if (cat === "kultuur") return "#6a1b9a";
    return "#1a1a1a";
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial", background: "#f4f4f4" }}>
      
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
        <div style={{ fontSize: "28px", fontWeight: "bold" }}>
          Fichardtpark Kalender
        </div>
      </div>

      {/* BUTTON */}
      <button 
        onClick={() => setShowForm(true)}
        style={{
          padding: "10px 15px",
          marginBottom: "20px",
          background: "#d4af37",
          color: "#000",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        ➕ Voeg Event By
      </button>

      {/* FORM */}
      {showForm && (
        <div style={{
          background: "#fff",
          padding: "15px",
          borderRadius: "10px",
          marginBottom: "20px",
          maxWidth: "400px"
        }}>
          <h3>Voeg Event By</h3>

          <input
            placeholder="Titel"
            value={form.title}
            onChange={e => setForm({...form, title: e.target.value})}
            style={{ width: "100%", marginBottom: "10px" }}
          />

          <input
            type="date"
            value={form.date}
            onChange={e => setForm({...form, date: e.target.value})}
            style={{ width: "100%", marginBottom: "10px" }}
          />

          <input
            placeholder="Tyd"
            value={form.time}
            onChange={e => setForm({...form, time: e.target.value})}
            style={{ width: "100%", marginBottom: "10px" }}
          />

          <select
            value={form.category}
            onChange={e => setForm({...form, category: e.target.value})}
            style={{ width: "100%", marginBottom: "10px" }}
          >
            <option value="admin">Admin</option>
            <option value="sport">Sport</option>
            <option value="kultuur">Kultuur</option>
            <option value="eksamen">Eksamen</option>
          </select>

          <button onClick={saveEvent}>Stoor</button>
          <button onClick={() => setShowForm(false)}>Kanselleer</button>
        </div>
      )}

      {/* WEEK DAYS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gap: "5px"
      }}>
        {["Son","Man","Dins","Woens","Don","Vry","Sat"].map(d => (
          <div key={d} style={{
            fontWeight: "bold",
            textAlign: "center",
            padding: "10px",
            background: "#d4af37",
            color: "#000"
          }}>
            {d}
          </div>
        ))}

        {/* DAYS */}
        {Array.from({ length: 31 }, (_, i) => i + 1).map(day => {
          const dayEvents = events.filter(e => {
            if (!e.date) return false;
            return parseInt(e.date.split("-")[2]) === day;
          });

          return (
            <div key={day} style={{
              minHeight: "110px",
              border: "1px solid #ccc",
              padding: "5px",
              background: "#fff",
              borderRadius: "6px"
            }}>
              <strong>{day}</strong>

              {dayEvents.map((e, i) => (
                <div key={i} style={{
                  marginTop: "5px",
                  padding: "4px",
                  background: getColor(e.category),
                  color: "#fff",
                  borderRadius: "5px",
                  fontSize: "12px"
                }}>
                  {e.title}
                  <br/>
                  <small>{e.time}</small>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;
