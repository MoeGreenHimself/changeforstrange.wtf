import { useState } from "react";
import { logPerformance } from "../lib/runtime-telemetry";

// Helper to log moderation events
const logModerationEvent = (type: string, payload: Record<string, any>) => {
  logPerformance(`moderation_${type}`, 0);
};

type FlagStatus = "open" | "in_review" | "resolved";

type FlaggedItem = {
  id: string;
  title: string;
  creator: string;
  reason: string;
  timestamp: string;
  status: FlagStatus;
};

const MOCK_FLAGS: FlaggedItem[] = [];

export function AdminModerationDashboard() {
  const [items, setItems] = useState<FlaggedItem[]>(MOCK_FLAGS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const updateStatus = (ids: string[], status: FlagStatus) => {
    try {
      setItems((prev) =>
        prev.map((item) =>
          ids.includes(item.id) ? { ...item, status } : item
        )
      );
      logModerationEvent("action", { ids, status });
      setError(null);
    } catch (e) {
      setError("Failed to update items. Please try again.");
      logModerationEvent("action_error", {
        ids,
        status,
        error: String(e),
      });
    }
  };

  const bulkAction = (status: FlagStatus) => {
    if (!selectedIds.size) return;
    updateStatus(Array.from(selectedIds), status);
    setSelectedIds(new Set());
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Moderation Dashboard</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="mb-4 space-x-2">
        <button
          onClick={() => bulkAction("resolved")}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Resolve Selected
        </button>
        <button
          onClick={() => bulkAction("in_review")}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Mark In Review
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-400">No flagged content. System is clear.</p>
      ) : (
        <table className="w-full border-collapse border border-gray-600">
          <thead>
            <tr className="bg-gray-800">
              <th className="border border-gray-600 p-2 text-left">
                <input type="checkbox" />
              </th>
              <th className="border border-gray-600 p-2 text-left">Title</th>
              <th className="border border-gray-600 p-2 text-left">Creator</th>
              <th className="border border-gray-600 p-2 text-left">Reason</th>
              <th className="border border-gray-600 p-2 text-left">Status</th>
              <th className="border border-gray-600 p-2 text-left">When</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const checked = selectedIds.has(item.id);
              return (
                <tr key={item.id} className="hover:bg-gray-800">
                  <td className="border border-gray-600 p-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelect(item.id)}
                    />
                  </td>
                  <td className="border border-gray-600 p-2">{item.title}</td>
                  <td className="border border-gray-600 p-2">{item.creator}</td>
                  <td className="border border-gray-600 p-2">{item.reason}</td>
                  <td className="border border-gray-600 p-2">{item.status}</td>
                  <td className="border border-gray-600 p-2">
                    {item.timestamp}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
