// app/admin/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export default function Dashboard() {
  /* ---------------- state ---------------- */
  const [userId, setUserId] = useState("");
  const [pageId, setPageId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);

  /* ------------ fetch current user's leads ------------- */
  async function fetchLeads(uid: string) {
    if (!uid) return;

    const res = await fetch("/api/my-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: uid }),
    });

    if (res.ok) {
      const data = await res.json();
      setLeads(data);
    }
  }

  /* -------- load leads whenever userId changes -------- */
  useEffect(() => {
    fetchLeads(userId);
  }, [userId]);

  /* ---------------- form submit ---------------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/admin/add-page", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, pageId, accessToken }),
    });

    if (res.ok) {
      alert("✅ Facebook Page saved successfully");
      fetchLeads(userId); // refresh leads after save
    } else {
      alert("❌ Error saving page");
    }
  }

  /* ---------------- render ---------------- */
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Welcome to Admin Dashboard</h1>

      {/* Page connect form */}
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <input
          type="text"
          placeholder="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Facebook Page ID"
          value={pageId}
          onChange={(e) => setPageId(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Page Access Token"
          value={accessToken}
          onChange={(e) => setAccessToken(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          Save Facebook Page
        </button>
      </form>

      {/* Lead list */}
      {leads.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="font-semibold mb-2">My Leads</h3>
          <ul className="space-y-1 text-sm">
            {leads.map((lead) => (
              <li key={lead.id} className="border p-2 rounded">
                <div>{lead.name}</div>
                <div className="text-xs text-gray-500">{lead.email}</div>
                <div className="text-xs text-gray-500">{lead.phone}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
