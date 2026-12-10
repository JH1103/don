
export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100">
      {/* Navigation Bar */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">
          MyWebsite
        </h1>

        <div className="flex gap-6">
          <a href="#" className="hover:text-blue-600">
            Home
          </a>
          <a href="#" className="hover:text-blue-600">
            About
          </a>
          <a href="#" className="hover:text-blue-600">
            Contact
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <section className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <h2 className="text-5xl font-bold text-gray-800">
          Welcome to JH Development
        </h2>

        <p className="mt-5 max-w-lg text-lg text-gray-600">
          I'm learning TypeScript, React and Next.js
          to build modern websites.
        </p>

        <button className="mt-8 rounded-lg bg-blue-600 px-8 py-3 text-white hover:bg-blue-700">
          Get Started
        </button>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-5 text-center text-white">
        © 2026 MyWebsite. All rights reserved.
      </footer>
    </main>
  );
}
