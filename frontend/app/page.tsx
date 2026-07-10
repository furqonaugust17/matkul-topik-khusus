export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50">
      <div className="max-w-3xl w-full text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          EventHub Ticketing System
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Your ultimate platform for discovering and booking amazing events.
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/events"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Browse Events
          </a>
          <a
            href="http://localhost:3000/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
          >
            API Documentation
          </a>
        </div>
      </div>
    </main>
  );
}
