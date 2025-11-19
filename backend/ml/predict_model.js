const tf = require('@tensorflow/tfjs');
const path = require('path');
const fs = require('fs');

const MODEL_DIR = path.join(__dirname, 'model');
let model = null;
let norm = null;

async function loadModel() {
  if (model) return model;
  if (!fs.existsSync(MODEL_DIR)) {
    throw new Error('Model directory not found. Please train the model first using: npm run train');
  }

  // Load model topology
  const modelJsonPath = path.join(MODEL_DIR, 'model.json');
  if (!fs.existsSync(modelJsonPath)) {
    throw new Error('Model topology file not found. Please retrain the model.');
  }
  const modelTopology = JSON.parse(fs.readFileSync(modelJsonPath, 'utf8'));

  // Load weights
  const weightsPath = path.join(MODEL_DIR, 'weights.bin');
  const weightSpecsPath = path.join(MODEL_DIR, 'weight_specs.json');

  let weightData = null;
  let weightSpecs = null;

  if (fs.existsSync(weightsPath) && fs.existsSync(weightSpecsPath)) {
    weightData = fs.readFileSync(weightsPath);
    weightSpecs = JSON.parse(fs.readFileSync(weightSpecsPath, 'utf8'));
  }

  // Create model from artifacts
  model = await tf.loadLayersModel(tf.io.fromMemory({
    modelTopology,
    weightSpecs,
    weightData: weightData ? new Uint8Array(weightData) : undefined
  }));

  const normPath = path.join(MODEL_DIR, 'normalization.json');
  if (!fs.existsSync(normPath)) {
    throw new Error('Normalization file missing. Please retrain the model.');
  }
  norm = JSON.parse(fs.readFileSync(normPath, 'utf8'));

  return model;
}

function normalize(features) {
  const mins = norm.mins;
  const maxs = norm.maxs;
  const denom = maxs.map((m, i) => (m - mins[i]) === 0 ? 1 : (m - mins[i]));
  return features.map((v, i) => (v - mins[i]) / denom[i]);
}

async function predict(features) {
  await loadModel();
  const input = normalize(features);
  const tensor = tf.tensor2d([input]);
  const pred = model.predict(tensor);
  const prob = (await pred.array())[0][0];
  tensor.dispose();
  pred.dispose();
  const prediction = prob >= 0.5 ? 1 : 0;
  return { prediction, probability: prob };
}

module.exports = { predict };