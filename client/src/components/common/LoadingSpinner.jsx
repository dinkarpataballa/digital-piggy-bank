export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-pink-200 border-t-pink-500" />
    </div>
  );
}
