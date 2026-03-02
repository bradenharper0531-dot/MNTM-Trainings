import { useState, useEffect } from "react";

const ACCENT = "#C9A84C";
const ACCENT_DIM = "#a8873a";
const BG = "#0D1117";
const SURFACE = "#161B22";
const SURFACE2 = "#1E242D";
const BORDER = "#2A3140";
const TEXT = "#E6EDF3";
const TEXT_DIM = "#8B949E";

const APPOINTMENT_TYPES = ["Deal Review", "Pipeline Check", "Strategy Call", "Other"];

function generateTimeSlots() {
  const slots = [];
  for (let h = 10; h < 19; h++) {
    slots.push(`${h === 12 ? 12 : h > 12 ? h - 12 : h}:00 ${h < 12 ? "AM" : "PM"}`);
    if (h < 18 || true) slots.push(`${h === 12 ? 12 : h > 12 ? h - 12 : h}:30 ${h < 12 ? "AM" : "PM"}`);
  }
  // 10am to 7pm, 30 min increments
  const result = [];
  let hour = 10, min = 0;
  while (hour < 19) {
    const displayHour = hour > 12 ? hour - 12 : hour;
    const ampm = hour < 12 ? "AM" : "PM";
    result.push(`${displayHour}:${min === 0 ? "00" : "30"} ${ampm}`);
    min += 30;
    if (min === 60) { min = 0; hour++; }
  }
  return result;
}

const TIME_SLOTS = generateTimeSlots();

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export default function BookingCalendar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookings, setBookings] = useState({});
  const [step, setStep] = useState("calendar"); // calendar | timepicker | form | confirm
  const [form, setForm] = useState({ name: "", phone: "", type: "Deal Review" });
  const [animating, setAnimating] = useState(false);
  const [lastConfirmed, setLastConfirmed] = useState(null);

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDay = (month, year) => new Date(year, month, 1).getDay();

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
    setSelectedDate(null);
    setStep("calendar");
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
    setSelectedDate(null);
    setStep("calendar");
  };

  const dateKey = (d) => `${currentYear}-${currentMonth + 1}-${d}`;

  const isWeekend = (day) => {
    const d = new Date(currentYear, currentMonth, day).getDay();
    return d === 0 || d === 6;
  };

  const isPast = (day) => {
    const d = new Date(currentYear, currentMonth, day);
    d.setHours(0,0,0,0);
    const t = new Date(); t.setHours(0,0,0,0);
    return d < t;
  };

  const bookedSlots = (day) => bookings[dateKey(day)] || [];

  const handleDayClick = (day) => {
    if (isWeekend(day) || isPast(day)) return;
    setSelectedDate(day);
    setSelectedTime(null);
    setAnimating(true);
    setTimeout(() => setAnimating(false), 50);
    setStep("timepicker");
  };

  const handleTimeSelect = (time) => {
    if (bookedSlots(selectedDate).includes(time)) return;
    setSelectedTime(time);
    setStep("form");
  };

  const handleBook = () => {
    if (!form.name || !form.phone) return;
    const key = dateKey(selectedDate);
    setBookings(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), selectedTime]
    }));
    setLastConfirmed({ date: selectedDate, time: selectedTime, ...form });
    setStep("confirm");
    setForm({ name: "", phone: "", type: "Deal Review" });
  };

  const resetToCalendar = () => {
    setStep("calendar");
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDay(currentMonth, currentYear);
  const cells = Array(firstDay).fill(null).concat(Array.from({length: daysInMonth}, (_, i) => i + 1));
  while (cells.length % 7 !== 0) cells.push(null);

  const hasBooking = (day) => day && bookedSlots(day).length > 0;

  const panelVisible = step !== "calendar";

  return (
    <div style={{
      minHeight: "100vh",
      background: BG,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${SURFACE}; }
        ::-webkit-scrollbar-thumb { background: ${BORDER}; border-radius: 2px; }
        .day-cell:hover { background: ${SURFACE2} !important; border-color: ${ACCENT} !important; }
        .time-slot:hover { background: ${SURFACE2} !important; border-color: ${ACCENT} !important; color: ${ACCENT} !important; }
        .book-btn:hover { background: ${ACCENT_DIM} !important; transform: translateY(-1px); }
        .nav-btn:hover { border-color: ${ACCENT} !important; color: ${ACCENT} !important; }
        .input-field:focus { border-color: ${ACCENT} !important; outline: none; }
        .select-field:focus { border-color: ${ACCENT} !important; outline: none; }
        .back-link:hover { color: ${ACCENT} !important; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .slide-in { animation: slideIn 0.3s ease forwards; }
        .fade-up { animation: fadeUp 0.4s ease forwards; }
        .confirm-icon { animation: fadeUp 0.5s ease forwards; }
      `}</style>

      <div style={{
        width: "100%",
        maxWidth: 900,
        background: SURFACE,
        borderRadius: 20,
        border: `1px solid ${BORDER}`,
        overflow: "hidden",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        display: "flex",
        flexDirection: "column",
      }}>

        {/* Header */}
        <div style={{
          padding: "28px 36px 24px",
          borderBottom: `1px solid ${BORDER}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: `linear-gradient(135deg, ${SURFACE} 0%, #1a2030 100%)`,
        }}>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 700, color: TEXT, letterSpacing: "-0.5px" }}>
              MNTM Trainings
            </div>
            <div style={{ color: TEXT_DIM, fontSize: 13, marginTop: 4, fontWeight: 300 }}>
              Select a date & time that works for you
            </div>
          </div>
          <div style={{
            background: `linear-gradient(135deg, ${ACCENT}22, ${ACCENT}11)`,
            border: `1px solid ${ACCENT}44`,
            borderRadius: 10,
            padding: "8px 16px",
            fontSize: 12,
            color: ACCENT,
            fontWeight: 500,
            letterSpacing: "0.5px",
          }}>
            MON – FRI &nbsp;·&nbsp; 10 AM – 7 PM
          </div>
        </div>

        <div style={{ display: "flex", flex: 1 }}>

          {/* Calendar */}
          <div style={{ flex: 1, padding: "28px 32px", minWidth: 0 }}>

            {/* Month Nav */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <button className="nav-btn" onClick={prevMonth} style={{
                background: "none", border: `1px solid ${BORDER}`, borderRadius: 8,
                color: TEXT_DIM, width: 36, height: 36, cursor: "pointer",
                fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
              }}>‹</button>
              <div style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 22, fontWeight: 600, color: TEXT, letterSpacing: "-0.3px"
              }}>
                {MONTHS[currentMonth]} <span style={{ color: ACCENT }}>{currentYear}</span>
              </div>
              <button className="nav-btn" onClick={nextMonth} style={{
                background: "none", border: `1px solid ${BORDER}`, borderRadius: 8,
                color: TEXT_DIM, width: 36, height: 36, cursor: "pointer",
                fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
              }}>›</button>
            </div>

            {/* Day Headers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 8 }}>
              {DAYS.map(d => (
                <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 600, color: TEXT_DIM, letterSpacing: "1px", paddingBottom: 8 }}>
                  {d.toUpperCase()}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
              {cells.map((day, i) => {
                if (!day) return <div key={i} />;
                const weekend = isWeekend(day);
                const past = isPast(day);
                const disabled = weekend || past;
                const isSelected = selectedDate === day && step !== "confirm";
                const booked = hasBooking(day);
                const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();

                return (
                  <div
                    key={i}
                    className={!disabled ? "day-cell" : ""}
                    onClick={() => !disabled && handleDayClick(day)}
                    style={{
                      aspectRatio: "1",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 10,
                      border: `1px solid ${isSelected ? ACCENT : BORDER}`,
                      background: isSelected ? `${ACCENT}18` : SURFACE,
                      cursor: disabled ? "default" : "pointer",
                      opacity: disabled ? 0.3 : 1,
                      transition: "all 0.15s",
                      position: "relative",
                      gap: 3,
                    }}
                  >
                    <span style={{
                      fontSize: 14, fontWeight: isToday ? 600 : 400,
                      color: isSelected ? ACCENT : isToday ? TEXT : TEXT,
                    }}>{day}</span>
                    {booked && !disabled && (
                      <div style={{
                        width: 5, height: 5, borderRadius: "50%",
                        background: ACCENT, opacity: 0.8,
                      }} />
                    )}
                    {isToday && (
                      <div style={{
                        position: "absolute", bottom: 4,
                        width: 4, height: 4, borderRadius: "50%",
                        background: isSelected ? ACCENT : TEXT_DIM,
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Side Panel */}
          {panelVisible && (
            <div className="slide-in" style={{
              width: 300,
              borderLeft: `1px solid ${BORDER}`,
              background: `linear-gradient(180deg, ${SURFACE2} 0%, ${SURFACE} 100%)`,
              display: "flex",
              flexDirection: "column",
            }}>

              {/* Time Picker */}
              {(step === "timepicker") && (
                <div style={{ padding: "28px 24px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 11, color: ACCENT, fontWeight: 600, letterSpacing: "1.5px", marginBottom: 6 }}>SELECTED DATE</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 600, color: TEXT }}>
                      {MONTHS[currentMonth]} {selectedDate}, {currentYear}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: TEXT_DIM, fontWeight: 600, letterSpacing: "1px", marginBottom: 12 }}>AVAILABLE TIMES</div>
                  <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
                    {TIME_SLOTS.map(slot => {
                      const taken = bookedSlots(selectedDate).includes(slot);
                      return (
                        <button
                          key={slot}
                          className={!taken ? "time-slot" : ""}
                          onClick={() => !taken && handleTimeSelect(slot)}
                          style={{
                            background: taken ? `${BORDER}55` : SURFACE,
                            border: `1px solid ${taken ? BORDER : BORDER}`,
                            borderRadius: 8,
                            padding: "10px 14px",
                            color: taken ? TEXT_DIM : TEXT,
                            fontSize: 13,
                            fontWeight: 400,
                            cursor: taken ? "not-allowed" : "pointer",
                            textAlign: "left",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            transition: "all 0.15s",
                            opacity: taken ? 0.5 : 1,
                          }}
                        >
                          {slot}
                          {taken && <span style={{ fontSize: 10, color: TEXT_DIM, letterSpacing: "0.5px" }}>BOOKED</span>}
                        </button>
                      );
                    })}
                  </div>
                  <button className="back-link" onClick={resetToCalendar} style={{
                    background: "none", border: "none", color: TEXT_DIM, fontSize: 12,
                    cursor: "pointer", marginTop: 16, textAlign: "left", padding: 0,
                    transition: "color 0.15s",
                  }}>← Back to calendar</button>
                </div>
              )}

              {/* Booking Form */}
              {step === "form" && (
                <div className="fade-up" style={{ padding: "28px 24px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 11, color: ACCENT, fontWeight: 600, letterSpacing: "1.5px", marginBottom: 6 }}>YOUR APPOINTMENT</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 600, color: TEXT }}>
                      {MONTHS[currentMonth]} {selectedDate}
                    </div>
                    <div style={{ fontSize: 13, color: TEXT_DIM, marginTop: 2 }}>{selectedTime}</div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
                    <div>
                      <label style={{ fontSize: 11, color: TEXT_DIM, fontWeight: 600, letterSpacing: "1px", display: "block", marginBottom: 6 }}>YOUR NAME</label>
                      <input
                        className="input-field"
                        value={form.name}
                        onChange={e => setForm(f => ({...f, name: e.target.value}))}
                        placeholder="Full name"
                        style={{
                          width: "100%", background: SURFACE, border: `1px solid ${BORDER}`,
                          borderRadius: 8, padding: "10px 12px", color: TEXT, fontSize: 13,
                          transition: "border-color 0.15s",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: TEXT_DIM, fontWeight: 600, letterSpacing: "1px", display: "block", marginBottom: 6 }}>PHONE NUMBER</label>
                      <input
                        className="input-field"
                        value={form.phone}
                        onChange={e => setForm(f => ({...f, phone: e.target.value}))}
                        placeholder="(555) 000-0000"
                        style={{
                          width: "100%", background: SURFACE, border: `1px solid ${BORDER}`,
                          borderRadius: 8, padding: "10px 12px", color: TEXT, fontSize: 13,
                          transition: "border-color 0.15s",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: TEXT_DIM, fontWeight: 600, letterSpacing: "1px", display: "block", marginBottom: 6 }}>MEETING TYPE</label>
                      <select
                        className="select-field"
                        value={form.type}
                        onChange={e => setForm(f => ({...f, type: e.target.value}))}
                        style={{
                          width: "100%", background: SURFACE, border: `1px solid ${BORDER}`,
                          borderRadius: 8, padding: "10px 12px", color: TEXT, fontSize: 13,
                          transition: "border-color 0.15s", cursor: "pointer",
                        }}
                      >
                        {APPOINTMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  <button
                    className="book-btn"
                    onClick={handleBook}
                    disabled={!form.name || !form.phone}
                    style={{
                      marginTop: 20,
                      background: ACCENT,
                      border: "none",
                      borderRadius: 10,
                      padding: "13px",
                      color: "#0D1117",
                      fontSize: 13,
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      cursor: !form.name || !form.phone ? "not-allowed" : "pointer",
                      opacity: !form.name || !form.phone ? 0.5 : 1,
                      transition: "all 0.2s",
                      width: "100%",
                    }}
                  >
                    Confirm Booking
                  </button>
                  <button className="back-link" onClick={() => setStep("timepicker")} style={{
                    background: "none", border: "none", color: TEXT_DIM, fontSize: 12,
                    cursor: "pointer", marginTop: 12, textAlign: "left", padding: 0,
                    transition: "color 0.15s",
                  }}>← Change time</button>
                </div>
              )}

              {/* Confirmation */}
              {step === "confirm" && lastConfirmed && (
                <div className="fade-up" style={{ padding: "28px 24px", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                  <div className="confirm-icon" style={{
                    width: 56, height: 56, borderRadius: "50%",
                    background: `${ACCENT}22`, border: `1px solid ${ACCENT}66`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 24, marginBottom: 20,
                  }}>✓</div>
                  <div style={{ fontSize: 11, color: ACCENT, fontWeight: 600, letterSpacing: "1.5px", marginBottom: 10 }}>BOOKING CONFIRMED</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 600, color: TEXT, marginBottom: 6 }}>
                    {MONTHS[currentMonth]} {lastConfirmed.date}, {currentYear}
                  </div>
                  <div style={{ fontSize: 14, color: TEXT_DIM, marginBottom: 20 }}>{lastConfirmed.time}</div>

                  <div style={{
                    background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 12,
                    padding: "16px", width: "100%", marginBottom: 20, textAlign: "left",
                  }}>
                    {[
                      ["Rep", lastConfirmed.name],
                      ["Phone", lastConfirmed.phone],
                      ["Type", lastConfirmed.type],
                    ].map(([label, val]) => (
                      <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 12 }}>
                        <span style={{ color: TEXT_DIM, fontWeight: 600, letterSpacing: "0.5px" }}>{label.toUpperCase()}</span>
                        <span style={{ color: TEXT }}>{val}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    className="book-btn"
                    onClick={resetToCalendar}
                    style={{
                      background: ACCENT, border: "none", borderRadius: 10,
                      padding: "12px 24px", color: "#0D1117", fontSize: 13,
                      fontWeight: 600, cursor: "pointer", transition: "all 0.2s", width: "100%",
                    }}
                  >
                    Book Another
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
