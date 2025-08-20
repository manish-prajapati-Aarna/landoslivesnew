"use client";

import { useState } from "react";
import Sidebar from "../dashboard/components/Sidebar";
import Topbar from "../dashboard/components/Topbar";

export default function SequencesPage() {
  const [selectedStep, setSelectedStep] = useState("sms");
  const [newSequenceName, setNewSequenceName] = useState("");

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Topbar */}
        <div className="bg-white shadow px-4">
          <Topbar />
        </div>
        {/* Main Panel */}
        <div className="flex-1 p-6 bg-gray-100 overflow-y-auto">
          <div className="grid grid-cols-3 gap-6">
            {/* Left: Sequences List */}
            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-bold mb-2">Your Sequences</h2>
              <div className="flex items-center gap-2 mb-4">
                <input
                  value={newSequenceName}
                  onChange={(e) => setNewSequenceName(e.target.value)}
                  placeholder="New sequence name"
                  className="flex-1 px-2 py-1 border border-gray-200 text-sm rounded"
                />
                <button className="bg-orange-400 hover:bg-orange-500 text-white px-3 py-1 text-sm rounded-sm">
                  +
                </button>
              </div>
              <div className="bg-orange-400 text-white p-2 rounded mb-2 text-xs">
                3-Step Follow Up
              </div>
              <p className="text-xs text-gray-400 mt-3">jj</p>
              <p className="text-xs text-right text-gray-400">0 steps</p>
            </div>

            {/* Middle & Right: Tabs and Steps */}
            <div className="bg-white p-4 rounded shadow col-span-2">
              <h2 className="text-lg font-bold mb-2">3-Step Follow Up</h2>

              {/* Tabs */}
              <div className="flex border border-gray-200 rounded overflow-hidden mb-4 text-xs shadow">
                {["SMS", "Email", "Voicemail", "Mail"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSelectedStep(tab.toLowerCase())}
                    className={`flex-1 px-4 py-2 text-center ${selectedStep === tab.toLowerCase()
                        ? "bg-gray-100 text-black"
                        : "bg-orange-50"
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Message Input */}
              <textarea
                placeholder={`Write your ${selectedStep.toUpperCase()} message...`}
                className="w-full border border-gray-200 px-2 py-2 rounded text-xs mb-2"
                rows={5}
              />

              {/* Delay + Add Step */}
              <div className="flex items-center gap-2 mb-4">
                <label className="text-xs font-medium">Delay (days)</label>
                <input
                  type="number"
                  className="border border-gray-200 px-2 py-1 rounded text-sm w-24"
                  defaultValue={0}
                />
                <button className="ml-auto bg-orange-400 hover:bg-orange-500 text-white px-4 py-1 rounded text-sm">
                  Add Step
                </button>
              </div>

              {/* Sequence Steps Display */}
              <h3 className="font-bold mb-2">Sequence Steps</h3>
              <div className="space-y-2 ">
                {[
                  { type: "Email", desc: "Initial outreach email template", day: "Day" },
                  { type: "Sms", desc: "Follow-up text message", day: "Day 3" },
                  { type: "Call", desc: "Phone call script for closing", day: "Day 7" }
                ].map((step, i) => (
                  <div
                    key={i}
                    className="border border-gray-200 rounded p-3 flex justify-between items-center bg-gray-50"
                  >
                    <div>
                      <p className="font-semibold">{step.type}</p>
                      <p className="text-xs text-gray-600">{step.desc}</p>
                    </div>
                    <p className="text-sm font-medium">{step.day}</p>
                  </div>
                ))}
              </div>

              {/* Launch Sequence */}
              <div className="mt-6 flex justify-end">
                <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded text-sm">
                  Launch Sequence
                </button>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
