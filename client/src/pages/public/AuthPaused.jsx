import { Link } from "react-router-dom";
import { Home, Eye } from "lucide-react";

export default function AuthPaused() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
          <Eye size={26} />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          Preview mode
        </h1>
        <p className="mt-3 text-gray-600">
          Login and registration are paused for now. You can browse the
          RoomVibe website without an account.
        </p>

        <Link
          to="/dashboard"
          className="mt-7 block rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Explore the website
        </Link>

        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
        >
          <Home size={16} />
          Back to home
        </Link>
      </section>
    </main>
  );
}
