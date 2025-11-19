'use client'

export default function ModelInfo({ modelInfo }: { modelInfo: any }) {
  if (!modelInfo || modelInfo.message) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Model Information</h2>
        <div className="bg-yellow-50 p-4 rounded-md">
          <div className="text-yellow-800 font-semibold">No Model Found</div>
          <p className="text-sm text-yellow-700 mt-1">
            {modelInfo?.message || 'Please train the model first using the backend training script.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Model Information</h2>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700">Model Version</h3>
            <p className="text-lg font-semibold text-gray-900">{modelInfo.model_version}</p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700">Training Date</h3>
            <p className="text-lg font-semibold text-gray-900">
              {new Date(modelInfo.training_date).toLocaleDateString()}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700">Accuracy</h3>
            <p className="text-lg font-semibold text-gray-900">
              {(modelInfo.accuracy * 100).toFixed(1)}%
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700">Training Samples</h3>
            <p className="text-lg font-semibold text-gray-900">{modelInfo.total_samples}</p>
          </div>
        </div>

        {modelInfo.notes && (
          <div>
            <h3 className="text-sm font-medium text-gray-700">Notes</h3>
            <p className="text-sm text-gray-600 mt-1">{modelInfo.notes}</p>
          </div>
        )}

        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Model Architecture</h3>
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="text-sm text-gray-600">
              <p><strong>Input Features:</strong> GPA, Attendance Rate, Parent Education Level, Income Level</p>
              <p><strong>Architecture:</strong> Neural Network with 2 hidden layers (16, 8 units) + Dropout</p>
              <p><strong>Output:</strong> Binary classification (Enrolled/Not Enrolled)</p>
              <p><strong>Activation:</strong> ReLU for hidden layers, Sigmoid for output</p>
              <p><strong>Optimizer:</strong> Adam (learning rate: 0.001)</p>
              <p><strong>Loss:</strong> Binary Crossentropy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}