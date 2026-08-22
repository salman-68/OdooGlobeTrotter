import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Globe2,
  Eye,
  EyeOff,
  ArrowRight,
  X
} from "lucide-react";

function RegisterPage() {
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    city: "",
    country: "",
    additionalInfo: "",
    profilePhoto: null,
  });

  const [profilePreview, setProfilePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const removePhoto = () => {
  setProfilePreview(null);

  setFormData((prev) => ({
    ...prev,
    profilePhoto: null,
  }));

  if (fileInputRef.current) {
    fileInputRef.current.value = "";
  }
};

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      profilePhoto: file,
    }));

    setProfilePreview(URL.createObjectURL(file));
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = new FormData();
    payload.append("firstName", formData.firstName.trim());
    payload.append("lastName", formData.lastName.trim());
    payload.append("email", formData.email.trim());
    payload.append("password", formData.password);
    payload.append("phoneNumber", formData.phoneNumber.trim());
    payload.append("city", formData.city.trim());
    payload.append("country", formData.country);
    payload.append("additionalInfo", formData.additionalInfo.trim());
    if (formData.profilePhoto) payload.append("profilePhoto", formData.profilePhoto);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        body: payload,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        alert(data.message || "Registration failed. Please try again.");
        return;
      }

      localStorage.setItem("authUser", JSON.stringify(data.user || { email: formData.email.trim() }));
      alert("Registration successful! Please sign in.");
      navigate("/login");
    } catch (error) {
      alert("Something went wrong. Please check your connection and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-xl md:p-10">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-3xl font-bold text-orange-600">
            GlobeTrotter
          </div>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Create Account
          </h1>

          <p className="mt-2 text-slate-500">
            Join GlobeTrotter and start planning your next adventure.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Profile Photo */}
          <div className="flex flex-col items-center">

  <button
    type="button"
    onClick={handlePhotoClick}
    className="relative flex h-28 w-28 items-center justify-center overflow-visible rounded-full border-2 border-dashed border-orange-400 bg-orange-50 transition hover:border-orange-600 hover:bg-orange-100"
    aria-label="Upload profile photo"
  >
    {profilePreview ? (
      <img
        src={profilePreview}
        alt="Profile preview"
        className="h-full w-full rounded-full object-cover"
      />
    ) : (
      <Camera
        size={36}
        className="text-slate-600"
      />
    )}

    {/* Small camera icon */}
    {profilePreview && (
      <div className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-slate-600 text-white shadow-md">
        <Camera size={17} />
      </div>
    )}

    {/* Remove profile photo */}
    {profilePreview && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          removePhoto();
        }}
       className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-slate-600 shadow-md transition hover:bg-slate-300 hover:text-slate-800"
      >
        <X size={12} />
      </button>
    )}

  </button>

  <button
    type="button"
    onClick={handlePhotoClick}
    className="mt-3 text-sm font-medium text-slate-600 transition hover:text-blue-600"
  >
    {profilePreview ? "Change Profile Photo" : "Upload Profile Photo"}
  </button>

  {/* Hidden File Input */}
  <input
    ref={fileInputRef}
    id="profilePhoto"
    name="profilePhoto"
    type="file"
    accept="image/*"
    capture="user"
    onChange={handlePhotoChange}
    className="hidden"
  />
</div>

          {/* First Name + Last Name */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <div>
              <label
                htmlFor="firstName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                First Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Last Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a secure password"
                className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-12 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Phone + City */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <div>
              <label
                htmlFor="phoneNumber"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone Number
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="city"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                City
              </label>

              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Ahmedabad"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

          </div>

          {/* Country */}
          <div>
            <label
              htmlFor="country"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Country
            </label>

            <div className="relative">
              <Globe2
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                <option value="">Select Country</option>
                <option value="India">India</option>
                <option value="USA">United States</option>
                <option value="UK">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Germany">Germany</option>
                <option value="France">France</option>
              </select>
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <label
              htmlFor="additionalInfo"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Additional Information
            </label>

            <textarea
              id="additionalInfo"
              name="additionalInfo"
              value={formData.additionalInfo}
              onChange={handleChange}
              placeholder="Tell us about your travel preferences..."
              rows="4"
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-3.5 font-semibold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-200"
          >
            Create Account
            <ArrowRight size={18} />
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="ml-1 font-semibold text-orange-600 hover:text-orange-700"
          >
            Sign in
          </button>
        </p>

      </div>
    </div>
  );
}

export default RegisterPage;