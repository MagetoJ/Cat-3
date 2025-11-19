'use client'

import { useState } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

export default function PredictionForm({ onPredictionMade }: { onPredictionMade: () => void }) {
  const [formData, setFormData] = useState({
    gpa: '',
    attendance_rate: '',
    parent_education: '',
    income_level: ''
  })
  const [isPredicting, setIsPredicting] = useState(false)
  const [predictionResult, setPredictionResult] = useState(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsPredicting(true)
    setPredictionResult(null)

    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, formData)
      setPredictionResult(response.data)
      onPredictionMade()
    } catch (error: any) {
      setPredictionResult({ error: error.response?.data?.error || error.message })
    } finally {
      setIsPredicting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const getEnrollmentStatus = (prediction: number, probability: number) => {
    if (prediction === 1) {
      return {
        status: 'Likely to Enroll',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        description: `High probability of enrollment (${(probability * 100).toFixed(1)}%)`
      }
    } else {
      return {
        status: 'Unlikely to Enroll',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        description: `Low probability of enrollment (${(probability * 100).toFixed(1)}%)`
      }
    }
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Predict Student Enrollment</h2>
      <p className="text-sm text-gray-600 mb-6">
        Enter student information to predict enrollment likelihood
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="gpa" className="block text-sm font-medium text-gray-700">
              GPA (0.0 - 4.0)
            </label>
            <input
              type="number"
              name="gpa"
              id="gpa"
              min="0"
              max="4"
              step="0.1"
              required
              value={formData.gpa}
              onChange={handleChange}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="attendance_rate" className="block text-sm font-medium text-gray-700">
              Attendance Rate (0.0 - 1.0)
            </label>
            <input
              type="number"
              name="attendance_rate"
              id="attendance_rate"
              min="0"
              max="1"
              step="0.01"
              required
              value={formData.attendance_rate}
              onChange={handleChange}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="parent_education" className="block text-sm font-medium text-gray-700">
              Parent Education Level (1-5)
            </label>
            <select
              name="parent_education"
              id="parent_education"
              required
              value={formData.parent_education}
              onChange={(e) => setFormData({...formData, parent_education: e.target.value})}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="">Select level...</option>
              <option value="1">High School or Less</option>
              <option value="2">Some College</option>
              <option value="3">Bachelor's Degree</option>
              <option value="4">Master's Degree</option>
              <option value="5">Doctorate</option>
            </select>
          </div>

          <div>
            <label htmlFor="income_level" className="block text-sm font-medium text-gray-700">
              Income Level (1-5)
            </label>
            <select
              name="income_level"
              id="income_level"
              required
              value={formData.income_level}
              onChange={(e) => setFormData({...formData, income_level: e.target.value})}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="">Select level...</option>
              <option value="1">Very Low (&lt; $25K)</option>
              <option value="2">Low ($25K - $50K)</option>
              <option value="3">Middle ($50K - $100K)</option>
              <option value="4">High ($100K - $150K)</option>
              <option value="5">Very High (&gt; $150K)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPredicting}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isPredicting ? 'Predicting...' : 'Predict Enrollment'}
        </button>
      </form>

      {predictionResult && !predictionResult.error && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Prediction Result</h3>
          <div className={`p-4 rounded-md ${getEnrollmentStatus(predictionResult.prediction, predictionResult.probability).bgColor}`}>
            <div className={`text-lg font-semibold ${getEnrollmentStatus(predictionResult.prediction, predictionResult.probability).color}`}>
              {getEnrollmentStatus(predictionResult.prediction, predictionResult.probability).status}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {getEnrollmentStatus(predictionResult.prediction, predictionResult.probability).description}
            </p>
          </div>
        </div>
      )}

      {predictionResult && predictionResult.error && (
        <div className="mt-6">
          <div className="bg-red-50 p-4 rounded-md">
            <div className="text-red-600 font-semibold">Error</div>
            <p className="text-sm text-red-600 mt-1">{predictionResult.error}</p>
          </div>
        </div>
      )}
    </div>
  )
}