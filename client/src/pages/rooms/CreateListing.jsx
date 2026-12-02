import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ImagePlus, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { savePreviewListing } from "../../utils/previewListings";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const API_STAY_DURATION = {
  SHORT_TERM: "1_3_MONTHS",
  MEDIUM_TERM: "3_6_MONTHS",
  LONG_TERM: "6_12_MONTHS",
  FLEXIBLE: "FLEXIBLE",
};

const createPreviewImage = async (file) => {
  const objectUrl = URL.createObjectURL(file);
  let image;

  try {
    image = await new Promise((resolve, reject) => {
      const loadedImage = new Image();
      loadedImage.onload = () => resolve(loadedImage);
      loadedImage.onerror = () => reject(new Error("Unable to read this image."));
      loadedImage.src = objectUrl;
    });

    const scale = Math.min(1, 1280 / image.width, 1280 / image.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.78)
    );

    if (!blob) {
      throw new Error("Unable to prepare this image for preview.");
    }

    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Unable to prepare this image for preview."));
        }
      };
      reader.onerror = () => reject(new Error("Unable to read this image."));
      reader.readAsDataURL(blob);
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

const initialForm = {
  title: "",
  description: "",
  city: "",
  state: "",
  locality: "",
  rent: "",
  deposit: "",
  roomType: "",
  genderPreference: "ANY",
  availableFrom: "",
  duration: "LONG_TERM",
  amenities: [],
};

const AMENITIES = [
  "Wi-Fi",
  "AC",
  "Washing Machine",
  "Kitchen",
  "Parking",
  "Furnished",
  "Attached Bathroom",
  "Gym",
  "Power Backup",
  "Water Supply",
];

export default function CreateListing() {
  const navigate = useNavigate();
  const { token, isDemoMode } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const photoUrlsRef = useRef(new Set());
  const [cameraStream, setCameraStream] = useState(null);

  useEffect(
    () => () => {
      photoUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    },
    []
  );

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const toggleAmenity = (amenity) => {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity],
    }));
  };

  const addPhotoFiles = (selectedFiles) => {
    setError("");

    if (photos.length + selectedFiles.length > MAX_IMAGES) {
      setError(`You can add up to ${MAX_IMAGES} room photos.`);
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        !ALLOWED_IMAGE_TYPES.includes(file.type) ||
        file.size > MAX_IMAGE_SIZE
    );

    if (invalidFile) {
      setError(
        "Choose JPG, PNG, or WEBP photos that are each 5 MB or smaller."
      );
      return;
    }

    const addedPhotos = selectedFiles.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      photoUrlsRef.current.add(previewUrl);
      return { file, previewUrl };
    });

    setPhotos((current) => [...current, ...addedPhotos]);
  };

  const handlePhotoSelection = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";
    addPhotoFiles(selectedFiles);
  };

  const closeCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraStream(null);
  };

  const openCamera = async () => {
    setError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      setCameraStream(stream);
    } catch (cameraError) {
      setError(
        cameraError.name === "NotAllowedError"
          ? "Camera access was denied. Allow camera access or upload a photo instead."
          : "Unable to open the camera. Upload a photo instead."
      );
    }
  };

  const capturePhoto = async () => {
    const video = videoRef.current;

    if (!video?.videoWidth || !video.videoHeight) {
      setError("The camera is still starting. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / video.videoWidth, 1280 / video.videoHeight);
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.88)
    );

    if (!blob) {
      setError("Unable to capture a photo. Please try again.");
      return;
    }

    addPhotoFiles([
      new File([blob], `room-photo-${Date.now()}.jpg`, {
        type: "image/jpeg",
      }),
    ]);
    closeCamera();
  };

  const removePhoto = (photoToRemove) => {
    URL.revokeObjectURL(photoToRemove.previewUrl);
    photoUrlsRef.current.delete(photoToRemove.previewUrl);
    setPhotos((current) =>
      current.filter((photo) => photo !== photoToRemove)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isDemoMode) {
      try {
        setLoading(true);
        const images = await Promise.all(
          photos.map(({ file }) => createPreviewImage(file))
        );

        savePreviewListing({
          id: `preview-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: form.title.trim(),
          description: form.description.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          locality: form.locality.trim(),
          rent: Number(form.rent),
          deposit: Number(form.deposit),
          roomType: form.roomType,
          duration: form.duration,
          availableFrom: form.availableFrom,
          amenities: form.amenities,
          images,
          image: images[0] || "",
          status: "AVAILABLE",
          isPreviewListing: true,
        });
        navigate("/rooms");
      } catch (err) {
        setError(err.message || "Unable to save preview listing.");
      } finally {
        setLoading(false);
      }

      return;
    }

    if (Number(form.rent) <= 0) {
      setError("Monthly rent must be greater than zero.");
      return;
    }

    if (Number(form.deposit) < 0) {
      setError("Deposit cannot be negative.");
      return;
    }

    try {
      setLoading(true);

      const listingData = new FormData();
      listingData.append("title", form.title.trim());
      listingData.append("description", form.description.trim());
      listingData.append(
        "location",
        JSON.stringify({
          city: form.city.trim(),
          state: form.state.trim(),
          area: form.locality.trim(),
        })
      );
      listingData.append("rentPerPerson", String(Number(form.rent)));
      listingData.append("deposit", String(Number(form.deposit)));
      listingData.append("availableFrom", form.availableFrom);
      listingData.append(
        "stayDuration",
        API_STAY_DURATION[form.duration] || "6_12_MONTHS"
      );
      listingData.append(
        "totalOccupants",
        form.roomType === "SHARED" ? "2" : "1"
      );
      listingData.append("availableSpots", "1");
      listingData.append("roomType", form.roomType);
      form.amenities.forEach((amenity) =>
        listingData.append("facilities", amenity)
      );
      photos.forEach(({ file }) => listingData.append("roomImages", file));

      const response = await fetch(`${API_URL}/listings`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: listingData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create listing.");
      }

      navigate("/rooms");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="font-semibold text-indigo-600">ROOMVIBE LISTINGS</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Create a room listing
          </h1>
          <p className="mt-2 text-gray-500">
            Share your available room with people looking for a place to stay.
          </p>
          {isDemoMode && (
            <p className="mt-3 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
              Preview mode: listings are saved in this browser only and are not shared with other users.
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8"
        >
          <section>
            <h2 className="mb-2 text-lg font-bold">Room photos</h2>
            <p className="mb-4 text-sm text-gray-500">
              Add up to {MAX_IMAGES} photos. JPG, PNG, or WEBP, up to 5 MB each.
              On supported devices, Take a photo opens your camera.
            </p>

            <input
              ref={uploadInputRef}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              multiple
              onChange={handlePhotoSelection}
              className="hidden"
              aria-label="Upload room photos"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              capture="environment"
              onChange={handlePhotoSelection}
              className="hidden"
              aria-label="Take a room photo"
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                <ImagePlus size={18} />
                Upload photos
              </button>
              <button
                type="button"
                onClick={openCamera}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Camera size={18} />
                Take a photo
              </button>
            </div>

            {cameraStream && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Take a room photo"
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
              >
                <div className="w-full max-w-2xl rounded-2xl bg-white p-4 shadow-xl">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="max-h-[70vh] w-full rounded-xl bg-black object-contain"
                  />
                  <div className="mt-4 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeCamera}
                      className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
                    >
                      Capture photo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {photos.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo) => (
                  <div
                    key={photo.previewUrl}
                    className="relative aspect-video overflow-hidden rounded-xl border border-gray-200"
                  >
                    <img
                      src={photo.previewUrl}
                      alt="Room preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo)}
                      aria-label="Remove photo"
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-2 text-gray-700 shadow hover:bg-white"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-5 text-lg font-bold">Basic details</h2>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Listing title
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Spacious room near Hitech City"
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={5}
                  maxLength={1000}
                  placeholder="Describe the room, facilities, house rules and nearby places..."
                  required
                  className={inputClass}
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.description.length}/1000
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Room type
                </label>
                <select
                  name="roomType"
                  value={form.roomType}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select room type</option>
                  <option value="PRIVATE">Private room</option>
                  <option value="SHARED">Shared room</option>
                  <option value="APARTMENT">Entire apartment</option>
                  <option value="PG">Paying guest</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-5 text-lg font-bold">Location</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  City
                </label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Hyderabad"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  State
                </label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="e.g. Telangana"
                  required
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Locality / Area
                </label>
                <input
                  name="locality"
                  value={form.locality}
                  onChange={handleChange}
                  placeholder="e.g. Madhapur"
                  required
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-5 text-lg font-bold">Rent and availability</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Monthly rent (₹)
                </label>
                <input
                  type="number"
                  name="rent"
                  value={form.rent}
                  onChange={handleChange}
                  min="1"
                  placeholder="e.g. 8000"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Security deposit (₹)
                </label>
                <input
                  type="number"
                  name="deposit"
                  value={form.deposit}
                  onChange={handleChange}
                  min="0"
                  placeholder="e.g. 10000"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Available from
                </label>
                <input
                  type="date"
                  name="availableFrom"
                  value={form.availableFrom}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Stay duration
                </label>
                <select
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="SHORT_TERM">1–3 months</option>
                  <option value="MEDIUM_TERM">3–6 months</option>
                  <option value="LONG_TERM">6+ months</option>
                  <option value="FLEXIBLE">Flexible</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Preferred occupant
                </label>
                <select
                  name="genderPreference"
                  value={form.genderPreference}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="ANY">No preference</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-bold">Amenities</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {AMENITIES.map((amenity) => {
                const selected = form.amenities.includes(amenity);

                return (
                  <label
                    key={amenity}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-gray-200 text-gray-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleAmenity(amenity)}
                      className="accent-indigo-600"
                    />
                    {amenity}
                  </label>
                );
              })}
            </div>
          </section>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Publishing..." : "Publish listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}