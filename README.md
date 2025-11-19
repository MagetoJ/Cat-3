# Student Enrollment Prediction System

A machine learning application that predicts student enrollment likelihood based on GPA, attendance rate, parent education level, and income level. Built with Node.js, Express, TensorFlow.js, SQLite, Next.js, and Tailwind CSS.

## Features

- Predict student enrollment probability using a trained neural network
- View prediction history with detailed student information
- Model performance metrics and training information
- SQLite database for storing predictions and model metadata
- Modern React frontend with intuitive forms and data visualization

## Project Structure

```
Cat3/
├── backend/              # Node.js Express API server
│   ├── db.js            # SQLite database setup
│   ├── server.js        # Main server with prediction endpoints
│   ├── ml/              # Machine learning scripts
│   │   ├── train_model.js    # Model training script
│   │   └── predict_model.js  # Model prediction utilities
│   ├── data/            # Training data
│   │   └── students_training.csv
│   └── package.json
├── frontend/             # Next.js React application
│   ├── app/             # Next.js app router
│   ├── components/      # React components
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Train the model (first time only):
   ```bash
   npm run train
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:3000`

## Usage

### Making Predictions

1. Go to the "Make Prediction" tab
2. Fill in student information:
   - GPA (0.0 - 4.0)
   - Attendance Rate (0.0 - 1.0)
   - Parent Education Level (1-5 scale)
   - Income Level (1-5 scale)
3. Click "Predict Enrollment"
4. View the prediction result with probability

### Viewing Prediction History

1. Go to the "Prediction History" tab
2. See all previous predictions with student details
3. Each prediction shows enrollment likelihood and probability

### Model Information

1. Go to the "Model Info" tab
2. View model performance metrics
3. See training details and architecture information

## Training Data Format

The system uses CSV training data with the following columns:
- `gpa`: Student GPA (0.0-4.0)
- `attendance_rate`: Attendance percentage (0.0-1.0)
- `parent_education`: Education level (1-5)
- `income_level`: Income level (1-5)
- `enrolled`: Target variable (0 or 1)

## API Endpoints

### POST /api/predict
Predict student enrollment
- Body: `{ gpa, attendance_rate, parent_education, income_level }`
- Response: `{ prediction: 0|1, probability: 0.0-1.0 }`

### GET /api/predictions
Get prediction history
- Query: `?limit=50` (optional)
- Response: Array of prediction records

### GET /api/model-info
Get model metadata
- Response: Model training information and performance metrics

## Technologies Used

- **Backend**: Node.js, Express, TensorFlow.js, SQLite3, csv-parse
- **Frontend**: Next.js, React, Tailwind CSS, Axios
- **Database**: SQLite
- **ML Framework**: TensorFlow.js (tfjs-node)

## Model Architecture

- **Type**: Binary Classification Neural Network
- **Input**: 4 features (GPA, Attendance, Parent Education, Income)
- **Hidden Layers**: 2 layers (16 units, 8 units) with ReLU activation
- **Dropout**: 20% dropout for regularization
- **Output**: 1 unit with Sigmoid activation
- **Optimizer**: Adam (learning rate: 0.001)
- **Loss**: Binary Crossentropy
- **Metrics**: Accuracy

## Notes

- The model must be trained before making predictions
- Training data is normalized using min-max scaling
- Predictions are automatically saved to the database
- Model files are stored in the `backend/ml/model/` directory
- For production deployment, consider using a more robust database and cloud storage for models