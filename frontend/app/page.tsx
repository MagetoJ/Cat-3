'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import PredictionForm from '../components/PredictionForm'
import PredictionHistory from '../components/PredictionHistory'
import ModelInfo from '../components/ModelInfo'

const API_BASE_URL = 'http://localhost:8000/api'

export default function Home() {
  const [predictions, setPredictions] = useState([])
  const [modelInfo, setModelInfo] = useState(null)
  const [activeTab, setActiveTab] = useState('predict')

  useEffect(() => {
    fetchPredictions()
    fetchModelInfo()
  }, [])

  const fetchPredictions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/predictions`)
      setPredictions(response.data)
    } catch (error) {
      console.error('Error fetching predictions:', error)
    }
  }

  const fetchModelInfo = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/model-info`)
      setModelInfo(response.data)
    } catch (error) {
      console.error('Error fetching model info:', error)
    }
  }

  const handlePredictionMade = () => {
    fetchPredictions()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Student Enrollment Prediction</h1>
          <p className="mt-2 text-sm text-gray-600">
            Predict student enrollment likelihood based on GPA, attendance, parent education, and income level
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('predict')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'predict'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Make Prediction
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'history'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Prediction History
              </button>
              <button
                onClick={() => setActiveTab('model')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'model'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Model Info
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="mt-6">
            {activeTab === 'predict' && (
              <PredictionForm onPredictionMade={handlePredictionMade} />
            )}
            {activeTab === 'history' && (
              <PredictionHistory predictions={predictions} />
            )}
            {activeTab === 'model' && (
              <ModelInfo modelInfo={modelInfo} />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}