import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchDrugs } from '../services/drugApi';

/* ─────────────────────────────────────────────
   Step Components for the 3-Step Wizard
   ───────────────────────────────────────────── */

function StepBasicInfo({ form, setForm, onNext }) {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  const handleNameChange = async (value) => {
    setForm({ ...form, name: value, drugData: null });

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length >= 2) {
      setSearching(true);
      debounceRef.current = setTimeout(async () => {
        try {
          const results = await searchDrugs(value);
          setSuggestions(results.slice(0, 6));
          setShowSuggestions(results.length > 0);
        } catch (e) {
          setSuggestions([]);
        }
        setSearching(false);
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setSearching(false);
    }
  };

  const selectSuggestion = (suggestion) => {
    setForm({
      ...form,
      name: suggestion.brandName || suggestion.genericName,
      genericName: suggestion.genericName,
      drugData: suggestion,
    });
    setShowSuggestions(false);
  };

  return (
    <div>
      <div className="progress-bar">
        <div className="progress-step active"></div>
        <div className="progress-step"></div>
        <div className="progress-step"></div>
      </div>
      <p className="text-secondary" style={{ marginBottom: '1rem', fontWeight: 500 }}>Step 1 of 3: Basic Information</p>

      <div className="form-group" style={{ position: 'relative' }}>
        <label className="form-label">Medication Name *</label>
        <div style={{ position: 'relative' }}>
          <input
            className="form-input"
            placeholder="e.g. Metformin"
            value={form.name}
            onChange={e => handleNameChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            required
            style={{ paddingRight: '2.5rem' }}
          />
          {searching && (
            <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}>
              ⏳
            </span>
          )}
        </div>

        {/* Autocomplete dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'var(--color-white)',
            border: '2px solid var(--color-primary-light)',
            borderRadius: 'var(--input-radius)',
            boxShadow: 'var(--shadow-md)',
            zIndex: 50,
            maxHeight: '300px',
            overflowY: 'auto',
          }}>
            {suggestions.map((s, idx) => (
              <div
                key={idx}
                onMouseDown={() => selectSuggestion(s)}
                style={{
                  padding: '0.75rem 1rem',
                  cursor: 'pointer',
                  borderBottom: idx < suggestions.length - 1 ? '1px solid var(--color-border)' : 'none',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => e.target.style.background = 'var(--color-primary-light)'}
                onMouseLeave={e => e.target.style.background = 'transparent'}
              >
                <div style={{ fontWeight: 600 }}>
                  {s.brandName || s.genericName}
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                  {s.genericName && s.brandName ? s.genericName : s.manufacturerName || ''}
                </div>
              </div>
            ))}
            <div style={{
              padding: '0.5rem 1rem',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-disabled)',
              background: 'var(--color-bg)',
              textAlign: 'center',
            }}>
              Data from OpenFDA
            </div>
          </div>
        )}

        <span className="form-hint">Start typing for autocomplete suggestions from OpenFDA</span>
      </div>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">Generic Name</label>
          <input
            className="form-input"
            placeholder="e.g. Metformin HCl"
            value={form.genericName}
            onChange={e => setForm({ ...form, genericName: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Dosage *</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              className="form-input"
              placeholder="e.g. 500"
              value={form.dosageAmount}
              onChange={e => setForm({ ...form, dosageAmount: e.target.value })}
              required
              style={{ flex: 1 }}
            />
            <select
              className="form-select"
              value={form.dosageUnit}
              onChange={e => setForm({ ...form, dosageUnit: e.target.value })}
              style={{ width: 'auto', minWidth: '80px' }}
            >
              <option value="mg">mg</option>
              <option value="mcg">mcg</option>
              <option value="g">g</option>
              <option value="mL">mL</option>
              <option value="mg/mL">mg/mL</option>
              <option value="units">units</option>
              <option value="mEq">mEq</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">What is this for? (optional)</label>
          <input
            className="form-input"
            placeholder="e.g. Type 2 Diabetes"
            value={form.purpose}
            onChange={e => setForm({ ...form, purpose: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Prescriber (optional)</label>
          <input
            className="form-input"
            placeholder="Dr. Lee"
            value={form.prescriber}
            onChange={e => setForm({ ...form, prescriber: e.target.value })}
          />
        </div>
      </div>

      <button className="btn btn-primary btn-lg btn-block" onClick={onNext} style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
        Next: Schedule →
      </button>
    </div>
  );
}

function StepSchedule({ form, setForm, onNext, onBack }) {
  const FREQUENCIES = [
    'Once daily',
    'Twice daily',
    'Three times daily',
    'Four times daily',
    'Every 4 hours',
    'Every 6 hours',
    'Every 8 hours',
    'Every 12 hours',
    'Once weekly',
    'Every other day',
    'As needed',
    'At bedtime',
  ];

  const FOOD_OPTIONS = [
    { value: '', label: 'No special instruction' },
    { value: 'with-food', label: 'With food' },
    { value: 'empty-stomach', label: 'On empty stomach' },
    { value: 'with-water', label: 'With water only' },
    { value: 'with-meal', label: 'With a meal' },
  ];

  const addTime = () => {
    if (form.times.length < 6) {
      setForm({ ...form, times: [...form.times, '08:00'] });
    }
  };

  const updateTime = (idx, value) => {
    const newTimes = [...form.times];
    newTimes[idx] = value;
    setForm({ ...form, times: newTimes });
  };

  const removeTime = (idx) => {
    setForm({ ...form, times: form.times.filter((_, i) => i !== idx) });
  };

  return (
    <div>
      <div className="progress-bar">
        <div className="progress-step completed"></div>
        <div className="progress-step active"></div>
        <div className="progress-step"></div>
      </div>
      <p className="text-secondary" style={{ marginBottom: '1rem', fontWeight: 500 }}>Step 2 of 3: Schedule</p>

      <div className="form-group">
        <label className="form-label">Frequency</label>
        <select
          className="form-select"
          value={form.frequency}
          onChange={e => setForm({ ...form, frequency: e.target.value })}
        >
          {FREQUENCIES.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Time(s) *</label>
        {form.times.map((time, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
            <input
              className="form-input"
              type="time"
              value={time}
              onChange={e => updateTime(idx, e.target.value)}
              style={{ flex: 1 }}
              required
            />
            {form.times.length > 1 && (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => removeTime(idx)}
                style={{ minWidth: '40px' }}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        {form.times.length < 6 && (
          <button type="button" className="btn btn-sm btn-secondary" onClick={addTime} style={{ marginTop: '0.25rem' }}>
            + Add another time
          </button>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Take with...</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {FOOD_OPTIONS.map(opt => (
            <label key={opt.value} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem',
              border: `2px solid ${form.foodInstruction === opt.value ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--btn-radius)',
              cursor: 'pointer',
              background: form.foodInstruction === opt.value ? 'var(--color-primary-light)' : 'transparent',
              minHeight: '48px',
            }}>
              <input
                type="radio"
                name="foodInstruction"
                checked={form.foodInstruction === opt.value}
                onChange={() => setForm({ ...form, foodInstruction: opt.value })}
                style={{ width: '20px', height: '20px' }}
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Start date</label>
        <input
          className="form-input"
          type="date"
          value={form.startDate}
          onChange={e => setForm({ ...form, startDate: e.target.value })}
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button className="btn btn-secondary btn-lg" onClick={onBack} style={{ flex: 1, justifyContent: 'center' }}>
          ← Back
        </button>
        <button className="btn btn-primary btn-lg" onClick={onNext} style={{ flex: 1, justifyContent: 'center' }}>
          Next: Refill →
        </button>
      </div>
    </div>
  );
}

function StepRefill({ form, setForm, onSave, onBack }) {
  return (
    <div>
      <div className="progress-bar">
        <div className="progress-step completed"></div>
        <div className="progress-step completed"></div>
        <div className="progress-step active"></div>
      </div>
      <p className="text-secondary" style={{ marginBottom: '1rem', fontWeight: 500 }}>Step 3 of 3: Refill Information</p>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">Prescription refill quantity</label>
          <select
            className="form-select"
            value={form.refillQuantity}
            onChange={e => setForm({ ...form, refillQuantity: e.target.value })}
          >
            <option value="">Select...</option>
            <option value="30">30 tablets</option>
            <option value="60">60 tablets</option>
            <option value="90">90 tablets</option>
            <option value="120">120 tablets</option>
            <option value="180">180 tablets</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Days between refills</label>
          <select
            className="form-select"
            value={form.refillDays}
            onChange={e => setForm({ ...form, refillDays: e.target.value })}
          >
            <option value="">Select...</option>
            <option value="15">15 days</option>
            <option value="30">30 days</option>
            <option value="45">45 days</option>
            <option value="60">60 days</option>
            <option value="90">90 days</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Remind me to refill when...</label>
          <select
            className="form-select"
            value={form.refillRemindBefore}
            onChange={e => setForm({ ...form, refillRemindBefore: e.target.value })}
          >
            <option value="7">7 days before</option>
            <option value="5">5 days before</option>
            <option value="3">3 days before</option>
            <option value="1">1 day before</option>
            <option value="0">No reminder</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Pharmacy (optional)</label>
          <input
            className="form-input"
            placeholder="CVS Pharmacy #1234"
            value={form.pharmacy}
            onChange={e => setForm({ ...form, pharmacy: e.target.value })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <button className="btn btn-secondary btn-lg" onClick={onBack} style={{ flex: 1, justifyContent: 'center' }}>
          ← Back
        </button>
        <button className="btn btn-success btn-lg" onClick={onSave} style={{ flex: 1, justifyContent: 'center' }}>
          💾 Save Medication
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Medications Page
   ───────────────────────────────────────────── */

function Medications({ addMode }) {
  const navigate = useNavigate();
  const [medications, setMedications] = useState([]);
  const [showWizard, setShowWizard] = useState(addMode || false);
  const [step, setStep] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [todayLog, setTodayLog] = useState({});

  const emptyForm = {
    name: '',
    genericName: '',
    dosageAmount: '',
    dosageUnit: 'mg',
    purpose: '',
    prescriber: '',
    frequency: 'Once daily',
    times: ['08:00'],
    foodInstruction: '',
    startDate: new Date().toISOString().split('T')[0],
    refillQuantity: '',
    refillDays: '',
    refillRemindBefore: '7',
    pharmacy: '',
    drugData: null,
  };

  const [form, setForm] = useState({ ...emptyForm });

  const loadMeds = () => {
    const stored = localStorage.getItem('medcheck_medications');
    if (stored) {
      try {
        const meds = JSON.parse(stored);
        setMedications(meds);
        // Build today's log
        const today = new Date().toDateString();
        const log = {};
        meds.forEach(m => {
          const taken = localStorage.getItem(`medcheck_taken_${m.id}`);
          log[m.id] = taken === today;
        });
        setTodayLog(log);
      } catch (e) {
        console.error('Error loading medications:', e);
      }
    }
  };

  useEffect(() => {
    loadMeds();
  }, []);

  const resetWizard = () => {
    setForm({ ...emptyForm });
    setStep(1);
    setEditingId(null);
    setShowWizard(false);
    if (addMode) navigate('/medications');
  };

  const saveMeds = (meds) => {
    localStorage.setItem('medcheck_medications', JSON.stringify(meds));
    setMedications(meds);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.dosageAmount.trim()) {
      alert('Please enter at least the medication name and dosage.');
      return;
    }

    const dosage = `${form.dosageAmount}${form.dosageUnit}`;
    const timeLabels = form.times.map(t => {
      const [h, m] = t.split(':');
      const hour = parseInt(h);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${m} ${ampm}`;
    });

    let updatedMeds;
    const medData = {
      name: form.name,
      genericName: form.genericName,
      dosage,
      dosageAmount: form.dosageAmount,
      dosageUnit: form.dosageUnit,
      purpose: form.purpose,
      prescriber: form.prescriber,
      frequency: form.frequency,
      times: form.times,
      timeLabels,
      timeOfDay: timeLabels[0]?.includes('AM') && parseInt(form.times[0]?.split(':')[0]) < 12 ? 'Morning'
        : timeLabels[0]?.includes('PM') && parseInt(form.times[0]?.split(':')[0]) >= 18 ? 'Evening'
        : timeLabels[0]?.includes('PM') ? 'Afternoon' : 'Morning',
      foodInstruction: form.foodInstruction,
      startDate: form.startDate,
      refillQuantity: form.refillQuantity,
      refillDays: form.refillDays,
      refillRemindBefore: form.refillRemindBefore,
      pharmacy: form.pharmacy,
      notes: form.purpose ? `For: ${form.purpose}` : '',
    };

    if (editingId) {
      updatedMeds = medications.map(m =>
        m.id === editingId ? { ...medData, id: editingId } : m
      );
    } else {
      updatedMeds = [...medications, { ...medData, id: `med_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }];
    }

    saveMeds(updatedMeds);
    resetWizard();
  };

  const handleEdit = (med) => {
    const dosageMatch = med.dosage?.match(/^(\d+\.?\d*)(\w+\/\w+|\w+)$/) || med.dosage?.match(/^(\d+\.?\d*)(.+)$/);
    setForm({
      name: med.name,
      genericName: med.genericName || '',
      dosageAmount: dosageMatch ? dosageMatch[1] : '',
      dosageUnit: dosageMatch ? dosageMatch[2] : 'mg',
      purpose: med.purpose || '',
      prescriber: med.prescriber || '',
      frequency: med.frequency || 'Once daily',
      times: med.times || ['08:00'],
      foodInstruction: med.foodInstruction || '',
      startDate: med.startDate || new Date().toISOString().split('T')[0],
      refillQuantity: med.refillQuantity || '',
      refillDays: med.refillDays || '',
      refillRemindBefore: med.refillRemindBefore || '7',
      pharmacy: med.pharmacy || '',
      drugData: null,
    });
    setEditingId(med.id);
    setStep(1);
    setShowWizard(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to remove this medication?')) return;
    const updatedMeds = medications.filter(m => m.id !== id);
    saveMeds(updatedMeds);
  };

  const handleMarkTaken = (id) => {
    const today = new Date().toDateString();
    localStorage.setItem(`medcheck_taken_${id}`, today);
    setTodayLog(prev => ({ ...prev, [id]: true }));
  };

  // Filter by search
  const filteredMeds = medications.filter(m => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return m.name.toLowerCase().includes(q) ||
           (m.genericName || '').toLowerCase().includes(q) ||
           (m.purpose || '').toLowerCase().includes(q);
  });

  // Count interactions
  const getInteractionCount = () => {
    return parseInt(localStorage.getItem('medcheck_check_count') || '0');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 style={{ marginBottom: 0 }}>My Medications</h1>
        <button
          className="btn btn-primary"
          onClick={() => { resetWizard(); setShowWizard(!showWizard); }}
          style={{ minHeight: '48px' }}
        >
          {showWizard ? '✕ Cancel' : '➕ Add New'}
        </button>
      </div>

      {/* 3-Step Wizard */}
      {showWizard && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            {editingId ? 'Edit Medication' : 'Add New Medication'}
          </div>
          {step === 1 && (
            <StepBasicInfo
              form={form}
              setForm={setForm}
              onNext={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <StepSchedule
              form={form}
              setForm={setForm}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <StepRefill
              form={form}
              setForm={setForm}
              onSave={handleSave}
              onBack={() => setStep(2)}
            />
          )}
        </div>
      )}

      {/* Search Bar */}
      {medications.length > 0 && (
        <div className="card" style={{ padding: '0.75rem 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🔍</span>
            <input
              className="form-input"
              placeholder="Search medications..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', padding: '0.5rem', minHeight: '40px' }}
            />
          </div>
        </div>
      )}

      {/* Empty State */}
      {medications.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">💊</div>
          <h2>No medications added yet</h2>
          <p>Add your first medication to start tracking and checking interactions.</p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => { resetWizard(); setShowWizard(true); }}
            style={{ justifyContent: 'center' }}
          >
            ➕ Add Your First Medication
          </button>
          <p className="text-secondary" style={{ marginTop: '1.5rem', fontSize: '0.875rem' }}>
            Tip: You can add up to 15 medications to check for interactions.
          </p>
        </div>
      ) : filteredMeds.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">🔍</div>
          <h2>No results for "{searchQuery}"</h2>
          <p>Try a different search term.</p>
          <button className="btn btn-secondary" onClick={() => setSearchQuery('')}>
            Clear Search
          </button>
        </div>
      ) : (
        <>
          {/* Currently Taking Section */}
          <div className="card">
            <div className="card-header">
              <span>Currently Taking ({filteredMeds.length})</span>
              <span className="badge badge-info">
                {Object.values(todayLog).filter(Boolean).length} taken today
              </span>
            </div>

            {filteredMeds.map(med => (
              <div key={med.id} className="med-item">
                <div className="med-item-status">
                  {todayLog[med.id] ? '✅' : (() => {
                    // Check if any time is past
                    const now = new Date();
                    const hasPastTime = (med.times || []).some(t => {
                      const [h, m] = t.split(':');
                      const time = new Date();
                      time.setHours(parseInt(h), parseInt(m), 0, 0);
                      return time < now;
                    });
                    return hasPastTime && !todayLog[med.id] ? '❌' : '⏳';
                  })()}
                </div>
                <div className="med-item-info">
                  <div className="med-item-name">{med.name} {med.dosage}</div>
                  <div className="med-item-detail">
                    {med.frequency} · {(med.timeLabels || []).join(', ')}
                    {med.prescriber && ` · 👨‍⚕️ ${med.prescriber}`}
                    {med.refillDays && ` · Refill: ${med.refillDays}d`}
                  </div>
                  {med.purpose && (
                    <div className="med-item-detail" style={{ fontStyle: 'italic' }}>
                      📋 {med.purpose}
                    </div>
                  )}
                </div>
                <div className="med-item-actions">
                  {todayLog[med.id] ? (
                    <span className="badge badge-safe">Taken</span>
                  ) : (
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => handleMarkTaken(med.id)}
                      style={{ minHeight: '40px' }}
                    >
                      Log Dose
                    </button>
                  )}
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleEdit(med)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(med.id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Quick action: check interactions */}
          {medications.length >= 2 && (
            <div className="card" style={{ textAlign: 'center' }}>
              <p style={{ marginBottom: '1rem' }}>
                <span className="badge badge-caution" style={{ fontSize: '1rem' }}>
                  ⚠️ {getInteractionCount()} interaction checks run
                </span>
              </p>
              <Link to="/interactions" className="btn btn-primary btn-lg" style={{ justifyContent: 'center' }}>
                🔍 Check for Interactions
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Medications;