export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-300 rounded-2xl p-4 text-center">
      <p className="text-red-600 font-medium">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 px-4 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
