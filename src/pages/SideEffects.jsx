import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSideEffects, getDrugInteractions, getWarnings } from '../services/drugApi';
import { getInteractionsForDrug } from '../services/interactionChecker';
import drugs from '../data/drugs.json';

function SideEffects() {
  const { medId } = useParams();
  const [medications, setMedications] = useState([]);
  const [expandedMed, setExpandedMed] = useState(medId || null);
  const [liveData, setLiveData] = useState({}); // { medId: { sideEffects, interactions, warnings, loading } }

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

  useEffect(() => {
    if (medId) setExpandedMed(medId);
  }, [medId]);

  const normalizeName = (name) => {
    return name.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  };

  const findDrug = (name) => {
    const normalized = normalizeName(name);
    return drugs.find(d => {
      return normalizeName(d.name) === normalized ||
             normalizeName(d.genericName) === normalized ||
             normalized.includes(normalizeName(d.name)) ||
             normalizeName(d.name).includes(normalized);
    });
  };

  const toggleExpand = async (id) => {
    const isExpanding = expandedMed !== id;
    setExpandedMed(isExpanding ? id : null);

    // If expanding and we haven't fetched live data yet, do it
    if (isExpanding && !liveData[id] && !(liveData[id]?.loading)) {
      const med = medications.find(m => m.id === id);
      if (med) {
        // Set loading state
        setLiveData(prev => ({ ...prev, [id]: { loading: true } }));

        try {
          // Fetch from OpenFDA in parallel
          const [sideEffects, interactions, warnings] = await Promise.all([
            getSideEffects(med.name || med.genericName),
            getDrugInteractions(med.name || med.genericName),
            getWarnings(med.name || med.genericName),
          ]);

          // Parse interactions text into structured format for display
          const parsedInteractions = interactions ? [{
            severity: 'info',
            description: interactions,
            source: 'openfda',
          }] : [];

          // Get static interactions for comparison
          const staticInteractions = getInteractionsForDrug(med.name);

          setLiveData(prev => ({
            ...prev,
            [id]: {
              loading: false,
              sideEffects,
              interactions: parsedInteractions,
              warnings,
              staticInteractions,
            },
          }));
        } catch (error) {
          console.warn('OpenFDA fetch failed for', med.name, ':', error);
          setLiveData(prev => ({
            ...prev,
            [id]: {
              loading: false,
              error: 'Could not fetch live data. Showing static data instead.',
            },
          }));
        }
      }
    }
  };

  const getSeverityClass = (severity) => {
    const map = { warning: 'high', caution: 'moderate', safe: 'low', info: 'info' };
    return map[severity] || 'info';
  };

  const getSeverityBadge = (severity) => {
    const map = {
      warning: { className: 'badge-warning', label: 'WARNING' },
      caution: { className: 'badge-caution', label: 'CAUTION' },
      safe: { className: 'badge-safe', label: 'SAFE' },
      info: { className: 'badge-info', label: 'INFO' },
    };
    return map[severity] || map.info;
  };

  return (
    <div>
      <h1>Side Effects</h1>
      <p>Review possible side effects for your medications. Tap a medication to expand — data loaded from OpenFDA (live) with static fallback.</p>

      {medications.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">📋</div>
          <h2>No medications added</h2>
          <p>Add medications to see their potential side effects and known interactions.</p>
          <Link to="/medications" className="btn btn-primary">Add Medications</Link>
        </div>
      ) : (
        medications.map(med => {
          const drug = findDrug(med.name);
          const isExpanded = expandedMed === med.id;
          const live = liveData[med.id] || {};

          return (
            <div
              key={med.id}
              className="card"
              style={{ cursor: 'pointer' }}
              onClick={() => toggleExpand(med.id)}
              role="button"
              tabIndex={0}
              aria-expanded={isExpanded}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleExpand(med.id); }}
            >
              <div className="card-header" style={{ border: 'none', marginBottom: 0, paddingBottom: 0 }}>
                <span>
                  💊 {med.name} ({med.dosage})
                  {drug && (
                    <span className="badge badge-info" style={{ marginLeft: '0.75rem', fontSize: '0.75rem' }}>
                      {drug.category}
                    </span>
                  )}
                  {!drug && (
                    <span className="badge badge-neutral" style={{ marginLeft: '0.75rem', fontSize: '0.75rem' }}>
                      No static data
                    </span>
                  )}
                </span>
                <span style={{ fontSize: '1.5rem', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                  ▾
                </span>
              </div>

              {isExpanded && (
                <div style={{ marginTop: '1rem' }} onClick={e => e.stopPropagation()}>
                  {/* Loading indicator */}
                  {live.loading && (
                    <div className="alert alert-info">
                      <span className="alert-icon">⏳</span>
                      <div className="alert-content">
                        <p style={{ marginBottom: 0 }}>Fetching live data from OpenFDA...</p>
                      </div>
                    </div>
                  )}

                  {/* OpenFDA Side Effects */}
                  {live.sideEffects && (
                    <>
                      <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
                        <span className="alert-icon">📡</span>
                        <div className="alert-content">
                          <div className="alert-title">Live Data from OpenFDA</div>
                          <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', whiteSpace: 'pre-wrap' }}>
                            {live.sideEffects.length > 800
                              ? live.sideEffects.substring(0, 800) + '...'
                              : live.sideEffects}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {/* OpenFDA Warnings */}
                  {live.warnings && (
                    <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
                      <span className="alert-icon">⚠️</span>
                      <div className="alert-content">
                        <div className="alert-title">Warnings & Cautions</div>
                        <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', whiteSpace: 'pre-wrap' }}>
                          {live.warnings.length > 500
                            ? live.warnings.substring(0, 500) + '...'
                            : live.warnings}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* OpenFDA Interactions */}
                  {live.interactions && live.interactions.length > 0 && (
                    <>
                      <h3>Drug Interactions (OpenFDA)</h3>
                      {live.interactions.map((int, idx) => (
                        <div key={idx} className="interaction-item info" style={{ marginBottom: '0.5rem' }}>
                          <div className="interaction-drugs">
                            <span>ℹ️</span>
                            <span>{med.name}</span>
                            <span className="badge badge-info">OPENFDA</span>
                          </div>
                          <p className="interaction-desc" style={{ whiteSpace: 'pre-wrap' }}>
                            {int.description.length > 400
                              ? int.description.substring(0, 400) + '...'
                              : int.description}
                          </p>
                        </div>
                      ))}
                    </>
                  )}

                  {/* Static data side effects (fallback) */}
                  {drug && drug.sideEffects && !live.sideEffects && !live.loading && (
                    <>
                      <h3>Possible Side Effects (from reference data)</h3>
                      <div style={{
                        display: 'grid',
                        gap: '0.5rem',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        marginBottom: '1.5rem',
                      }}>
                        {drug.sideEffects.map((effect, idx) => (
                          <div key={idx} style={{
                            padding: '0.75rem',
                            background: 'var(--color-warning-light)',
                            borderRadius: 'var(--btn-radius)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: 'var(--text-sm)',
                            border: '1px solid var(--color-border)',
                          }}>
                            <span>⚠️</span>
                            <span>{effect}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Static interactions (fallback) */}
                  {live.staticInteractions && live.staticInteractions.length > 0 && (
                    <>
                      <h3>Known Drug Interactions (static data)</h3>
                      {live.staticInteractions.map((int, idx) => {
                        const badge = getSeverityBadge(int.severity);
                        return (
                          <div key={idx} className={`interaction-item ${getSeverityClass(int.severity)}`}>
                            <div className="interaction-drugs">
                              <span>{med.name} ↔ {int.drug}</span>
                              <span className={`badge ${badge.className}`}>{badge.label}</span>
                            </div>
                            <p className="interaction-desc">{int.description}</p>
                          </div>
                        );
                      })}
                    </>
                  )}

                  {/* No data at all */}
                  {!drug && !live.sideEffects && !live.loading && (
                    <div className="alert alert-info">
                      <span className="alert-icon">ℹ️</span>
                      <div className="alert-content">
                        No side effect data available for "{med.name}" in our database or from OpenFDA. Please consult your pharmacist or refer to the medication's package insert.
                      </div>
                    </div>
                  )}

                  {/* Live data source badge */}
                  {(live.sideEffects || live.warnings) && (
                    <div className="text-secondary" style={{ fontSize: '0.75rem', marginTop: '0.5rem', textAlign: 'right' }}>
                      Data source: OpenFDA (public API)
                    </div>
                  )}

                  <div className="alert alert-warning" style={{ marginTop: '1rem' }}>
                    <span className="alert-icon">⚠️</span>
                    <div className="alert-content">
                      <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                        This is not a complete list of side effects. If you experience any concerning symptoms, contact your healthcare provider immediately.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Premium feature preview */}
      <div className="premium-banner">
        <h3>📊 Track Your Side Effects</h3>
        <p>Upgrade to Premium to log and track side effects over time, with severity trends and weekly reports to share with your doctor.</p>
        <button className="btn btn-primary">✨ Upgrade to Premium</button>
      </div>
    </div>
  );
}

export default SideEffects;