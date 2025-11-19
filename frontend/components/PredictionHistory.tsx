'use client'

export default function PredictionHistory({ predictions }: { predictions: any[] }) {
  const getEnrollmentStatus = (prediction: number) => {
    return prediction === 1 ? 'Likely' : 'Unlikely'
  }

  const getStatusColor = (prediction: number) => {
    return prediction === 1 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Prediction History</h2>

      {predictions.length === 0 ? (
        <p className="text-gray-500">No predictions made yet.</p>
      ) : (
        <div className="space-y-4">
          {predictions.map((pred: any) => (
            <div key={pred.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(pred.prediction)}`}>
                  {getEnrollmentStatus(pred.prediction)} to Enroll
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(pred.created_at).toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">GPA:</span> {pred.gpa}
                </div>
                <div>
                  <span className="font-medium text-gray-700">Attendance:</span> {(pred.attendance_rate * 100).toFixed(1)}%
                </div>
                <div>
                  <span className="font-medium text-gray-700">Parent Education:</span> Level {pred.parent_education}
                </div>
                <div>
                  <span className="font-medium text-gray-700">Income Level:</span> Level {pred.income_level}
                </div>
              </div>

              <div className="mt-2 text-sm">
                <span className="font-medium text-gray-700">Probability:</span> {(pred.probability * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}