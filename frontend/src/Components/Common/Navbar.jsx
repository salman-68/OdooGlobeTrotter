import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/login");
  };

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">

        {/* Logo + Name */}
        <Link
          to="/"
          className="flex items-center gap-2"
        >
          <img
            src="/logo.png"
            alt="GlobeTrotter Logo"
            className="h-9 w-9 object-contain"
          />

          <span className="text-xl font-bold text-slate-800">
            Globe<span className="text-orange-600">Trotter</span>
          </span>
        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-5">
          <Link
            to="/login"
            className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            Sign In
          </Link>

          <button
            type="button"
            onClick={handleGetStarted}
            className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
          >
            Get Started
          </button>
        </div>

      </div>
    </header>
  );
}

export default Navbar;