import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, Bell, User, LogOut, PlusCircle, Compass, Menu, X, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar({ searchQuery, setSearchQuery, onOpenPlanModal }) {
  const { user, logoutUser, isAuthenticated } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { label: "Home", path: "/" },
    { label: "My Trips", path: "/my-trips" },
    { label: "Build Itinerary", path: "/create" },
    { label: "Community", path: "/#regional-selections" },
    { label: "Profile", path: "/profile" },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E4DC]/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Left: Brand Logo & Main Nav */}
          <div className="flex items-center gap-8 lg:gap-12">
            <Link to="/" className="flex items-center gap-2 group">
              <span className="font-serif-heading text-2xl lg:text-3xl font-bold tracking-tight text-[#0F2D37] group-hover:text-orange-600 transition-colors">
                GlobalTrotter
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
              {navItems.map((item) => {
                const isActive = item.path === "/" && location.pathname === "/";
                if (item.action) {
                  return (
                    <button
                      key={item.label}
                      onClick={item.action}
                      className="text-sm font-medium text-slate-600 hover:text-[#0F2D37] transition-colors py-1 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  );
                }
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={`text-sm font-medium transition-colors py-1 ${
                      isActive
                        ? "text-[#0F2D37] font-semibold border-b-2 border-[#0F2D37]"
                        : "text-slate-600 hover:text-[#0F2D37]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Center/Right: Search Bar & Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            
            {/* Search Input Bar */}
            <div className="relative hidden sm:block w-48 md:w-64 lg:w-80">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                placeholder="Search cities, activities..."
                value={searchQuery || ""}
                onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs lg:text-sm bg-[#EFECE6]/70 hover:bg-[#EAE6DE] focus:bg-white border border-[#E0DBD0] rounded-full text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            {/* Notification Bell */}
            <button
              aria-label="Notifications"
              className="p-2 rounded-full text-slate-600 hover:text-[#0F2D37] hover:bg-[#EFECE6] transition-colors relative"
            >
              <Bell size={19} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full ring-2 ring-[#FAF8F5]" />
            </button>

            {/* Profile Avatar / Auth Controls */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center focus:outline-none ring-2 ring-transparent hover:ring-orange-400 rounded-full transition-all"
                aria-label="User Profile"
              >
                {user?.profilePhotoUrl ? (
                  <img
                    src={user.profilePhotoUrl}
                    alt={user.firstName || "User"}
                    className="w-9 h-9 rounded-full object-cover border border-slate-300 shadow-sm"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#0F2D37] text-white flex items-center justify-center font-semibold text-sm shadow-sm">
                    {user?.firstName ? user.firstName.charAt(0).toUpperCase() : <User size={18} />}
                  </div>
                )}
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <User size={16} />
                        My Profile & Settings
                      </Link>
                      <Link
                        to="/my-trips"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Compass size={16} />
                        My Itineraries
                      </Link>
                      <Link
                        to="/create"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <PlusCircle size={16} />
                        Build New Itinerary
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <ShieldCheck size={16} className="text-orange-500" />
                        Admin Console
                      </Link>
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          logoutUser();
                          navigate("/login");
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer border-t border-slate-100 mt-1"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-sm font-medium text-slate-700">Welcome to GlobeTrotter</p>
                        <p className="text-xs text-slate-400">Sign in to sync your trips</p>
                      </div>
                      <Link
                        to="/login"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50 transition-colors"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile menu toggle button */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-[#EFECE6]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#E8E4DC] space-y-2">
            <div className="px-2 mb-3">
              <input
                type="text"
                placeholder="Search cities, activities..."
                value={searchQuery || ""}
                onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-4 py-2 text-sm bg-white border border-[#E0DBD0] rounded-lg text-slate-800 placeholder-slate-400 outline-none"
              />
            </div>
            {navItems.map((item) => (
              <div key={item.label}>
                {item.action ? (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      item.action();
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-[#EFECE6] rounded-md"
                  >
                    {item.label}
                  </button>
                ) : (
                  <Link
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm font-medium text-slate-700 hover:bg-[#EFECE6] rounded-md"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
