import { useState } from "react";
import { logPerformance } from "../lib/runtime-telemetry";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function CreatorOnboarding() {
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [monetization, setMonetization] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoryOptions = [
    "Gaming",
    "Music",
    "Comedy",
    "Education",
    "Lifestyle",
    "Art",
  ];

  const onAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (typeof window === "undefined") return;
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatar(reader.result as string);
        setError(null);
      };
      reader.onerror = () => {
        setError("Failed to upload avatar");
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setError("Failed to process avatar");
    }
  };

  const toggleCategory = (cat: string) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const next = () => {
    if (step < 3) {
      logPerformance("onboarding_step_complete", 0);
      setStep(step + 1);
      setError(null);
    }
  };

  const back = () => {
    if (step > 1) {
      setStep(step - 1);
      setError(null);
    }
  };

  const finish = () => {
    try {
      logPerformance("onboarding_complete", 0);
      setError(null);
    } catch (e) {
      setError("Failed to complete onboarding");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Creator Onboarding</h1>
        <p className="text-gray-400 mb-8">
          Step {step} of 3 — {step === 1 && "Identity Verification"}
          {step === 2 && "Profile Setup"}
          {step === 3 && "Monetization"}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-gray-800 rounded-full h-2 mb-8">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {/* Step 1: Identity Verification */}
        {step === 1 && (
          <div className="bg-gray-800 p-8 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Identity Verification</h2>
            <p className="text-gray-300 mb-6">
              Confirm your identity to proceed with creator setup.
            </p>
            <div className="bg-blue-900 border border-blue-600 p-4 rounded">
              <p className="text-sm">
                ✓ Identity verification is required to become a creator on this
                platform.
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Profile Setup */}
        {step === 2 && (
          <div className="bg-gray-800 p-8 rounded-lg space-y-6">
            <h2 className="text-2xl font-bold">Profile Setup</h2>

            {/* Avatar */}
            <div>
              <label className="block font-semibold mb-2">Avatar</label>
              <input
                type="file"
                accept="image/*"
                onChange={onAvatarUpload}
                className="mb-3"
              />
              {avatar && (
                <img
                  src={avatar}
                  alt="avatar"
                  className="w-20 h-20 rounded-full object-cover"
                />
              )}
            </div>

            {/* Display Name */}
            <div>
              <label className="block font-semibold mb-2">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
                placeholder="Your creator name"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block font-semibold mb-2">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
                placeholder="Tell your audience about yourself"
                rows={4}
              />
            </div>

            {/* Categories */}
            <div>
              <label className="block font-semibold mb-3">Categories</label>
              <div className="grid grid-cols-2 gap-2">
                {categoryOptions.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-4 py-2 rounded transition-colors ${
                      categories.includes(cat)
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Monetization */}
        {step === 3 && (
          <div className="bg-gray-800 p-8 rounded-lg space-y-6">
            <h2 className="text-2xl font-bold">Monetization Setup</h2>

            <div className="bg-green-900 border border-green-600 p-4 rounded mb-4">
              <p className="text-sm">
                💰 Enable monetization to start earning from your content.
              </p>
            </div>

            <div className="flex items-center justify-between">
              <label className="font-semibold">Enable Monetization</label>
              <input
                type="checkbox"
                checked={monetization}
                onChange={() => setMonetization(!monetization)}
                className="w-6 h-6"
              />
            </div>

            {monetization && (
              <div className="bg-gray-700 p-4 rounded">
                <p className="text-sm text-gray-300">
                  ✓ You can now earn revenue from subscriptions, tips, and
                  viewer support.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={back}
            disabled={step === 1}
            className="flex items-center gap-2 px-6 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < 3 ? (
            <button
              onClick={next}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={finish}
              className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold"
            >
              Finish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
