
const NotFound = () => {
  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center px-6">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
          Error 404
        </p>

        <h1 className="mt-4 text-7xl font-bold tracking-tight text-gray-900">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-semibold text-gray-800">
          Page not found
        </h2>

        <p className="mt-3 max-w-md mx-auto text-gray-500">
          Sorry, we couldn’t find the page you’re looking for. It may have
          been moved or the URL might be incorrect.
        </p>

        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Go Back
          </button>

          <a
            href="/"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
