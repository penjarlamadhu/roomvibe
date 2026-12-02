
import { useState } from "react";
import { Search, RotateCcw } from "lucide-react";

const initialFilters = {
  area: "",
  minBudget: "",
  maxBudget: "",
  stayDuration: "",
};

const ListingFilters = ({ onFilter }) => {
  const [filters, setFilters] = useState(initialFilters);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    onFilter?.({
      area: filters.area.trim(),
      minBudget: filters.minBudget === ""
        ? undefined
        : Number(filters.minBudget),
      maxBudget: filters.maxBudget === ""
        ? undefined
        : Number(filters.maxBudget),
      stayDuration: filters.stayDuration,
    });
  };

  const handleReset = () => {
    setFilters(initialFilters);
    onFilter?.({});
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border rounded-2xl p-5 space-y-4"
    >
      <h2 className="font-semibold text-lg text-gray-900">
        Find Your Room
      </h2>

      <div>
        <label className="block text-sm font-medium mb-2">
          Location / Area
        </label>

        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-3.5 text-gray-400"
          />

          <input
            name="area"
            value={filters.area}
            onChange={handleChange}
            placeholder="Enter area or city"
            className="w-full border rounded-lg pl-10 pr-3 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-2">
            Minimum Rent
          </label>

          <input
            type="number"
            name="minBudget"
            min="0"
            value={filters.minBudget}
            onChange={handleChange}
            placeholder="₹ 5,000"
            className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Maximum Rent
          </label>

          <input
            type="number"
            name="maxBudget"
            min="0"
            value={filters.maxBudget}
            onChange={handleChange}
            placeholder="₹ 15,000"
            className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Stay Duration
        </label>

        <select
          name="stayDuration"
          value={filters.stayDuration}
          onChange={handleChange}
          className="w-full border rounded-lg px-3 py-3 bg-white outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Any duration</option>
          <option value="SHORT_TERM">Short term</option>
          <option value="MEDIUM_TERM">Medium term</option>
          <option value="LONG_TERM">Long term</option>
        </select>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700"
        >
          Apply Filters
        </button>

        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset filters"
          className="px-4 border rounded-lg hover:bg-gray-50"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </form>
  );
};

export default ListingFilters;
