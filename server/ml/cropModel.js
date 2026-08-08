const crops = require('../data/crops.json');

/**
 * AI Crop Recommendation Engine
 * 
 * Uses a weighted scoring algorithm based on Euclidean distance
 * to match input soil & climate conditions to ideal crop conditions.
 * 
 * Weights:
 *   - Soil Nutrients (N, P, K, pH): 40%
 *   - Climate (temperature, humidity, rainfall): 35%
 *   - Soil Properties (texture, organic matter, salinity): 15%
 *   - Additional Factors (season match, water availability): 10%
 */

// Parameter weights for scoring
const WEIGHTS = {
  N: 0.10,
  P: 0.10,
  K: 0.10,
  ph: 0.10,
  temperature: 0.13,
  humidity: 0.10,
  rainfall: 0.12,
  soilTexture: 0.08,
  organicMatter: 0.05,
  salinity: 0.02,
  seasonMatch: 0.05,
  waterAvailability: 0.05
};

// Normalization ranges for each parameter
const RANGES = {
  N: { min: 0, max: 140 },
  P: { min: 0, max: 145 },
  K: { min: 0, max: 210 },
  ph: { min: 3.5, max: 10.0 },
  temperature: { min: 5, max: 50 },
  humidity: { min: 10, max: 100 },
  rainfall: { min: 10, max: 300 }
};

// Soil texture compatibility mapping
const SOIL_TEXTURE_COMPATIBILITY = {
  'sandy': { rice: 0.3, wheat: 0.5, maize: 0.6, watermelon: 0.9, muskmelon: 0.9, mothbeans: 0.8, coconut: 0.6, mango: 0.7 },
  'loamy': { rice: 0.7, wheat: 0.9, maize: 0.9, cotton: 0.9, sugarcane: 0.8, banana: 0.9, coffee: 0.9, papaya: 0.8 },
  'clay': { rice: 0.95, wheat: 0.7, cotton: 0.8, jute: 0.9, sugarcane: 0.7, pigeonpeas: 0.6 },
  'silty': { rice: 0.85, wheat: 0.85, maize: 0.7, banana: 0.8, sugarcane: 0.8 },
  'red': { maize: 0.7, cotton: 0.7, mango: 0.8, pomegranate: 0.8, groundnut: 0.8 },
  'black': { cotton: 0.95, wheat: 0.8, sugarcane: 0.85, chickpea: 0.8, pigeonpeas: 0.8 },
  'alluvial': { rice: 0.9, wheat: 0.9, maize: 0.85, sugarcane: 0.9, jute: 0.85, banana: 0.85 }
};

// Current month to season mapping
function getCurrentSeason() {
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 10) return 'Kharif';
  if (month >= 11 || month <= 3) return 'Rabi';
  return 'Summer';
}

/**
 * Normalize a value to 0-1 range
 */
function normalize(value, paramName) {
  const range = RANGES[paramName];
  if (!range) return 0.5;
  const clamped = Math.max(range.min, Math.min(range.max, value));
  return (clamped - range.min) / (range.max - range.min);
}

/**
 * Calculate how well an input value matches a crop's ideal range
 * Returns 0-1 where 1 is perfect match
 */
function calculateParamScore(inputValue, cropRange, paramName) {
  const { min, max, ideal } = cropRange;
  
  // If within ideal range, perfect score
  if (inputValue >= min && inputValue <= max) {
    // Score higher if closer to ideal
    const distFromIdeal = Math.abs(inputValue - ideal);
    const maxDist = Math.max(ideal - min, max - ideal);
    if (maxDist === 0) return 1;
    return 1 - (distFromIdeal / maxDist) * 0.3; // 0.7-1.0 range when within bounds
  }
  
  // Outside range — penalize based on distance
  const distOutside = inputValue < min 
    ? min - inputValue 
    : inputValue - max;
  const rangeSize = max - min || 1;
  const penalty = Math.min(distOutside / rangeSize, 1);
  
  return Math.max(0, 0.7 - penalty * 0.7); // 0-0.7 range when outside bounds
}

/**
 * Get soil texture compatibility score for a crop
 */
function getSoilTextureScore(soilTexture, cropName) {
  if (!soilTexture) return 0.5; // neutral if not provided
  const textureMap = SOIL_TEXTURE_COMPATIBILITY[soilTexture.toLowerCase()];
  if (!textureMap) return 0.5;
  return textureMap[cropName.toLowerCase()] || 0.5;
}

/**
 * Get organic matter score modifier
 */
function getOrganicMatterScore(organicMatter) {
  const scores = {
    'very_low': 0.3,
    'low': 0.5,
    'medium': 0.7,
    'high': 0.9,
    'very_high': 1.0
  };
  return scores[organicMatter] || 0.5;
}

/**
 * Get salinity score modifier
 */
function getSalinityScore(salinity) {
  const scores = {
    'none': 1.0,
    'low': 0.8,
    'medium': 0.5,
    'high': 0.3,
    'very_high': 0.1
  };
  return scores[salinity] || 0.7;
}

/**
 * Get season match score
 */
function getSeasonScore(cropSeason) {
  const currentSeason = getCurrentSeason();
  if (cropSeason === 'Year-round') return 0.85;
  if (cropSeason === currentSeason) return 1.0;
  return 0.4;
}

/**
 * Generate reasoning text for a recommendation
 */
function generateReasoning(crop, scores, inputData) {
  const reasons = [];
  const conditions = crop.idealConditions;
  
  // Nutrient analysis
  if (scores.N > 0.7) reasons.push(`Soil nitrogen level (${inputData.N} kg/ha) is well-suited for ${crop.name}`);
  else if (scores.N < 0.4) reasons.push(`Nitrogen level may need adjustment for optimal ${crop.name} growth`);
  
  if (scores.P > 0.7) reasons.push(`Phosphorus content (${inputData.P} kg/ha) supports strong root development`);
  if (scores.K > 0.7) reasons.push(`Potassium level (${inputData.K} kg/ha) ensures good disease resistance`);
  
  // pH analysis
  if (scores.ph > 0.7) reasons.push(`Soil pH (${inputData.ph}) is in the ideal range (${conditions.ph.min}-${conditions.ph.max})`);
  else reasons.push(`Consider adjusting soil pH from ${inputData.ph} toward ${conditions.ph.ideal}`);
  
  // Climate analysis
  if (scores.temperature > 0.7) reasons.push(`Temperature (${inputData.temperature}°C) falls within optimal range`);
  if (scores.humidity > 0.7) reasons.push(`Humidity conditions (${inputData.humidity}%) are favorable`);
  if (scores.rainfall > 0.7) reasons.push(`Rainfall (${inputData.rainfall}mm) meets crop water requirements`);
  
  // General info
  reasons.push(`Growing period: ${crop.growingPeriod}`);
  reasons.push(`Water requirement: ${crop.waterRequirement}`);
  reasons.push(`Market demand: ${crop.marketDemand}`);
  
  return reasons;
}

/**
 * Main recommendation function
 * 
 * @param {Object} inputData - Farmer's input data
 * @param {number} inputData.N - Nitrogen (kg/ha)
 * @param {number} inputData.P - Phosphorus (kg/ha)
 * @param {number} inputData.K - Potassium (kg/ha)
 * @param {number} inputData.ph - Soil pH
 * @param {number} inputData.temperature - Temperature (°C)
 * @param {number} inputData.humidity - Humidity (%)
 * @param {number} inputData.rainfall - Rainfall (mm)
 * @param {string} inputData.soilTexture - Soil texture type
 * @param {string} inputData.organicMatter - Organic matter level
 * @param {string} inputData.salinity - Salinity level
 * @returns {Array} Top crop recommendations with scores
 */
function recommendCrops(inputData) {
  const results = [];

  for (const crop of crops) {
    const ic = crop.idealConditions;
    
    // Calculate individual parameter scores
    const scores = {
      N: calculateParamScore(inputData.N, ic.N, 'N'),
      P: calculateParamScore(inputData.P, ic.P, 'P'),
      K: calculateParamScore(inputData.K, ic.K, 'K'),
      ph: calculateParamScore(inputData.ph, ic.ph, 'ph'),
      temperature: calculateParamScore(inputData.temperature, ic.temperature, 'temperature'),
      humidity: calculateParamScore(inputData.humidity, ic.humidity, 'humidity'),
      rainfall: calculateParamScore(inputData.rainfall, ic.rainfall, 'rainfall'),
      soilTexture: getSoilTextureScore(inputData.soilTexture, crop.name),
      organicMatter: getOrganicMatterScore(inputData.organicMatter),
      salinity: getSalinityScore(inputData.salinity),
      seasonMatch: getSeasonScore(crop.season)
    };

    // Calculate weighted total score
    let totalScore = 0;
    totalScore += scores.N * WEIGHTS.N;
    totalScore += scores.P * WEIGHTS.P;
    totalScore += scores.K * WEIGHTS.K;
    totalScore += scores.ph * WEIGHTS.ph;
    totalScore += scores.temperature * WEIGHTS.temperature;
    totalScore += scores.humidity * WEIGHTS.humidity;
    totalScore += scores.rainfall * WEIGHTS.rainfall;
    totalScore += scores.soilTexture * WEIGHTS.soilTexture;
    totalScore += scores.organicMatter * WEIGHTS.organicMatter;
    totalScore += scores.salinity * WEIGHTS.salinity;
    totalScore += scores.seasonMatch * WEIGHTS.seasonMatch;

    // Convert to percentage (0-100)
    const confidence = Math.round(totalScore * 100);

    results.push({
      crop: {
        id: crop.id,
        name: crop.name,
        icon: crop.icon,
        category: crop.category,
        season: crop.season,
        description: crop.description,
        growingPeriod: crop.growingPeriod,
        waterRequirement: crop.waterRequirement,
        marketDemand: crop.marketDemand,
        idealConditions: crop.idealConditions
      },
      confidence,
      scores: {
        nutrients: Math.round(((scores.N + scores.P + scores.K + scores.ph) / 4) * 100),
        climate: Math.round(((scores.temperature + scores.humidity + scores.rainfall) / 3) * 100),
        soil: Math.round(((scores.soilTexture + scores.organicMatter + scores.salinity) / 3) * 100),
        season: Math.round(scores.seasonMatch * 100)
      },
      reasoning: generateReasoning(crop, scores, inputData)
    });
  }

  // Sort by confidence score (highest first) and return top results
  results.sort((a, b) => b.confidence - a.confidence);
  return results.slice(0, 8);
}

/**
 * Get all available crops
 */
function getAllCrops() {
  return crops.map(c => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    category: c.category,
    season: c.season,
    description: c.description,
    idealConditions: c.idealConditions
  }));
}

module.exports = { recommendCrops, getAllCrops };
