import { useNavigate } from 'react-router-dom'

const UnauthorizedPage = () => {
  const navigate = useNavigate()

  return (
    <div className="h-screen flex flex-col items-center justify-center gap-4 text-center">
      <span className="text-6xl font-bold text-gray-200">403</span>
      <h1 className="text-xl font-semibold text-gray-800">Access Denied</h1>
      <p className="text-sm text-gray-500">You don't have permission to view this page.</p>
      <button
        onClick={() => navigate(-1)}
        className="mt-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        Go Back
      </button>
    </div>
  )
}

export default UnauthorizedPage
