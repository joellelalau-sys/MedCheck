/**
 * OpenFDA Drug API Service
 * 
 * Fetches drug label data from the public OpenFDA API.
 * No API key needed for low-volume use.
 * 
 * API endpoint: https://api.fda.gov/drug/label.json?search=openfda.generic_name:{drug_name}&limit=1
 */

const FDA_BASE = 'https://api.fda.gov/drug/label.json';

/**
 * Search for drugs by name (brand or generic).
 * Returns autocomplete-style suggestions.
 */
export async function searchDrugs(query) {
  if (!query || query.trim().length < 2) return [];

  try {
    const response = await fetch(
      `${FDA_BASE}?search=openfda.brand_name:${encodeURIComponent(query)}+openfda.generic_name:${encodeURIComponent(query)}&limit=10`
    );

    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error(`OpenFDA API error: ${response.status}`);
    }

    const data = await response.json();
    return (data.results || []).map(result => {
      const openfda = result.openfda || {};
      return {
        brandName: (openfda.brand_name || [])[0] || '',
        genericName: (openfda.generic_name || [])[0] || '',
        manufacturerName: (openfda.manufacturer_name || [])[0] || '',
        route: (openfda.route || [])[0] || '',
        productType: (openfda.product_type || [])[0] || '',
      };
    }).filter(d => d.brandName || d.genericName);
  } catch (error) {
    console.warn('OpenFDA search failed:', error.message);
    return [];
  }
}

/**
 * Fetch the full drug label from OpenFDA by generic name.
 */
async function fetchDrugLabel(drugName) {
  if (!drugName) return null;

  try {
    const response = await fetch(
      `${FDA_BASE}?search=openfda.generic_name:${encodeURIComponent(drugName)}&limit=1`
    );

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`OpenFDA API error: ${response.status}`);
    }

    const data = await response.json();
    return (data.results || [])[0] || null;
  } catch (error) {
    console.warn(`OpenFDA fetch failed for "${drugName}":`, error.message);
    return null;
  }
}

/**
 * Get drug interactions text from OpenFDA label.
 * Returns the raw interactions section text.
 */
export async function getDrugInteractions(drugName) {
  const label = await fetchDrugLabel(drugName);
  if (!label) return null;

  const interactions = label.drug_interactions;
  if (!interactions || interactions.length === 0) return null;

  return interactions.join('\n');
}

/**
 * Get side effects / adverse reactions from OpenFDA label.
 */
export async function getSideEffects(drugName) {
  const label = await fetchDrugLabel(drugName);
  if (!label) return null;

  const reactions = label.adverse_reactions;
  if (!reactions || reactions.length === 0) return null;

  return reactions.join('\n');
}

/**
 * Get warnings and cautions from OpenFDA label.
 */
export async function getWarnings(drugName) {
  const label = await fetchDrugLabel(drugName);
  if (!label) return null;

  const warnings = label.warnings_and_cautions;
  if (!warnings || warnings.length === 0) {
    // Also check boxed_warnings
    const boxed = label.boxed_warning;
    if (boxed && boxed.length > 0) return boxed.join('\n');
    return null;
  }

  return warnings.join('\n');
}

/**
 * Get all label sections for a drug.
 */
export async function getAllDrugInfo(drugName) {
  const label = await fetchDrugLabel(drugName);
  if (!label) return null;

  return {
    interactions: label.drug_interactions || [],
    sideEffects: label.adverse_reactions || [],
    warnings: label.warnings_and_cautions || [],
    indications: label.indications_and_usage || [],
    dosage: label.dosage_and_administration || [],
    pregnancy: label.pregnancy || [],
    storage: label.storage_and_handling || [],
  };
}

/**
 * Search for drug autocomplete suggestions.
 * Simple name-based lookup returning {brandName, genericName} pairs.
 */
export async function autocompleteDrug(query) {
  if (!query || query.trim().length < 2) return [];

  try {
    const response = await fetch(
      `${FDA_BASE}?search=openfda.brand_name:${encodeURIComponent(query)}*&limit=5`
    );

    if (!response.ok) return [];

    const data = await response.json();
    return (data.results || []).map(result => {
      const of = result.openfda || {};
      return {
        label: (of.brand_name || [])[0] || (of.generic_name || [])[0] || '',
        value: (of.generic_name || [])[0] || (of.brand_name || [])[0] || '',
      };
    }).filter(d => d.label);
  } catch {
    return [];
  }
}