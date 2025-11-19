const fs = require('fs');
const path = require('path');
const tf = require('@tensorflow/tfjs');
const { parse } = require('csv-parse/sync');
const db = require('../db');

const DATA_PATH = path.join(__dirname, '..', 'data', 'students_training.csv');
const MODEL_DIR = path.join(__dirname, 'model');

function loadCSV(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const records = parse(text, {
    columns: true,
    skip_empty_lines: true
  });
  return records;
}

function prepareData(records) {
  // features: gpa, attendance_rate, parent_education, income_level
  const xs = [];
  const ys = [];
  records.forEach(r => {
    if (r.enrolled === undefined || r.enrolled === '') return;
    const gpa = parseFloat(r.gpa) || 0;
    const attendance = parseFloat(r.attendance_rate) || 0;
    const parentEd = parseFloat(r.parent_education) || 0;
    const income = parseFloat(r.income_level) || 0;
    const enrolled = parseInt(r.enrolled) || 0;

    xs.push([gpa, attendance, parentEd, income]);
    ys.push([enrolled]);
  });

  // normalize features (min-max normalization)
  const xTensor = tf.tensor2d(xs);
  const mins = xTensor.min(0);
  const maxs = xTensor.max(0);
  const denom = maxs.sub(mins);

  // handle zero denominators
  const denomData = denom.arraySync().map(v => v === 0 ? 1 : v);
  const denomFixed = tf.tensor1d(denomData);
  const xNormFixed = xTensor.sub(mins).div(denomFixed);

  const yTensor = tf.tensor2d(ys);

  return { xTensor: xNormFixed, yTensor, mins, maxs };
}

async function train() {
  // Ensure data directory exists
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Check if training data exists
  if (!fs.existsSync(DATA_PATH)) {
    console.error('Training CSV not found at', DATA_PATH);
    console.log('Please create students_training.csv with columns: gpa,attendance_rate,parent_education,income_level,enrolled');
    process.exit(1);
  }

  const records = loadCSV(DATA_PATH);
  if (records.length === 0) {
    console.error('Training CSV is empty');
    process.exit(1);
  }

  console.log(`Loaded ${records.length} training samples`);

  const { xTensor, yTensor, mins, maxs } = prepareData(records);

  const model = tf.sequential();
  model.add(tf.layers.dense({ inputShape: [4], units: 16, activation: 'relu' }));
  model.add(tf.layers.dropout({ rate: 0.2 }));
  model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
  model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy']
  });

  console.log('Starting training...');
  const history = await model.fit(xTensor, yTensor, {
    epochs: 40,
    batchSize: 32,
    validationSplit: 0.2,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        console.log(`Epoch ${epoch + 1}: loss=${logs.loss.toFixed(4)}, val_loss=${(logs.val_loss || 0).toFixed(4)}, acc=${(logs.acc || 0).toFixed(4)}`);
      }
    }
  });

  // Ensure model directory exists
  if (!fs.existsSync(MODEL_DIR)) {
    fs.mkdirSync(MODEL_DIR, { recursive: true });
  }

  // Save model topology and weights
  const modelArtifacts = await model.save(tf.io.withSaveHandler(async (artifacts) => {
    // Save model topology
    fs.writeFileSync(path.join(MODEL_DIR, 'model.json'), JSON.stringify(artifacts.modelTopology));

    // Save weights
    if (artifacts.weightData) {
      fs.writeFileSync(path.join(MODEL_DIR, 'weights.bin'), Buffer.from(artifacts.weightData));
    }

    // Save weight specs
    if (artifacts.weightSpecs) {
      fs.writeFileSync(path.join(MODEL_DIR, 'weight_specs.json'), JSON.stringify(artifacts.weightSpecs));
    }

    return { modelArtifactsInfo: artifacts };
  }));
  console.log('Saved model to', MODEL_DIR);

  // Save normalization parameters
  const minsData = mins.arraySync();
  const maxsData = maxs.arraySync();
  fs.writeFileSync(path.join(MODEL_DIR, 'normalization.json'), JSON.stringify({ mins: minsData, maxs: maxsData }));
  console.log('Saved normalization parameters');

  // Save model metadata to database
  const finalAccuracy = history.history.acc ? history.history.acc[history.history.acc.length - 1] : 0;
  db.run(
    'INSERT INTO model_metadata (model_version, accuracy, total_samples, notes) VALUES (?, ?, ?, ?)',
    ['v1.0', finalAccuracy, records.length, 'Trained on student enrollment data'],
    function(err) {
      if (err) {
        console.error('Error saving model metadata:', err);
      } else {
        console.log('Saved model metadata to database');
      }
    }
  );

  // Dispose tensors
  xTensor.dispose();
  yTensor.dispose();
  mins.dispose();
  maxs.dispose();

  console.log('Training completed successfully!');
}

train().catch(err => {
  console.error('Training failed:', err);
  process.exit(1);
});