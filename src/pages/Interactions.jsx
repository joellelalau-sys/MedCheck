import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { checkInteractions } from '../services/interactionChecker';
import drugs from '../data/drugs.json';

function Interactions() {
  const [medications, setMedications] = useState([]);
  const [selectedMeds, setSelectedMeds] = useState([]);
  const [results, setResults] = useState([]);
  const [checked, setChecked] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('medcheck_medications');
    if (stored) {
      try {
        setMedications(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading medications:', e);
      }
    }
  }, []);

  const handleToggleMed = (medId) => {
    setSelectedMeds(prev =>
      prev.includes(medId)
        ? prev.filter(id => id !== medId)
        : [...prev, medId]
    );
    setChecked(false);
    setResults([]);
  };

  const selectAll = () => {
    setSelectedMeds(medications.map(m => m.id));
    setChecked(false);
    setResults([]);
  };

  // Small helper just for the category badge (static data only)
  const findCategory = (name) => {
    const normalized = name.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '');
    const drug = drugs.find(d =>
      d.name.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '') === normalized ||
      (d.genericName || '').toLowerCase().trim().replace(/[^a-z0-9\s]/g, '') === normalized
    );
    return drug ? drug.category : null;
  };

  const handleCheck = async () => {
    if (selectedMeds.length < 2) {
      alert('Please select at least 2 medications to check for interactions.');
      return;
    }

    setChecking(true);

    const selectedMedObjects = selectedMeds.map(id =>
      medications.find(m => m.id === id)
    ).filter(Boolean);

    try {
      // Use the service layer — tries OpenFDA first, falls back to static data
      const interactionResults = await checkInteractions(selectedMedObjects);

      setResults(interactionResults);
      setChecked(true);

      // Track check count
      const checkCount = parseInt(localStorage.getItem('medcheck_check_count') || '0') + 1;
      localStorage.setItem('medcheck_check_count', checkCount.toString());
    } catch (error) {
      console.error('Interaction check failed:', error);
      alert('Unable to check interactions at this time. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const getSeverityInfo = (severity) => {
    const map = {
      warning: { label: 'Warning — Seek Medical Advice', className: 'badge-warning', icon: '❌' },
      caution: { label: 'Caution — Monitor Closely', className: 'badge-caution', icon: '⚠️' },
      safe: { label: 'Safe — No Significant Interaction', className: 'badge-safe', icon: '✅' },
      info: { label: 'Information Only', className: 'badge-info', icon: 'ℹ️' },
    };
    return map[severity] || map.info;
  };

  const hasWarning = results.some(r => r.severity === 'warning');
  const hasCaution = results.some(r => r.severity === 'caution');

  return (
    <div>
      <h1>Interaction Checker</h1>
      <p>Select medications to check for potential drug-drug interactions. Results are color-coded by severity.</p>

      {medications.length < 2 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">💊</div>
          <h2>Add at least 2 medications</h2>
          <p>You need at least 2 medications in your list to check for interactions.</p>
          <Link to="/medications" className="btn btn-primary">Go to Medications</Link>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="card-header">
              <span>Your Medications ({selectedMeds.length} selected)</span>
              <button className="btn btn-sm btn-secondary" onClick={selectAll}>
                Select All
              </button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              {medications.map(med => {
                const category = findCategory(med.name);
                return (
                  <label
                    key={med.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem 1rem',
                      marginBottom: '0.5rem',
                      border: '2px solid var(--color-border)',
                      borderRadius: 'var(--btn-radius)',
                      cursor: 'pointer',
                      background: selectedMeds.includes(med.id) ? 'var(--color-primary-light)' : 'transparent',
                      fontWeight: selectedMeds.includes(med.id) ? 600 : 400,
                      minHeight: '48px',
                      fontSize: 'var(--text-base)',
                      transition: 'background 0.15s',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMeds.includes(med.id)}
                      onChange={() => handleToggleMed(med.id)}
                      style={{ width: '20px', height: '20px', cursor: 'pointer', flexShrink: 0 }}
                    />
                    <span style={{ flex: 1 }}>
                      {med.name} ({med.dosage})
                    </span>
                    {category && (
                      <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                        {category}
                      </span>
                    )}
                    {!category && (
                      <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                        No data
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            <button
              className="btn btn-primary btn-lg"
              onClick={handleCheck}
              disabled={selectedMeds.length < 2 || checking}
              style={{ justifyContent: 'center', width: '100%' }}
            >
              {checking ? '⏳ Checking...' : '🔍 Check for Interactions'}
            </button>
          </div>

          {/* Results */}
          {checked && (
            <div className="card">
              <div className="card-header">
                <span>Results</span>
                {hasWarning && <span className="badge badge-warning">⚠️ Warning interactions found</span>}
                {!hasWarning && hasCaution && <span className="badge badge-caution">⚠️ Mild interactions found</span>}
                {!hasWarning && !hasCaution && <span className="badge badge-safe">✅ No issues found</span>}
              </div>

              {results.length > 0 ? (
                results.map((result, idx) => {
                  const severityInfo = getSeverityInfo(result.severity);
                  return (
                    <div key={idx} className={`interaction-item ${result.severity}`} style={{ marginBottom: '0.75rem' }}>
                      <div className="interaction-drugs">
                        <span>{severityInfo.icon}</span>
                        <span>{result.drug1} ↔ {result.drug2}</span>
                        <span className={`badge ${severityInfo.className}`}>
                          {severityInfo.label}
                        </span>
                      </div>
                      <p className="interaction-desc">{result.description}</p>
                    </div>
                  );
                })
              ) : (
                <div className="alert alert-success">
                  <span className="alert-icon">✅</span>
                  <div className="alert-content">
                    <div className="alert-title">No interactions found</div>
                    <p style={{ marginBottom: 0 }}>No known interactions detected between your selected medications. Always consult your pharmacist to be sure.</p>
                  </div>
                </div>
              )}

              {/* Premium Feature Preview */}
              <div className="premium-banner">
                <h3>🌟 Food & OTC Interaction Check</h3>
                <p>Upgrade to Premium to check interactions with food, alcohol, and over-the-counter medications.</p>
                <button className="btn btn-primary">✨ Upgrade to Premium</button>
              </div>

              <div className="alert alert-warning" style={{ marginTop: '0.5rem' }}>
                <span className="alert-icon">⚠️</span>
                <div className="alert-content">
                  <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                    This tool provides general information only and does NOT replace professional medical advice. Always consult your doctor or pharmacist about potential drug interactions.
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Interactions;