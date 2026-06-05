import { useState } from 'react';

function Profile() {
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
    };
  });

  const [saved, setSaved] = useState(false);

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
    });
    setSaved(true);
  };

  return (
    <div>
      <h1>Profile & Settings</h1>

      <form onSubmit={handleSave}>
        <div className="card">
          <div className="card-header">Personal Information</div>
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
          </div>
        </div>

        <div className="card">
          <div className="card-header">Healthcare Provider</div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Doctor Name</label>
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

        <div className="card">
          <div className="card-header">Notification Preferences</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: 'var(--font-size-md)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={profile.notifyReminders}
                onChange={e => handleChange('notifyReminders', e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span>Pill reminders</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: 'var(--font-size-md)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={profile.notifyRefills}
                onChange={e => handleChange('notifyRefills', e.target.checked)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span>Refill reminders</span>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '0.75rem 2rem' }}>
            💾 Save Settings
          </button>
          {saved && <span className="alert alert-success" style={{ marginBottom: 0 }}>✅ Settings saved!</span>}
        </div>
      </form>

      <div className="card" style={{ marginTop: '2rem', borderColor: 'var(--color-danger)' }}>
        <div className="card-header" style={{ color: 'var(--color-danger)' }}>Danger Zone</div>
        <p>Clear all medication data, settings, and preferences. This cannot be undone.</p>
        <button className="btn btn-danger" onClick={handleClearData}>
          🗑️ Clear All Data
        </button>
      </div>
    </div>
  );
}

export default Profile;