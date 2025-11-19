'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

export default function ModelsList({ models }: { models: any[] }) {
  const [selectedModel, setSelectedModel] = useState(null)
  const [predictions, setPredictions] = useState([])

  const handleModelClick = async (model: any) => {
    setSelectedModel(model)
    try {
      const response = await axios.get(`${API_BASE_URL}/models/${model.id}/predictions`)
      setPredictions(response.data)
    } catch (error) {
      console.error('Error fetching predictions:', error)
    }
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Trained Models</h2>

      {models.length === 0 ? (
        <p className="text-gray-500">No models trained yet.</p>
      ) : (
        <div className="space-y-4">
          {models.map((model) => (
            <div
              key={model.id}
              className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:bg-gray-50"
              onClick={() => handleModelClick(model)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{model.name}</h3>
                  <p className="text-sm text-gray-600">Type: {model.type}</p>
                  <p className="text-sm text-gray-600">Status: {model.status}</p>
                  {model.accuracy && (
                    <p className="text-sm text-gray-600">Accuracy: {(model.accuracy * 100).toFixed(2)}%</p>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(model.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedModel && (
        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Predictions for {selectedModel.name}
          </h3>

          {predictions.length === 0 ? (
            <p className="text-gray-500">No predictions made yet.</p>
          ) : (
            <div className="space-y-2">
              {predictions.slice(0, 10).map((prediction: any) => (
                <div key={prediction.id} className="bg-gray-50 p-3 rounded-md">
                  <div className="flex justify-between text-sm">
                    <span>Input: {prediction.input_data}</span>
                    <span>Prediction: {prediction.prediction}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(prediction.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}