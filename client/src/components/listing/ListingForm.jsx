
import { useState } from "react";
import { Plus, X } from "lucide-react";

const initialForm = {
  title: "",
  description: "",
  city: "",
  area: "",
  landmark: "",
  rentPerPerson: "",
  deposit: "",
  availableFrom: "",
  stayDuration: "LONG_TERM",
  totalOccupants: "2",
  availableSpots: "1",
  facilities: [],
};

const facilityOptions = [
  "Wi-Fi",
  "AC",
  "Washing Machine",
  "Parking",
  "Kitchen",
  "Furnished",
  "Power Backup",
  "Attached Bathroom",
];

const ListingForm = ({ onSubmit, loading = false }) => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const toggleFacility = (facility) => {
    setForm((previous) => ({
      ...previous,
      facilities: previous.facilities.includes(facility)
        ? previous.facilities.filter((item) => item !== facility)
        : [...previous.facilities, facility],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (Number(form.rentPerPerson) <= 0) {
      nextErrors.rentPerPerson = "Enter a valid rent.";
    }

    if (Number(form.deposit) < 0) {
      nextErrors.deposit = "Deposit cannot be negative.";
    }

    if (Number(form.availableSpots) > Number(form.totalOccupants)) {
      nextErrors.availableSpots =
        "Available spots cannot exceed total occupants.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    const listingData = {
      title: form.title.trim(),
      description: form.description.trim(),

      location: {
        city: form.city.trim(),
        area: form.area.trim(),
        landmark: form.landmark.trim(),
      },

      rentPerPerson: Number(form.rentPerPerson),
      deposit: Number(form.deposit),
      availableFrom: form.availableFrom,
      stayDuration: form.stayDuration,
      totalOccupants: Number(form.totalOccupants),
      availableSpots: Number(form.availableSpots),
      facilities: form.facilities,
    };

    await onSubmit?.(listingData);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border p-6 space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Create Room Listing
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Share your available room with potential roommates.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Listing Title
        </label>
        <input
          name="title"
          required
          minLength={5}
          maxLength={100}
          value={form.title}
          onChange={handleChange}
          placeholder="Example: Spacious furnished room near Hitech City"
          className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Description
        </label>
        <textarea
          name="description"
          required
          minLength={20}
          maxLength={2000}
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the room, flatmates and nearby facilities..."
          className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">City</label>
          <input
            name="city"
            required
            value={form.city}
            onChange={handleChange}
            placeholder="Hyderabad"
            className="w-full border rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Area</label>
          <input
            name="area"
            required
            value={form.area}
            onChange={handleChange}
            placeholder="Madhapur"
            className="w-full border rounded-lg px-4 py-3"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Nearby Landmark
        </label>
        <input
          name="landmark"
          value={form.landmark}
          onChange={handleChange}
          placeholder="Optional landmark"
          className="w-full border rounded-lg px-4 py-3"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Rent Per Person (₹)
          </label>
          <input
            type="number"
            name="rentPerPerson"
            min="1"
            required
            value={form.rentPerPerson}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-3"
          />
          {errors.rentPerPerson && (
            <p className="text-red-500 text-xs mt-1">
              {errors.rentPerPerson}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Security Deposit (₹)
          </label>
          <input
            type="number"
            name="deposit"
            min="0"
            required
            value={form.deposit}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-3"
          />
          {errors.deposit && (
            <p className="text-red-500 text-xs mt-1">
              {errors.deposit}
            </p>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Available From
          </label>
          <input
            type="date"
            name="availableFrom"
            required
            value={form.availableFrom}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Stay Duration
          </label>
          <select
            name="stayDuration"
            value={form.stayDuration}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-3 bg-white"
          >
            <option value="SHORT_TERM">Short term</option>
            <option value="MEDIUM_TERM">Medium term</option>
            <option value="LONG_TERM">Long term</option>
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Total Occupants
          </label>
          <input
            type="number"
            name="totalOccupants"
            min="1"
            max="20"
            required
            value={form.totalOccupants}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Available Spots
          </label>
          <input
            type="number"
            name="availableSpots"
            min="1"
            max="20"
            required
            value={form.availableSpots}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-3"
          />
          {errors.availableSpots && (
            <p className="text-red-500 text-xs mt-1">
              {errors.availableSpots}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-3">
          Facilities
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {facilityOptions.map((facility) => (
            <label
              key={facility}
              className="flex items-center gap-2 text-sm text-gray-700"
            >
              <input
                type="checkbox"
                checked={form.facilities.includes(facility)}
                onChange={() => toggleFacility(facility)}
                className="accent-indigo-600"
              />
              {facility}
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        <Plus size={18} />
        {loading ? "Creating Listing..." : "Create Listing"}
      </button>
    </form>
  );
};

export default ListingForm;
