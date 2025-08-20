"use client";

import { useState, useRef, useEffect } from "react";
import { FileImage } from "lucide-react";
import Swal from "sweetalert2";
import Sidebar from "../dashboard/components/Sidebar";
import Topbar from "../dashboard/components/Topbar";
import { useRouter } from "next/navigation";
import Papa from "papaparse";

interface Lead {
  id: string;
  phone: string;
  score: number;
  name: string;
  last_name?: string;
  street_address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  zoning?: string;
  status?: string;
  tags?: string;
  [key: string]: unknown;
}
interface GroupedLead {
  tags: string;
  zoning: string;
  state: string;
  leadIds: string[];
  count: number;
  _duplicates: Lead[];
}

export default function DashboardPage() {
  const [selectedTab, setSelectedTab] = useState<"uploadLeads" | "dataSet">("uploadLeads");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploadSuccessful, setIsUploadSuccessful] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [groupedLeads, setGroupedLeads] = useState<GroupedLead[]>([]);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const labelMap = {
    uploadLeads: "Upload Leads",
    ...(isUploadSuccessful && { dataSet: "DataSet" }),
  };
  useEffect(() => {
    return () => {
      sessionStorage.removeItem("uploadedLeads");
    };
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedLeads = results.data as Lead[];
        sessionStorage.setItem("uploadedLeads", JSON.stringify(parsedLeads));
        setLeads(parsedLeads);
        setIsUploadSuccessful(true);
        setSelectedTab("dataSet");
        setIsLoading(false);
        Swal.fire({ icon: "success", title: "CSV Uploaded", text: "Leads have been uploaded successfully!" });
      },
      error: (error) => {
        setIsLoading(false);
        Swal.fire({ icon: "error", title: "CSV Error", text: error.message });
      },
    });
  };

  useEffect(() => {
    const stored = sessionStorage.getItem("uploadedLeads");
    if (stored) setLeads(JSON.parse(stored));
  }, []);

  useEffect(() => {
    const grouped = Object.values(
      leads.reduce((acc, lead, index) => {
        // Use existing ID or fallback to index-based ID
        const leadId = lead.id || `temp-${index}`;

        const tagsArray = lead.tags
          ? lead.tags.split(/[,;]+/).map((tag) => tag.trim()).sort()
          : [];
        const normalizedTags = tagsArray.join(",");

        const zoning = lead.zoning || "";
        const state = lead.state || "";
        const key = `${normalizedTags}_${zoning}_${state}`;

        if (!acc[key]) {
          acc[key] = {
            ...lead,
            tags: normalizedTags,
            zoning,
            state,
            leadIds: [leadId],
            count: 1,
            _duplicates: [lead],
          };
        } else {
          acc[key].count += 1;
          acc[key].leadIds.push(leadId);
          acc[key]._duplicates.push(lead);
        }

        return acc;
      }, {} as Record<string, GroupedLead>)
    );

    console.log("grouped:", grouped);
    setGroupedLeads(grouped);
  }, [leads]);


  const handleSubmitDataset = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      return Swal.fire({ icon: "error", title: "Authentication Error", text: "User not authenticated." });
    }

    const datasetsToSend = groupedLeads.map((group) => ({
      name: `${group.tags || "No Tag"} | ${group.zoning || "No Zoning"} | ${group.state || "No State"}`,
      total_leads: group.leadIds.length,
      lead_ids: group.leadIds,
      user_id: Number(userId),
    }));
    console.log("datato", datasetsToSend);
    try {
      const res = await fetch("/api/datasets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({ datasets: datasetsToSend, leads }),
      });

      const data = await res.json();

      if (data.success) {
        sessionStorage.removeItem("uploadedLeads");
        Swal.fire({ icon: "success", title: "Success!", text: "Datasets saved successfully!" }).then(() =>
          router.push("/leadlistnew")
        );
      } else {
        Swal.fire({ icon: "error", title: "Save Failed", text: data.message || "Failed to save datasets." });
      }
    } catch (error) {
      Swal.fire({ icon: "error", title: "Error", text: "Something went wrong. Please try again." });
      console.error('Error fetching dataset:', error);

    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-x-hidden">
      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-white bg-opacity-70">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      <Sidebar />
      <div className="flex flex-col flex-1 overflow-x-hidden">
        <Topbar />
        <main className="flex-1 p-6 bg-gray-100 overflow-y-auto relative">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4 text-black">Lead Dashboard</h2>
            <div className="flex justify-end mb-4">
              <a
                href="/files/sample.csv"
                download="sample.csv"
                className="px-3 py-2 text-xs bg-yellow-400 rounded hover:bg-yellow-500"
              >
                Download Sample CSV
              </a>
            </div>

            <div className="flex flex-wrap gap-2 mb-6 ms-20 bg-orange-50 rounded-lg p-2">
              {(Object.keys(labelMap) as (keyof typeof labelMap)[]).map((tabKey) => (
                <button
                  key={tabKey}
                  onClick={() => setSelectedTab(tabKey)}
                  className={`px-6 py-2 rounded text-xs transition duration-300 ${selectedTab === tabKey
                      ? "bg-yellow-500 text-black font-semibold shadow-md"
                      : "bg-white text-gray-700 hover:bg-gray-200"
                    }`}
                >
                  {labelMap[tabKey]}
                </button>
              ))}
            </div>

            <div className="mt-6">
              {selectedTab === "uploadLeads" && (
                <div className="text-center bg-gray-50 rounded-md shadow-inner p-6">
                  <div onClick={() => fileInputRef.current?.click()} className="cursor-pointer">
                    <FileImage className="mx-auto text-yellow-500 w-14 h-14 mb-2" />
                    <h6 className="text-black font-bold text-sm">Select CSV</h6>
                    {selectedFile && <p className="text-xs text-gray-600 mt-2">📁 {selectedFile.name}</p>}
                  </div>

                  <p className="text-xs text-gray-700 my-4">
                    Upload a CSV file with lead info. We will map fields and score based on property details.
                  </p>

                  <input
                    type="file"
                    accept=".csv"
                    ref={fileInputRef}
                    className="hidden"
                    onClick={(e) => ((e.target as HTMLInputElement).value = "")}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedFile(file);
                        handleFileUpload(e);
                      }
                    }}
                  />
                </div>
              )}

              {selectedTab === "dataSet" && (
                <div className="p-4 bg-gray-50 rounded-md">
                  <h3 className="text-lg font-semibold mb-3">📁 Dataset</h3>
                  {leads.length === 0 ? (
                    <p className="text-gray-500">No leads found.</p>
                  ) : (
                    <>
                      <table className="min-w-full divide-y divide-gray-200 border border-gray-300 rounded-lg overflow-hidden text-sm bg-white shadow">
                        <thead className="bg-gray-200 text-gray-700">
                          <tr>
                            <th className="px-6 py-3 text-left font-semibold">Dataset Name</th>
                            <th className="px-6 py-3 text-left font-semibold">No. of Leads</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {groupedLeads.map((lead, index) => (
                            <tr key={`${lead.tags}_${lead.zoning}_${lead.state}_${index}`}>
                              <td className="px-6 py-3 whitespace-nowrap text-gray-800">
                                {lead.tags || "No Tag"} | {lead.zoning || "No Zoning"} | {lead.state || "No State"}
                              </td>
                              <td className="px-6 py-3 whitespace-nowrap text-gray-600 font-medium">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                  {lead.count} leads
                                </span>
                                <br />
                                {/* <span className="text-xs text-gray-500 mt-1 inline-block">
                                  IDs: {lead.leadIds?.join(", ")}
                                </span> */}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="flex justify-end mt-6">
                        <button
                          onClick={handleSubmitDataset}
                          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded text-sm"
                        >
                          Submit Dataset
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}