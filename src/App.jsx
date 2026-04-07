import React, { useState, useEffect } from "react";

const MONTHS = [
  "Januarie","Februarie","Maart","April","Mei","Junie",
  "Julie","Augustus","September","Oktober","November","Desember"
];

const WEEKDAYS = ["Son","Ma","Di","Wo","Do","Vr","Sa"];

const CATEGORY_CONFIG = {
  sport:     { label: "🏆 Sport", bg: "#e8f5ee", color: "#1a6b3a", border: "#1a6b3a" },
  akademies: { label: "📚 Akademies", bg: "#e8eef5", color: "#1a3a6b", border: "#1a3a6b" },
  kultuur:   { label: "🎭 Kultuur", bg: "#f5e8f4", color: "#7b1a6b", border: "#7b1a6b" },
  eksamen:   { label: "✏️ Eksamen", bg: "#faeee8", color: "#8b3a0f", border: "#8b3a0f" },
  admin:     { label: "📋 Admin", bg: "#f5f5e8", color: "#4a4a1a", border: "#4a4a1a" },
};

function fmt(y, m, d) {
  const date = new Date(y, m, d);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

const today = new Date();
const todayStr = fmt(today.getFullYear(), today.getMonth(), today.getDate());

const SAMPLE_EVENTS = [
  { id:1, date: fmt(today.getFullYear(), today.getMonth(), today.getDate()), title:"Bestuursvergadering", category:"admin", time:"14:00", note:"Personeelkamer", grade:"" },
  { id:2, date: fmt(today.getFullYear(), today.getMonth(), today.getDate()+2), title:"Rugbyproewe – 1ste Span", category:"sport", time:"15:00", note:"Rugbyveld", grade:"Gr 9–12" },
  { id:3, date: fmt(today.getFullYear(), today.getMonth(), today.getDate()+5), title:"Oueraand Gr 8", category:"admin", time:"18:00", note:"Saal", grade:"Gr 8" },
  { id:4, date: fmt(today.getFullYear(), today.getMonth(), today.getDate()+7), title:"Gr 12 Mondelinge Eksamen", category:"eksamen", time:"08:00", note:"Klaskamers", grade:"Gr 12" },
];

export default function App() {
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem("fichardtpark-kalender-gebeure");
      return saved ? JSON.parse(saved) : SAMPLE_EVENTS;
    } catch {
      return SAMPLE_EVENTS;
    }
  });

  const [selectedDate, setSelectedDate] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    date:"",
    title:"",
    category:"sport",
    time:"",
    note:"",
    grade:""
  });

  useEffect(() => {
    localStorage.setItem("fichardtpark-kalender-gebeure", JSON.stringify(events));
  }, [events]);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fichardtpark-kalender-gebeure.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported)) {
          setEvents(imported);
          alert("Gebeure suksesvol ingevoer!");
        } else {
          alert("Hierdie lêer is nie reg nie.");
        }
      } catch {
        alert("Kon nie die lêer lees nie.");
      }
    };
    reader.readAsText(file);
  };

  const changeMonth = (dir) => {
    let m = currentMonth + dir;
    let y = currentYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setCurrentMonth(m);
    setCurrentYear(y);
  };

  const getEventsForDate = (dateStr) =>
    events.filter(e => e.date === dateStr && (activeFilter === "all" || e.category === activeFilter));

  const openAdd = () => {
    setEditingId(null);
    setForm({
      date: selectedDate || todayStr,
      title:"",
      category:"sport",
      time:"",
      note:"",
      grade:""
    });
    setShowModal(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev.id);
    setForm({ ...ev });
    setShowModal(true);
  };

  const saveEvent = () => {
    if (!form.title.trim() || !form.date) {
      alert("Vul asseblief ten minste die datum en beskrywing in.");
      return;
    }

    if (editingId) {
      setEvents(prev => prev.map(e => e.id === editingId ? { ...form, id: editingId } : e));
    } else {
      setEvents(prev => [...prev, { ...form, id: Date.now() }]);
    }

    setShowModal(false);
  };

  const deleteEvent = (id) => {
    if (window.confirm("Wil jy hierdie geleentheid verwyder?")) {
      setEvents(prev => prev.filter(e => e.id !== id));
    }
  };

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrev = new Date(currentYear, currentMonth, 0).getDate();
  const cells = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrev - i, month: currentMonth - 1, year: currentYear, other: true });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, month: currentMonth, year: currentYear, other: false });
  }

  const remaining = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);

  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, month: currentMonth + 1, year: currentYear, other: true });
  }

  const sidebarEvents = selectedDate
    ? getEventsForDate(selectedDate)
    : [...events].sort((a,b) => a.date.localeCompare(b.date)).slice(0, 12);

  return (
    <div style={{
      fontFamily:"Arial, sans-serif",
      background:"#f5f2ed",
      minHeight:"100vh",
      color:"#1a1a2e"
    }}>
      {/* HEADER */}
      <div style={{
        background:"#2B3990",
        boxShadow:"0 4px 20px rgba(0,0,0,0.25)"
      }}>
        <div style={{
          display:"flex",
          alignItems:"center",
          justifyContent:"space-between",
          padding:"20px 30px",
          borderBottom:"1px solid rgba(255,255,255,0.15)",
          flexWrap:"wrap",
          gap:"14px"
        }}>
          <div>
            <div style={{
              fontFamily:"Georgia, serif",
              fontSize:"40px",
              fontWeight:700,
              color:"#fff",
              lineHeight:1.1
            }}>
              Fichardtpark Hoërskool Kalender
            </div>
            <div style={{
              fontSize:"14px",
              color:"#F5A800",
              letterSpacing:"2px",
              textTransform:"uppercase",
              fontWeight:700,
              marginTop:"6px"
            }}>
              Glo · Werk · Dien
            </div>
          </div>

          <div style={{ display:"flex", gap:"10px", flexWrap:"wrap" }}>
            <button onClick={openAdd} style={{
              padding:"12px 18px",
              background:"#F5A800",
              color:"#2B3990",
              border:"none",
              borderRadius:"10px",
              fontWeight:700,
              fontSize:"15px",
              cursor:"pointer"
            }}>
              + Voeg Datum By
            </button>

            <button onClick={exportData} style={{
              padding:"12px 18px",
              background:"rgba(255,255,255,0.12)",
              color:"#fff",
              border:"1px solid rgba(255,255,255,0.2)",
              borderRadius:"10px",
              fontWeight:600,
              fontSize:"15px",
              cursor:"pointer"
            }}>
              Laai Data Af
            </button>

            <label style={{
              padding:"12px 18px",
              background:"rgba(255,255,255,0.12)",
              color:"#fff",
              border:"1px solid rgba(255,255,255,0.2)",
              borderRadius:"10px",
              fontWeight:600,
              fontSize:"15px",
              cursor:"pointer"
            }}>
              Laai Data Op
              <input type="file" accept="application/json" onChange={importData} style={{ display:"none" }} />
            </label>
          </div>
        </div>

        <div style={{
          display:"flex",
          alignItems:"center",
          justifyContent:"space-between",
          padding:"16px 30px"
        }}>
          <button onClick={() => changeMonth(-1)} style={{
            width:"42px",
            height:"42px",
            borderRadius:"50%",
            background:"rgba(255,255,255,0.1)",
            border:"1px solid rgba(255,255,255,0.2)",
            color:"#fff",
            fontSize:"18px",
            cursor:"pointer"
          }}>
            ←
          </button>

          <div style={{
            fontFamily:"Georgia, serif",
            fontSize:"32px",
            fontWeight:700,
            color:"#fff"
          }}>
            {MONTHS[currentMonth]} <span style={{ color:"#F5A800" }}>{currentYear}</span>
          </div>

          <button onClick={() => changeMonth(1)} style={{
            width:"42px",
            height:"42px",
            borderRadius:"50%",
            background:"rgba(255,255,255,0.1)",
            border:"1px solid rgba(255,255,255,0.2)",
            color:"#fff",
            fontSize:"18px",
            cursor:"pointer"
          }}>
            →
          </button>
        </div>

        <div style={{
          display:"flex",
          gap:"8px",
          flexWrap:"wrap",
          padding:"0 30px 18px"
        }}>
          {[["all","#888","Alles"], ...Object.entries(CATEGORY_CONFIG).map(([k,v]) => [k,v.border,v.label])].map(([key,col,lbl]) => (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              style={{
                padding:"8px 14px",
                borderRadius:"24px",
                border:`1px solid ${activeFilter===key ? col : "rgba(255,255,255,0.2)"}`,
                background: activeFilter===key ? "rgba(255,255,255,0.15)" : "transparent",
                color: activeFilter===key ? "#fff" : "rgba(255,255,255,0.85)",
                fontSize:"13px",
                fontWeight:700,
                cursor:"pointer"
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN */}
      <div style={{
        display:"grid",
        gridTemplateColumns:"minmax(0, 1fr) 360px",
        gap:"0",
        minHeight:"calc(100vh - 200px)"
      }}>
        {/* KALENDER */}
        <div style={{ padding:"24px 30px" }}>
          <div style={{
            display:"grid",
            gridTemplateColumns:"repeat(7, minmax(0, 1fr))",
            gap:"8px",
            marginBottom:"10px"
          }}>
            {WEEKDAYS.map(w => (
              <div key={w} style={{
                textAlign:"center",
                fontSize:"14px",
                fontWeight:700,
                color:"#666",
                padding:"10px 0",
                background:"#ece7df",
                borderRadius:"10px"
              }}>
                {w}
              </div>
            ))}
          </div>

          <div style={{
            display:"grid",
            gridTemplateColumns:"repeat(7, minmax(0, 1fr))",
            gap:"8px",
            alignItems:"stretch"
          }}>
            {cells.map((cell, i) => {
              const ds = fmt(cell.year, cell.month, cell.day);
              const dayEvs = getEventsForDate(ds);
              const isToday = ds === todayStr;
              const isSelected = ds === selectedDate;

              return (
                <div
                  key={i}
                  onClick={() => setSelectedDate(ds === selectedDate ? null : ds)}
                  style={{
                    background: isToday ? "#fffbf2" : "#fff",
                    borderRadius:"14px",
                    padding:"10px 8px",
                    cursor:"pointer",
                    border: isSelected ? "2px solid #2B3990" : isToday ? "2px solid #F5A800" : "1px solid #e5dfd5",
                    opacity: cell.other ? 0.45 : 1,
                    minHeight:"120px",
                    height:"120px",
                    display:"flex",
                    flexDirection:"column",
                    boxShadow:"0 1px 4px rgba(0,0,0,0.05)",
                    overflow:"hidden"
                  }}
                >
                  <div style={{
                    width:"32px",
                    height:"32px",
                    borderRadius:"50%",
                    display:"flex",
                    alignItems:"center",
                    justifyContent:"center",
                    fontSize:"16px",
                    fontWeight:700,
                    background: isToday ? "#F5A800" : "transparent",
                    color: isToday ? "#2B3990" : "#1a1a2e",
                    flexShrink:0
                  }}>
                    {cell.day}
                  </div>

                  <div style={{
                    marginTop:"8px",
                    display:"flex",
                    flexDirection:"column",
                    gap:"5px",
                    overflow:"hidden"
                  }}>
                    {dayEvs.slice(0,2).map(ev => (
                      <div key={ev.id} style={{
                        fontSize:"11px",
                        fontWeight:700,
                        padding:"5px 7px",
                        borderRadius:"7px",
                        background: CATEGORY_CONFIG[ev.category]?.bg || "#eee",
                        color: CATEGORY_CONFIG[ev.category]?.color || "#333",
                        whiteSpace:"nowrap",
                        overflow:"hidden",
                        textOverflow:"ellipsis"
                      }}>
                        {ev.title}
                      </div>
                    ))}
                    {dayEvs.length > 2 && (
                      <div style={{ fontSize:"11px", color:"#7a7a8c", fontWeight:700 }}>
                        +{dayEvs.length-2} meer
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* REGTERKANT */}
        <div style={{
          background:"#faf7f2",
          borderLeft:"1px solid #e8e2d8",
          padding:"24px 20px",
          overflowY:"auto"
        }}>
          <div style={{
            fontFamily:"Georgia, serif",
            fontSize:"28px",
            fontWeight:700,
            color:"#2B3990",
            marginBottom:"12px"
          }}>
            {selectedDate ? "Geselekteerde Datum" : "Belangrike Gebeure"}
          </div>

          {selectedDate && (
            <div style={{
              fontSize:"15px",
              fontWeight:600,
              color:"#666",
              marginBottom:"16px"
            }}>
              {selectedDate}
            </div>
          )}

          {sidebarEvents.length === 0 ? (
            <div style={{
              textAlign:"center",
              padding:"40px 10px",
              color:"#7a7a8c",
              fontSize:"16px"
            }}>
              Geen gebeure nie.
            </div>
          ) : sidebarEvents.map(ev => {
            const cfg = CATEGORY_CONFIG[ev.category] || {};
            return (
              <div key={ev.id} style={{
                background:"#fff",
                borderRadius:"14px",
                padding:"15px 16px",
                borderLeft:`5px solid ${cfg.border}`,
                boxShadow:"0 2px 10px rgba(0,0,0,0.06)",
                marginBottom:"12px"
              }}>
                <div style={{
                  fontSize:"12px",
                  fontWeight:700,
                  textTransform:"uppercase",
                  color:cfg.color,
                  marginBottom:"6px"
                }}>
                  {cfg.label}{ev.time ? ` · ${ev.time}` : ""}
                </div>

                <div style={{
                  fontSize:"18px",
                  fontWeight:700,
                  color:"#1a1a2e",
                  marginBottom:"6px"
                }}>
                  {ev.title}
                </div>

                <div style={{
                  fontSize:"13px",
                  color:"#666",
                  lineHeight:1.5
                }}>
                  📅 {ev.date}
                  {ev.grade ? ` · ${ev.grade}` : ""}
                  {ev.note ? ` · ${ev.note}` : ""}
                </div>

                <div style={{ display:"flex", gap:"8px", marginTop:"12px", flexWrap:"wrap" }}>
                  <button onClick={() => openEdit(ev)} style={{
                    padding:"8px 12px",
                    borderRadius:"8px",
                    border:"1px solid #ddd",
                    background:"#fff",
                    cursor:"pointer",
                    fontSize:"14px"
                  }}>
                    ✏️ Wysig
                  </button>

                  <button onClick={() => deleteEvent(ev.id)} style={{
                    padding:"8px 12px",
                    borderRadius:"8px",
                    border:"1px solid #ddd",
                    background:"#fff",
                    cursor:"pointer",
                    fontSize:"14px"
                  }}>
                    🗑️ Verwyder
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position:"fixed",
            inset:0,
            background:"rgba(13,27,42,0.72)",
            zIndex:1000,
            display:"flex",
            alignItems:"center",
            justifyContent:"center"
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background:"#fff",
              borderRadius:"22px",
              padding:"34px",
              width:"520px",
              maxWidth:"94vw",
              boxShadow:"0 30px 80px rgba(0,0,0,0.3)"
            }}
          >
            <h2 style={{
              fontFamily:"Georgia, serif",
              fontSize:"30px",
              color:"#2B3990",
              marginBottom:"24px",
              paddingBottom:"16px",
              borderBottom:"3px solid #F5A800"
            }}>
              {editingId ? "Wysig Geleentheid" : "Voeg Nuwe Datum By"}
            </h2>

            {[
              { label:"Datum", key:"date", type:"date" },
              { label:"Tyd (opsioneel)", key:"time", type:"time" },
              { label:"Beskrywing", key:"title", type:"text" },
              { label:"Grade (opsioneel)", key:"grade", type:"text" },
              { label:"Plek / Nota", key:"note", type:"text" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:"18px" }}>
                <label style={{
                  display:"block",
                  fontSize:"13px",
                  fontWeight:700,
                  color:"#444",
                  marginBottom:"7px"
                }}>
                  {f.label}
                </label>

                <input
                  type={f.type}
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  style={{
                    width:"100%",
                    padding:"12px 14px",
                    border:"2px solid #d9d3c7",
                    borderRadius:"10px",
                    fontSize:"16px",
                    background:"#fff",
                    color:"#111",
                    boxSizing:"border-box"
                  }}
                />
              </div>
            ))}

            <div style={{ marginBottom:"18px" }}>
              <label style={{
                display:"block",
                fontSize:"13px",
                fontWeight:700,
                color:"#444",
                marginBottom:"7px"
              }}>
                Kategorie
              </label>

              <select
                value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                style={{
                  width:"100%",
                  padding:"12px 14px",
                  border:"2px solid #d9d3c7",
                  borderRadius:"10px",
                  fontSize:"16px",
                  background:"#fff",
                  color:"#111"
                }}
              >
                {Object.entries(CATEGORY_CONFIG).map(([k,v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>

            <div style={{
              display:"flex",
              gap:"10px",
              justifyContent:"flex-end",
              marginTop:"28px",
              flexWrap:"wrap"
            }}>
              <button onClick={() => setShowModal(false)} style={{
                padding:"12px 20px",
                background:"#f0ede8",
                border:"none",
                borderRadius:"10px",
                fontWeight:700,
                fontSize:"15px",
                cursor:"pointer",
                color:"#333"
              }}>
                Kanselleer
              </button>

              <button onClick={saveEvent} style={{
                padding:"12px 20px",
                background:"#F5A800",
                border:"none",
                borderRadius:"10px",
                fontWeight:700,
                fontSize:"15px",
                cursor:"pointer",
                color:"#2B3990"
              }}>
                Stoor Datum
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}