import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Dashboard() {
  const [medications, setMedications] = useState([]);
  const [todayLog, setTodayLog] = useState({});
  const [profile, setProfile] = useState({ name: '' });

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

    const profileStored = localStorage.getItem('medcheck_profile');
    if (profileStored) {
      try {
        setProfile(JSON.parse(profileStored));
      } catch (e) { /* ignore */ }
    }

    // Build today's log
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

  const totalMeds = medications.length;
  const takenCount = Object.values(todayLog).filter(Boolean).length;
  const adherencePct = totalMeds > 0 ? Math.round((takenCount / totalMeds) * 100) : 0;

  // Interaction count from localStorage
  const interactionCount = parseInt(localStorage.getItem('medcheck_check_count') || '0');

  // Upcoming refills (within 7 days)
  const refillNeeded = medications.filter(m => {
    if (!m.refillDate) return false;
    const refill = new Date(m.refillDate);
    const diff = Math.ceil((refill - new Date()) / (1000 * 60 * 60 * 24));
    return diff <= 7 && diff >= 0;
  });

  const greeting = (() => {
    const hour = new Date().getHours();
    const name = profile.name ? `, ${profile.name.split(' ')[0]}!` : '!';
    if (hour < 12) return `Good morning${name} 👋`;
    if (hour < 17) return `Good afternoon${name} 👋`;
    return `Good evening${name} 👋`;
  })();

  return (
    <div>
      {/* The greeting is now shown in the top header via Layout */}

      {/* Today's Adherence */}
      <div className="card">
        <div className="card-header">
          <span>TODAY'S ADHERENCE</span>
          <span className={`badge ${adherencePct >= 75 ? 'badge-safe' : adherencePct >= 50 ? 'badge-caution' : 'badge-warning'}`}>
            {adherencePct}%
          </span>
        </div>
        <div className="adherence-bar">
          <div className="adherence-fill" style={{ width: `${adherencePct}%` }}></div>
        </div>
        <p className="text-secondary" style={{ marginBottom: 0 }}>
          {takenCount} of {totalMeds} medications taken today
        </p>
      </div>

      {/* Empty state */}
      {totalMeds === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">💊</div>
          <h2>Welcome to MedCheck! 👋</h2>
          <p>Add your first medication to start tracking, checking interactions, and managing your health.</p>
          <Link to="/medications/add" className="btn btn-primary btn-lg">
            ➕ Add Your First Medication
          </Link>
        </div>
      ) : (
        <>
          {/* Upcoming Reminders */}
          <div className="card">
            <div className="card-header">
              <span>UPCOMING REMINDERS</span>
              <Link to="/reminders" className="btn btn-sm btn-secondary">View All</Link>
            </div>
            {medications.slice(0, 4).map(med => (
              <div key={med.id} className="med-item">
                <div className="med-item-status">
                  {todayLog[med.id] ? '✅' : '⏳'}
                </div>
                <div className="med-item-info">
                  <div className="med-item-name">{med.name} {med.dosage}</div>
                  <div className="med-item-detail">
                    {med.frequency}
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
            ))}
          </div>

          {/* Stats Grid */}
          <div className="stats-grid stats-grid-2">
            <div className="card" style={{ marginBottom: 0 }}>
              <div className="card-header" style={{ border: 'none', paddingBottom: 0, marginBottom: '0.5rem' }}>
                <span>⚠️ Interactions</span>
              </div>
              <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-warning)', marginBottom: '0.25rem' }}>
                {interactionCount}
              </p>
              <p className="text-secondary" style={{ marginBottom: 0 }}>checks performed</p>
              <Link to="/interactions" style={{ display: 'inline-block', marginTop: '0.5rem', fontWeight: 500 }}>
                Check Now →
              </Link>
            </div>
            <div className="card" style={{ marginBottom: 0 }}>
              <div className="card-header" style={{ border: 'none', paddingBottom: 0, marginBottom: '0.5rem' }}>
                <span>📊 Weekly</span>
              </div>
              <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
                {adherencePct}%
              </p>
              <p className="text-secondary" style={{ marginBottom: 0 }}>adherence rate</p>
              <Link to="/reminders" style={{ display: 'inline-block', marginTop: '0.5rem', fontWeight: 500 }}>
                Details →
              </Link>
            </div>
          </div>

          {/* Refill Alerts */}
          {refillNeeded.length > 0 && (
            <div className="card card-accent-orange">
              <div className="card-header" style={{ color: 'var(--color-warning)' }}>
                <span>⚠️ Refills Needed</span>
              </div>
              {refillNeeded.map(med => (
                <div key={med.id} className="med-item" style={{ border: 'none', padding: '0.5rem 0' }}>
                  <div className="med-item-info">
                    <div className="med-item-name" style={{ fontSize: 'var(--text-base)' }}>{med.name}</div>
                    <div className="med-item-detail">
                      {Math.ceil((new Date(med.refillDate) - new Date()) / (1000 * 60 * 60 * 24))} days left
                    </div>
                  </div>
                  <button className="btn btn-sm btn-secondary" style={{ minHeight: '40px' }}>Order Refill</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Dashboard;