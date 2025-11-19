'use client'

import { useState } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

export default function TrainingForm({ onModelTrained }: { onModelTrained: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'classification',
    features: '',
    labels: '',
    epochs: 100
  })
  const [isTraining, setIsTraining] = useState(false)
  const [trainingResult, setTrainingResult] = useState(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsTraining(true)
    setTrainingResult(null)

    try {
      // Parse the input data
      const features = JSON.parse(formData.features)
      const labels = JSON.parse(formData.labels)

      const response = await axios.post(`${API_BASE_URL}/train`, {
        ...formData,
        features,
        labels
      })

      setTrainingResult(response.data)
      onModelTrained()
    } catch (error: any) {
      setTrainingResult({ error: error.response?.data?.error || error.message })
    } finally {
      setIsTraining(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Train New Model</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Model Name
          </label>
          <input
            type="text"
            name="name"
            id="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700">
            Model Type
          </label>
          <select
            name="type"
            id="type"
            value={formData.type}
            onChange={handleChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            <option value="classification">Classification</option>
            <option value="regression">Regression</option>
          </select>
        </div>

        <div>
          <label htmlFor="features" className="block text-sm font-medium text-gray-700">
            Features (JSON array of arrays)
          </label>
          <textarea
            name="features"
            id="features"
            required
            rows={4}
            value={formData.features}
            onChange={handleChange}
            placeholder='[[1, 2, 3], [4, 5, 6], ...]'
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="labels" className="block text-sm font-medium text-gray-700">
            Labels (JSON array of arrays)
          </label>
          <textarea
            name="labels"
            id="labels"
            required
            rows={4}
            value={formData.labels}
            onChange={handleChange}
            placeholder='[[0, 1], [1, 0], ...] for classification or [[1.5], [2.3], ...] for regression'
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="epochs" className="block text-sm font-medium text-gray-700">
            Epochs
          </label>
          <input
            type="number"
            name="epochs"
            id="epochs"
            min="1"
            max="1000"
            value={formData.epochs}
            onChange={handleChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={isTraining}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isTraining ? 'Training...' : 'Train Model'}
        </button>
      </form>

      {trainingResult && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Training Result</h3>
          <pre className="bg-gray-100 p-4 rounded-md text-sm overflow-auto">
            {JSON.stringify(trainingResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}