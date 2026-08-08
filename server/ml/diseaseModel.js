const diseases = require('../data/diseases.json');

/**
 * Disease Detection Engine (Simulated Computer Vision)
 * 
 * In production, this would use a CNN model (e.g., ResNet, EfficientNet)
 * trained on plant disease datasets like PlantVillage.
 * 
 * For this demo, it simulates disease detection based on the uploaded
 * image's crop type and returns relevant disease information.
 */

/**
 * Simulate disease detection from an uploaded image
 * 
 * @param {string} cropName - The crop name provided by the user
 * @param {Object} imageInfo - Image metadata
 * @returns {Object} Detection results
 */
function detectDisease(cropName, imageInfo = {}) {
  const normalizedCrop = cropName.toLowerCase().trim();
  
  // Find diseases that affect this crop
  const matchingDiseases = diseases.filter(d => 
    d.crop.toLowerCase().includes(normalizedCrop)
  );

  // If no specific match, provide general diseases
  const detectedDiseases = matchingDiseases.length > 0 
    ? matchingDiseases 
    : diseases.slice(0, 3);

  // Simulate confidence scores (in production, these come from the CNN model)
  const results = detectedDiseases.map((disease, index) => {
    // Primary detection has highest confidence
    const baseConfidence = index === 0 ? 0.85 : 0.6 - (index * 0.15);
    const confidence = Math.round((baseConfidence + Math.random() * 0.1) * 100);

    return {
      disease: {
        id: disease.id,
        name: disease.name,
        crop: disease.crop,
        pathogen: disease.pathogen,
        severity: disease.severity
      },
      confidence: Math.min(confidence, 95),
      symptoms: disease.symptoms,
      causes: disease.causes,
      treatment: disease.treatment,
      prevention: disease.prevention
    };
  });

  // Sort by confidence
  results.sort((a, b) => b.confidence - a.confidence);

  return {
    success: true,
    crop: cropName,
    timestamp: new Date().toISOString(),
    imageAnalysis: {
      status: 'completed',
      processingTime: `${(Math.random() * 2 + 0.5).toFixed(1)}s`,
      modelVersion: 'CropGuard-v2.1-demo',
      note: 'This is a simulated analysis. In production, a trained CNN model (EfficientNet-B4) would analyze the actual leaf/plant image for visual disease markers.'
    },
    detections: results.slice(0, 3),
    healthScore: Math.max(10, 100 - results[0]?.confidence || 0),
    recommendations: [
      'Consult your local agricultural extension officer for confirmation',
      'Take multiple images from different angles for more accurate diagnosis',
      'Act quickly — early treatment prevents disease spread'
    ]
  };
}

/**
 * Get all known diseases
 */
function getAllDiseases() {
  return diseases.map(d => ({
    id: d.id,
    name: d.name,
    crop: d.crop,
    severity: d.severity,
    pathogen: d.pathogen
  }));
}

/**
 * Get disease details by ID
 */
function getDiseaseById(id) {
  return diseases.find(d => d.id === parseInt(id)) || null;
}

module.exports = { detectDisease, getAllDiseases, getDiseaseById };
