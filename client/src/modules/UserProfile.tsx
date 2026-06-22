import { useState } from "react";
import { logPerformance } from "../lib/runtime-telemetry";

export function UserProfile() {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [sfw, setSfw] = useState(true);
  const [notifyPrefs, setNotifyPrefs] = useState({
    live: true,
    comments: true,
    subs: true,
    moderation: true,
  });
  const [error, setError] = useState<string | null>(null);

  const onAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (typeof window === "undefined") return;
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatar(reader.result as string);
        logPerformance("avatar_upload", 0);
        setError(null);
      };
      reader.onerror = () => {
        setError("Failed to upload avatar");
        logPerformance("avatar_upload_error", 0);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setError("Failed to process avatar");
      logPerformance("avatar_upload_error", 0);
    }
  };

  const saveProfile = () => {
    try {
      logPerformance("profile_save", 0);
      setError(null);
    } catch (e) {
      setError("Failed to save profile");
      logPerformance("profile_save_error", 0);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">User Profile</h1>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="space-y-6">
        {/* Avatar Upload */}
        <div className="border border-gray-600 p-4 rounded">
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
        <div className="border border-gray-600 p-4 rounded">
          <label className="block font-semibold mb-2">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 text-white rounded border border-gray-600"
            placeholder="Enter your display name"
          />
        </div>

        {/* Bio */}
        <div className="border border-gray-600 p-4 rounded">
          <label className="block font-semibold mb-2">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 text-white rounded border border-gray-600"
            placeholder="Tell us about yourself"
            rows={4}
          />
        </div>

        {/* SFW Mode */}
        <div className="border border-gray-600 p-4 rounded flex items-center justify-between">
          <label className="font-semibold">SFW Mode</label>
          <input
            type="checkbox"
            checked={sfw}
            onChange={() => setSfw(!sfw)}
            className="w-5 h-5"
          />
        </div>

        {/* Notification Preferences */}
        <div className="border border-gray-600 p-4 rounded">
          <h3 className="font-semibold mb-4">Notification Preferences</h3>
          <div className="space-y-3">
            {Object.entries(notifyPrefs).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <label className="capitalize">{key}</label>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() =>
                    setNotifyPrefs((prev) => ({
                      ...prev,
                      [key]: !prev[key as keyof typeof prev],
                    }))
                  }
                  className="w-5 h-5"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={saveProfile}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold"
        >
          Save Profile
        </button>
      </div>
    </div>
  );
}
