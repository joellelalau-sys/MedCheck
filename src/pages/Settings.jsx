import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Settings() {
  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem('medcheck_profile');
    if (stored) {
      try { return JSON.parse(stored); }
      catch (e) { /* ignore */ }
    }
    return {
      name: '',
      email: '',
      doctorName: '',
      doctorPhone: '',
      pharmacy: '',
      pharmacyPhone: '',
      notifyRefills: true,
      notifyReminders: true,
      darkMode: false,
      largeText: false,
      timeFormat: '12h',
      units: 'mg',
    };
  });

  const [saved, setSaved] = useState(false);
  const [medCount, setMedCount] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('medcheck_medications');
    if (stored) {
      try { setMedCount(JSON.parse(stored).length); }
      catch (e) { /* ignore */ }
    }
  }, []);

  const handleChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('medcheck_profile', JSON.stringify(profile));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleClearData = () => {
    if (!window.confirm('Are you sure you want to clear all your data? This cannot be undone.')) return;
    const keys = Object.keys(localStorage).filter(k => k.startsWith('medcheck_'));
    keys.forEach(k => localStorage.removeItem(k));
    setProfile({
      name: '',
      email: '',
      doctorName: '',
      doctorPhone: '',
      pharmacy: '',
      pharmacyPhone: '',
      notifyRefills: true,
      notifyReminders: true,
      darkMode: false,
      largeText: false,
      timeFormat: '12h',
      units: 'mg',
    });
    setMedCount(0);
    setSaved(true);
  };

  return (
    <div>
      <h1>Profile & Settings</h1>

      {/* Profile Card */}
      <div className="card">
        <div className="card-header">
          <span>👤 Profile</span>
        </div>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'var(--color-primary-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto 1rem',
          }}>
            {profile.name ? profile.name.charAt(0).toUpperCase() : '👤'}
          </div>
          <Link to="/profile" className="btn btn-sm btn-secondary">Edit Profile</Link>
        </div>
      </div>

      {/* Account */}
      <div className="card">
        <div className="card-header">
          <span>💳 My Account</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="med-item" style={{ minHeight: '56px' }}>
            <span className="med-item-name" style={{ fontSize: '1rem' }}>Subscription</span>
            <span className="badge badge-neutral">Free Plan</span>
          </div>
          <button className="btn btn-primary btn-block" style={{ justifyContent: 'center' }}>
            ✨ Upgrade to Premium — $4.99/mo
          </button>
          <p className="text-secondary" style={{ textAlign: 'center', fontSize: '0.875rem' }}>
            {medCount} active medications · Free tier supports up to 5 medications
          </p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        {/* Personal Info */}
        <div className="card">
          <div className="card-header">📋 Personal Info</div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input
                className="form-input"
                placeholder="Jane Smith"
                value={profile.name}
                onChange={e => handleChange('name', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="jane@example.com"
                value={profile.email}
                onChange={e => handleChange('email', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Doctor</label>
              <input
                className="form-input"
                placeholder="Dr. Smith"
                value={profile.doctorName}
                onChange={e => handleChange('doctorName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Doctor Phone</label>
              <input
                className="form-input"
                type="tel"
                placeholder="(555) 123-4567"
                value={profile.doctorPhone}
                onChange={e => handleChange('doctorPhone', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Pharmacy</label>
              <input
                className="form-input"
                placeholder="CVS Pharmacy"
                value={profile.pharmacy}
                onChange={e => handleChange('pharmacy', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Pharmacy Phone</label>
              <input
                className="form-input"
                type="tel"
                placeholder="(555) 987-6543"
                value={profile.pharmacyPhone}
                onChange={e => handleChange('pharmacyPhone', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="card">
          <div className="card-header">🔧 Preferences</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label className="med-item" style={{ cursor: 'pointer', minHeight: '56px' }}>
              <span className="med-item-name" style={{ fontSize: '1rem' }}>🔔 Notifications</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={profile.notifyReminders}
                  onChange={e => handleChange('notifyReminders', e.target.checked)}
                  style={{ width: '20px', height: '20px' }}
                />
                Pill reminders
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={profile.notifyRefills}
                  onChange={e => handleChange('notifyRefills', e.target.checked)}
                  style={{ width: '20px', height: '20px' }}
                />
                Refill reminders
              </label>
            </label>

            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label">📏 Units</label>
              <select
                className="form-select"
                value={profile.units}
                onChange={e => handleChange('units', e.target.value)}
              >
                <option value="mg">mg</option>
                <option value="mcg">mcg (μg)</option>
                <option value="g">g</option>
                <option value="mL">mL</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label">🕐 Time Format</label>
              <select
                className="form-select"
                value={profile.timeFormat}
                onChange={e => handleChange('timeFormat', e.target.value)}
              >
                <option value="12h">12-hour (AM/PM)</option>
                <option value="24h">24-hour</option>
              </select>
            </div>

            <label className="med-item" style={{ cursor: 'pointer', minHeight: '56px' }}>
              <span className="med-item-name" style={{ fontSize: '1rem' }}>🔠 Large Text Mode</span>
              <input
                type="checkbox"
                checked={profile.largeText}
                onChange={e => handleChange('largeText', e.target.checked)}
                style={{ width: '20px', height: '20px' }}
              />
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ justifyContent: 'center', marginBottom: '1.5rem' }}>
          💾 Save Settings
        </button>
        {saved && (
          <div className="alert alert-success">✅ Settings saved successfully!</div>
        )}
      </form>

      {/* Danger Zone */}
      <div className="card card-accent-red">
        <div className="card-header" style={{ color: 'var(--color-danger)' }}>🚪 Data Management</div>
        <p>Clear all medication data, settings, and preferences. This cannot be undone.</p>
        <button className="btn btn-danger btn-block" style={{ justifyContent: 'center' }} onClick={handleClearData}>
          🗑️ Clear All Data
        </button>
      </div>

      <div className="text-secondary" style={{ textAlign: 'center', padding: '2rem 0', fontSize: '0.75rem' }}>
        MedCheck v1.0.0
      </div>
    </div>
  );
}

export default Settings;