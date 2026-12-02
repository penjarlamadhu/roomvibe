
import { Link } from "react-router-dom";
import {
  Home,
  Users,
  ShieldCheck,
  MessageCircle,
  Search,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Wallet,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Find compatible roommates",
    description:
      "Discover people with similar lifestyles, habits and living preferences.",
  },
  {
    icon: Home,
    title: "Discover available rooms",
    description:
      "Explore room listings based on your preferred location and budget.",
  },
  {
    icon: ShieldCheck,
    title: "Connect safely",
    description:
      "Verified accounts and consent-based contact sharing help protect your privacy.",
  },
  {
    icon: MessageCircle,
    title: "Chat privately",
    description:
      "Start conversations after your connection request is accepted.",
  },
];

export default function HomePage() {
  const explorePath = "/register";
  const roomsPath = "/login";
  const steps = [
    "Create your account",
    "Complete your lifestyle profile",
    "Explore compatible roommates",
    "Connect and find your space",
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">

          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <Home size={22} />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              Room<span className="text-indigo-600">Vibe</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to={roomsPath}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Login
            </Link>

            <Link
              to={explorePath}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      <main>

        {/* HERO */}
        <section className="relative bg-gradient-to-br from-indigo-50 via-white to-violet-50">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-2 lg:px-10">

            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
                <Sparkles size={16} />
                A better way to share your space
              </div>

              <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                Find your space.
                <span className="mt-2 block text-indigo-600">
                  Find your people.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                Finding a roommate shouldn't be complicated. Discover rooms
                and people based on your location, budget and lifestyle.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700"
                >
                  Find your roommate
                  <ArrowRight size={19} />
                </Link>

                <Link
                  to={roomsPath}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50"
                >
                  Sign in
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap gap-6 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Lifestyle matching
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Privacy focused
                </span>
              </div>
            </div>

            {/* HERO PREVIEW CARD */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full bg-indigo-200/50 blur-3xl" />
              <div className="absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-violet-200/50 blur-3xl" />

              <div className="relative rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-indigo-100 sm:p-8">

                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-7 text-white sm:p-9">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-indigo-50">
                    <Sparkles size={14} />
                    YOUR NEXT CHAPTER
                  </span>

                  <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
                    A place that feels right.
                  </h2>

                  <p className="mt-3 max-w-sm leading-7 text-indigo-100">
                    Find people who fit your way of living.
                  </p>
                </div>

                <div className="mt-7">
                  <h3 className="mb-5 text-lg font-bold text-slate-900">
                    Your journey starts here
                  </h3>

                  <div className="space-y-5">
                    {steps.map((step, index) => (
                      <div key={step} className="flex items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                          {String(index + 1).padStart(2, "0")}
                        </div>
                        <p className="text-sm font-semibold text-slate-700 sm:text-base">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <MapPin size={19} className="mb-2 text-indigo-600" />
                    <p className="text-xs text-slate-500">Choose your</p>
                    <p className="font-bold text-slate-800">Location</p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Wallet size={19} className="mb-2 text-indigo-600" />
                    <p className="text-xs text-slate-500">Set your</p>
                    <p className="font-bold text-slate-800">Budget</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* FEATURES */}
        <section className="bg-white px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-7xl">

            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                Why RoomVibe?
              </span>

              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Everything you need to find your roommate
              </h2>

              <p className="mt-5 text-base leading-7 text-slate-500 sm:text-lg">
                Make your room-sharing search simpler, safer and more organized.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/60"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon size={26} />
                    </div>

                    <h3 className="mt-6 text-lg font-bold text-slate-900">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>

          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 to-violet-700 px-6 py-14 text-center shadow-xl shadow-indigo-100 sm:px-12 sm:py-16">

            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Ready to find your RoomVibe?
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-indigo-100">
              Create your profile, discover compatible people and find a place
              that feels like home.
            </p>

            <Link
              to={explorePath}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
            >
              Create your account
              <ArrowRight size={18} />
            </Link>

          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-100 bg-white px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <Link to="/" className="flex items-center gap-2">
            <Home size={19} className="text-indigo-600" />
            <span className="font-bold text-slate-800">RoomVibe</span>
          </Link>

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} RoomVibe. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
