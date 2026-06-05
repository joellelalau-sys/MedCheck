/**
 * Interaction Checker Service
 * 
 * Checks for drug-drug interactions using:
 * 1. OpenFDA API (primary — live data)
 * 2. Static drugs.json dataset (fallback — curated data)
 * 
 * Returns structured results with severity: safe | caution | warning
 */

import drugs from '../data/drugs.json';
import { getDrugInteractions } from './drugApi';

/**
 * Normalize a drug name for matching.
 */
function normalizeName(name) {
  return (name || '').toLowerCase().trim().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
}

/**
 * Find a drug in the static dataset by name.
 */
function findInStaticData(name) {
  const normalized = normalizeName(name);
  return drugs.find(d =>
    normalizeName(d.name) === normalized ||
    normalizeName(d.genericName) === normalized ||
    normalized.includes(normalizeName(d.name)) ||
    normalizeName(d.name).includes(normalized)
  ) || null;
}

/**
 * Analyze interaction text from OpenFDA to assess severity.
 * Uses keyword matching against known severity indicators.
 */
function assessSeverity(text) {
  if (!text) return 'info';

  const lower = text.toLowerCase();

  // Warning-level keywords
  const warningKeywords = [
    'contraindicated', 'contraindication', 'do not use',
    'fatal', 'severe', 'dangerous', 'avoid',
    'significantly increases', 'toxicity', 'overdose',
    'must not', 'should not be used', 'contraindicate',
  ];

  // Caution-level keywords
  const cautionKeywords = [
    'caution', 'monitor', 'may increase', 'may decrease',
    'may reduce', 'may alter', 'potential', 'possible',
    'recommend', 'consider', 'adjust', 'carefully',
    'suggest', 'limited', 'moderate', 'mild',
  ];

  const hasWarning = warningKeywords.some(k => lower.includes(k));
  if (hasWarning) return 'warning';

  const hasCaution = cautionKeywords.some(k => lower.includes(k));
  if (hasCaution) return 'caution';

  return 'info';
}

/**
 * Check interactions between a pair of drugs using the static dataset.
 */
function checkStaticPair(drugA, drugB) {
  const staticA = findInStaticData(drugA);
  const staticB = findInStaticData(drugB);

  if (!staticA || !staticB) return null;

  // Check A's interactions for B
  const aToB = (staticA.interactsWith || []).find(i => i.drugId === staticB.id);
  // Check B's interactions for A
  const bToA = (staticB.interactsWith || []).find(i => i.drugId === staticA.id);

  const found = aToB || bToA;
  if (found) {
    return {
      severity: found.severity,
      description: found.description,
      source: 'static',
    };
  }

  // No interaction found in static data — safe
  return {
    severity: 'safe',
    description: `No known interactions between ${drugA} and ${drugB} in our database.`,
    source: 'static',
  };
}

/**
 * Parse OpenFDA interaction text to extract information about a specific drug pair.
 */
function parseOpenFDAText(text, drugA, drugB) {
  if (!text) return null;

  const lower = text.toLowerCase();
  const a = normalizeName(drugA);
  const b = normalizeName(drugB);

  // Check if both drugs are mentioned in the same context
  const mentionsA = lower.includes(a) || lower.includes(a.replace(/[^a-z0-9]/g, ''));
  const mentionsB = lower.includes(b) || lower.includes(b.replace(/[^a-z0-9]/g, ''));

  if (!mentionsA && !mentionsB) return null;

  const severity = assessSeverity(text);

  // Extract relevant snippet (first 300 chars or whole text)
  const snippet = text.length > 300 ? text.substring(0, 300) + '...' : text;

  return {
    severity,
    description: snippet,
    source: 'openfda',
  };
}

/**
 * Check interactions between a list of medications.
 * 
 * @param {Array} medications - Array of medication objects with { name, dosage, ... }
 * @param {Object} [options] - Options
 * @param {boolean} [options.useApi=true] - Whether to try OpenFDA API first
 * @returns {Promise<Array>} Array of interaction results
 */
export async function checkInteractions(medications, options = { useApi: true }) {
  if (!medications || medications.length < 2) return [];

  const results = [];

  // Check each pair
  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      const drugA = medications[i];
      const drugB = medications[j];

      let interaction = null;

      // Try OpenFDA API first if enabled
      if (options.useApi) {
        try {
          const fdaText = await getDrugInteractions(drugA.name || drugA);
          if (fdaText) {
            interaction = parseOpenFDAText(fdaText, drugA.name || drugA, drugB.name || drugB);
          }
        } catch (e) {
          console.warn('OpenFDA check failed, falling back to static data');
        }
      }

      // Fall back to static dataset
      if (!interaction) {
        interaction = checkStaticPair(
          drugA.name || drugA,
          drugB.name || drugB
        );
      }

      if (interaction) {
        results.push({
          drug1: drugA.name || drugA,
          drug2: drugB.name || drugB,
          ...interaction,
        });
      } else {
        // No data available
        results.push({
          drug1: drugA.name || drugA,
          drug2: drugB.name || drugB,
          severity: 'info',
          description: `No interaction data available for this pair. Please consult your pharmacist.`,
          source: 'none',
        });
      }
    }
  }

  // Sort by severity (warning first)
  const severityOrder = { warning: 0, caution: 1, safe: 2, info: 3 };
  results.sort((a, b) => (severityOrder[a.severity] || 99) - (severityOrder[b.severity] || 99));

  return results;
}

/**
 * Quick check a single pair of drugs using only static data (synchronous).
 * Useful for displaying inline interaction previews.
 */
export function quickCheck(drugNameA, drugNameB) {
  return checkStaticPair(drugNameA, drugNameB);
}

/**
 * Get all interactions for a specific drug from the static dataset.
 */
export function getInteractionsForDrug(drugName) {
  const drug = findInStaticData(drugName);
  if (!drug) return [];

  return (drug.interactsWith || []).map(int => {
    const otherDrug = drugs.find(d => d.id === int.drugId);
    return {
      drug: otherDrug?.name || int.drugId,
      severity: int.severity,
      description: int.description,
    };
  });
}