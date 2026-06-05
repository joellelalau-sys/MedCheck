import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Reminders() {
  const [medications, setMedications] = useState([]);
  const [todayLog, setTodayLog] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('medcheck_medications');
    if (stored) {
      try {
        const meds = JSON.parse(stored);
        setMedications(meds);
      } catch (e) {
        console.error('Error loading medications:', e);
      }
    }

    // Load today's log
    const today = new Date().toDateString();
    const log = {};
    meds.forEach(m => {
      const taken = localStorage.getItem(`medcheck_taken_${m.id}`);
      log[m.id] = taken === today;
    });
    setTodayLog(log);
  }, []);

  const handleMarkTaken = (medId) => {
    const today = new Date().toDateString();
    localStorage.setItem(`medcheck_taken_${medId}`, today);
    setTodayLog(prev => ({ ...prev, [medId]: true }));
  };

  const getTimeSlots = () => {
    const slots = [
      { label: 'Morning', emoji: '🌅', time: '8:00 AM' },
      { label: 'Afternoon', emoji: '☀️', time: '1:00 PM' },
      { label: 'Evening', emoji: '🌆', time: '8:00 PM' },
      { label: 'Bedtime', emoji: '🌙', time: '10:00 PM' },
    ];

    return slots.map(slot => ({
      ...slot,
      meds: medications.filter(m => m.timeOfDay === slot.label),
    }));
  };

  const timeSlots = getTimeSlots();

  // Refill reminders
  const refillNeeded = medications.filter(m => {
    if (!m.refillDate) return false;
    const refill = new Date(m.refillDate);
    const diff = Math.ceil((refill - new Date()) / (1000 * 60 * 60 * 24));
    return diff <= 7;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ marginBottom: 0 }}>Reminders</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? '✕ Cancel' : '➕ Add New'}
        </button>
      </div>

      {medications.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">🔔</div>
          <h2>No reminders yet</h2>
          <p>Add medications first to create pill and refill reminders.</p>
          <Link to="/medications" className="btn btn-primary">Go to Medications</Link>
        </div>
      ) : (
        <>
          {/* Pill Reminders */}
          <div className="card">
            <div className="card-header">
              <span>Today's Schedule</span>
              <span className="badge badge-info">
                {Object.values(todayLog).filter(Boolean).length} of {medications.length} taken
              </span>
            </div>

            {timeSlots.map(slot => (
              <div key={slot.label} style={{ marginBottom: '1rem' }}>
                <h3 style={{ fontSize: 'var(--text-base)', marginBottom: '0.5rem' }}>
                  {slot.emoji} {slot.label} — {slot.time}
                </h3>
                {slot.meds.length === 0 ? (
                  <p className="text-secondary" style={{ padding: '0.5rem 0' }}>
                    No medications scheduled
                  </p>
                ) : (
                  slot.meds.map(med => (
                    <div key={med.id} className="med-item">
                      <div className="med-item-status">
                        {todayLog[med.id] ? '✅' : '⏳'}
                      </div>
                      <div className="med-item-info">
                        <div className="med-item-name">{med.name}</div>
                        <div className="med-item-detail">
                          {med.dosage} · {med.frequency}
                          {med.notes && ` · 📝 ${med.notes}`}
                        </div>
                      </div>
                      <div className="med-item-actions">
                        {todayLog[med.id] ? (
                          <span className="badge badge-safe">Taken ✓</span>
                        ) : (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handleMarkTaken(med.id)}
                            style={{ minHeight: '44px' }}
                          >
                            Mark Taken
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>

          {/* Refill Reminders */}
          <div className="card">
            <div className="card-header">
              <span>Refill Reminders</span>
            </div>
            {refillNeeded.length === 0 ? (
              <p className="text-secondary">No refills needed in the next 7 days.</p>
            ) : (
              refillNeeded.map(med => (
                <div key={med.id} className="med-item card-accent-orange">
                  <div className="med-item-status">🔄</div>
                  <div className="med-item-info">
                    <div className="med-item-name">{med.name}</div>
                    <div className="med-item-detail">
                      Refill by: {new Date(med.refillDate).toLocaleDateString()} ·{' '}
                      {Math.ceil((new Date(med.refillDate) - new Date()) / (1000 * 60 * 60 * 24))} days remaining
                    </div>
                  </div>
                  <div className="med-item-actions">
                    <button className="btn btn-sm btn-secondary" style={{ minHeight: '44px' }}>
                      Mark Refilled
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* Show all upcoming refills */}
            {medications.filter(m => m.refillDate).length > 0 && (
              <details style={{ marginTop: '1rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 500, color: 'var(--color-text-secondary)' }}>
                  View all upcoming refills
                </summary>
                {medications.filter(m => m.refillDate).map(med => (
                  <div key={med.id} className="med-item" style={{ marginTop: '0.5rem' }}>
                    <div className="med-item-info">
                      <div className="med-item-name">{med.name}</div>
                      <div className="med-item-detail">
                        Refill: {new Date(med.refillDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </details>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Reminders;