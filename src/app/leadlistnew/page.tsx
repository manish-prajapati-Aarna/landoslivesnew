'use client';

import {
  flexRender,
  ColumnDef,
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table';
import { useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

import Topbar from '@/app/dashboard/components/Topbar';
import Sidebar from '@/app/dashboard/components/Sidebar';
import { Inbox, Trash2, Users } from 'lucide-react';
import { useRouter } from "next/navigation";

interface Dataset {
  id: number;
  name: string;
  total_leads: number;
  created_at: string;
}

interface LeadList {
  id: string;
  name: string;
  status?: number;
  createdAt?: string;
  leadCount?: number;
}
interface DatasetLead {
  campaignId: string;
  id: number;
  user_id: number;
  name: string | null;
  phone: string | null;
  property_address: string | null;
  zip: string | null;
  zoning: string | null;
  
    strategy: string;
    quality: string;
    size: string;
    location_tag: string;
 
  city: string | null;
  state: string | null;
  status: string | null;
  uploaded_at?: string | null;
}

export default function DatasetPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<number | null>(null);
  const [leads, setLeads] = useState<DatasetLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [loadingDatasets, setLoadingDatasets] = useState(false); // for datasets
  const [newListName, setNewListName] = useState('');
  const [leadLists, setLeadLists] = useState<LeadList[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();


  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData(); // ✅ this is the correct usage
    formData.append("file", file); // 'file' must match your API field

    try {
      const res = await fetch("/api/upload-csv", {
        method: "POST",
        body: formData,
        headers: {
          "x-user-id": localStorage.getItem("userId") || "", // or token if needed
        },
      });


      const result = await res.json();
      if (result.success) {
        await Swal.fire("Success", "CSV uploaded successfully!", "success");
        router.push("/leaddashboard");
      } else {
        await Swal.fire("Error", result.message || "Upload failed", "error");
      }
    } catch (error) {
      console.error("Error uploading CSV:", error);
      await Swal.fire("Error", "Something went wrong during upload.", "error");
    }
  };
  // const selectedList = leadLists.find((list) => list.id === selectedListId);

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    setUserId(storedUserId);
    console.log('Logged-in User ID:', storedUserId);
  }, []);
  const handleImportClick = () => {
    fileInputRef.current?.click(); // trigger hidden file input
  };
  const handleDeleteDataset = async (datasetId: number) => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: 'This will permanently delete the dataset and its leads.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`/api/datasets/${datasetId}`, {
        method: 'DELETE',
      });

      const json = await res.json();

      if (json.success) {
        Swal.fire('Deleted!', 'The dataset has been removed.', 'success');
        setDatasets((prev) => prev.filter((d) => d.id !== datasetId));

        // Optionally clear selected if it was deleted
        if (selectedDatasetId === datasetId) {
          setSelectedDatasetId(null);
          setLeads([]);
        }
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error('Delete failed:', err);
      Swal.fire('Error', 'Failed to delete the dataset.', 'error');
    }
  };

  const fetchDatasets = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("User not authenticated");

      setLoadingDatasets(true); // 👈 Start loading indicator

      // ✅ Call the API that returns only latest grouped dataset
      const res = await fetch(`/api/datasets`, {
        headers: { "x-user-id": userId },
      });

      const json = await res.json();

      if (json.success) {
        setDatasets(json.data); // ✅ Only latest data will be set
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error("Error fetching latest datasets:", err);
      Swal.fire("Error", "Failed to fetch latest lead list", "error");
    } finally {
      setLoadingDatasets(false); // 👈 End loading
    }
  };

  const fetchLeadsByDataset = async (datasetId: number, datasetName: string) => {
    try {
      setLoading(true);

      // Try to extract from "vacant AG Leads - TX"
      const parts = datasetName.split(' ');
      const tags = parts[0] || '';
      const zoning = parts[1] || '';
      const stateMatch = datasetName.match(/Leads\s*-\s*(.*)/);
      const state = stateMatch ? stateMatch[1].trim() : '';

      const query = new URLSearchParams({
        state,
        zoning,
        tags,
      }).toString();

      const res = await fetch(`/api/datasets/${datasetId}/leads?${query}`);
      const json = await res.json();
      console.log("json", json);
      if (json.success) {
        setLeads(json.data);
        setSelectedDatasetId(datasetId);
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error('Error fetching leads:', err);
      Swal.fire('Error', 'Failed to fetch leads', 'error');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchDatasets();
  }, []);

  // 🧱 Define all columns from uploadcsvnew (tempLeadsnew)
  const leadColumns: ColumnDef<DatasetLead>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'phone', header: 'Phone' },
    { accessorKey: 'property_address', header: 'Address' },
    { accessorKey: 'city', header: 'City' },
    { accessorKey: 'state', header: 'State' },
    { accessorKey: 'zip', header: 'ZIP' },
    { accessorKey: 'zoning', header: 'Zoning' },
  {
    accessorKey: 'tags',
  header: () => <span>Tags</span>,
  cell: ({ row }) => {
    const { strategy, quality, size, location_tag } = row.original;

    if (!strategy && !quality && !size && !location_tag) {
      return <span className="text-gray-400">—</span>;
    }

    return (
      <div className="flex flex-col gap-1 text-[10px]">
        {strategy && <div><strong>Strategy:</strong> {strategy}</div>}
        {quality && <div><strong>Quality:</strong> {quality}</div>}
        {size && <div><strong>Size:</strong> {size}</div>}
        {location_tag && <div><strong>Location:</strong> {location_tag}</div>}
      </div>
    );
  }
},





    { accessorKey: 'status', header: 'Status' },
    {
      header: "Action",
      cell: ({  }) => {
        // const campaignId = row.original; // make sure this field exists in your data

        return (
          <Inbox
            size={16}
            className="text-blue-500 cursor-pointer"
            onClick={() => router.push(`/inbound`)}
          />
        );
      },
    }
  ];

  const leadTable = useReactTable({
    data: leads,
    columns: leadColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(), // ✅ required for pagination

  });
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userId = localStorage.getItem('userId');
        if (!userId) throw new Error('User not authenticated');
        setLoadingDatasets(true); // 👈

        const res = await fetch(`/api/datasets?search=${search}`, {
          headers: { 'x-user-id': userId },

        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const json = await res.json();
        setDatasets(json.data); // assuming { success: true, data: [...] }
      } catch (err) {
        console.error("Error fetching datasets:", err);
      } finally {
        setLoadingDatasets(false); // 👈
      }
    };

    const timeout = setTimeout(() => {
      fetchData();
    }, 300); // debounce

    return () => clearTimeout(timeout);
  }, [search]);

  const fetchLeadLists = async () => {
    try {
      setLoading(true);

      // Get user ID from localStorage (client-side only)
      const userId = localStorage.getItem("userId");
      if (!userId) {
        throw new Error("User ID not found in localStorage");
      }

      const res = await fetch('/api/leadtype', {
        method: 'GET',
        headers: {
          'x-user-id': userId,
        },
      });

      const result = await res.json();

      if (result.success && Array.isArray(result.data)) {
        setLeadLists(result.data);
      } else {
        console.warn('Unexpected API response:', result);
        setLeadLists([]);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      Swal.fire('Error', 'Failed to load lead lists.', 'error');
    } finally {
      setLoading(false);
    }
  };


  const handleCreateList = async () => {
    if (!newListName.trim()) {
      Swal.fire('Validation', 'List name is required', 'warning');
      return;
    }

    try {
      const res = await fetch('/api/leadtype', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId!.toString() },
        body: JSON.stringify({ name: newListName, status: 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create list');
      }

      fetchLeadLists();
      Swal.fire('Success', 'List created successfully!', 'success');
      setShowModal(false);
      setNewListName('');
    } catch (error: unknown) {
      console.error('Creation error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create list';
      Swal.fire('Error', errorMessage, 'error');
    }

  };
  if (loadingDatasets && datasets.length === 0) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }
  return (
    <>


      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Topbar />
          {/* Page Header */}
          <div className="flex items-center justify-between px-8 mt-6">
            <div>
              <h1 className="font-bold text-lg">Lead Lists</h1>
              <p className="text-sm text-gray-600">Manage your imported lead lists</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleImportClick}
                className="flex items-center gap-2 px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300"
              >
                <Users size={16} />
                Import Lead
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="px-3 py-1 bg-orange-400 text-white rounded text-sm hover:bg-orange-600"
              >
                + New List
              </button>
            </div>
          </div>
          <div className="flex flex-1 overflow-hidden mt-6  mb-4">
            <aside className="w-70 bg-white border border-gray-300 rounded p-6 overflow-y-auto flex flex-col">
              <h2 className="text-lg font-bold mb-1">Lead Lists</h2>
              <p className="text-sm text-gray-500 mb-3">Manage your imported lead lists</p>

              <input
                type="text"
                placeholder="Search lists..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 border rounded mb-4 text-sm"
              />
              <div className="space-y-2 ">
                {loadingDatasets ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                  </div>) : datasets.length === 0 ? (
                    <p className="text-sm text-gray-400">No datasets found.</p>
                  ) : (

                  datasets.map((ds) => (
                    <div
                      key={ds.id}
                      onClick={() => fetchLeadsByDataset(ds.id, ds.name)}
                      className={`p-2 rounded border text-xs  cursor-pointer flex justify-between items-center ${selectedDatasetId === ds.id ? 'bg-blue-100 border-blue-500' : 'bg-white'
                        }`}
                    >
                      <div>
                        <div className=" text-xs font-medium">{ds.name}</div>
                        <div className="text-xs text-gray-600">{ds.total_leads} leads</div>
                      </div>
                      <button
                        onClick={() => handleDeleteDataset(ds.id)}
                        className=" text-xs text-red-500 hover:text-red-700 ml-2"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )))
                }
              </div>
            </aside>
            {leadLists.map((list) => (
              <div key={list.id} className="p-2 border-b">
                {list.name}
              </div>
            ))}

            {/* Table Display Panel */}
            <main className="flex-1 p-1 overflow-auto border border-gray-300 rounded ml-4 bg-white"> {selectedDatasetId === null ? (
              <div className="flex flex-col items-center justify-center text-center text-gray-700 max-w-xl mx-auto mt-40">
                <h2 className="text-xl font-semibold mb-2">Select a Lead List</h2>
                <p className="text-gray-600 mb-4">
                  Choose a lead list from the sidebar to view and manage its leads.
                </p>
                <div className="flex justify-center gap-4">
                  <button className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300">
                    👥 Import Leads
                  </button>
                  <button className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">
                    + New List
                  </button>
                </div>
              </div>
            ) : loading ? (
              <p>Loading leads...</p>
            ) : leads.length === 0 ? (
              <p>No leads found in this dataset.</p>
            ) : (
              <div className="overflow-x-auto rounded border border-gray-200">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-3 pt-3 mx-3">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search leads..."
                    className="px-3 py-1 text-sm border rounded w-full max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-300"
                  />

                </div>
                <div className="overflow-auto rounded-lg border border-gray-200 shadow-sm">
                  <table className="min-w-full text-[11px] table-auto border border-gray-300 rounded">
                    <thead className="bg-gray-100 text-gray-700">
                      {leadTable.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id} className="border-b border-gray-200">
                          {headerGroup.headers.map((header) => (
                            <th
                              key={header.id}
                              colSpan={header.colSpan}

                              className="bg-gray-500 text-white px-2 py-1 border border-gray-200 text-left font-bold text-[11px] uppercase"
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white text-xs">
                      {leadTable.getRowModel().rows.map((row) => (
                        <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                          {row.getVisibleCells().map((cell) => (
                            <td key={cell.id} className="px-4 py-3 whitespace-nowrap text-gray-800">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Pagination Controls */}
                <div className="flex justify-between items-center mt-4 px-2 text-[11px]">
                  <button
                    onClick={() => leadTable.previousPage()}
                    disabled={!leadTable.getCanPreviousPage()}
                    className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <span>
                    Page {leadTable.getState().pagination.pageIndex + 1} of {leadTable.getPageCount()}
                  </span>

                  <button
                    onClick={() => leadTable.nextPage()}
                    disabled={!leadTable.getCanNextPage()}
                    className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>

              </div>
            )}
            </main>
          </div>
        </div>
        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {/* Modal for Creating New List */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
            <div className="bg-white p-6 rounded shadow-md w-96">
              <h2 className="text-lg font-bold mb-4">Create New Lead List</h2>
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Enter list name"
                className="w-full p-2 border rounded mb-4"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setNewListName('');
                  }}
                  className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateList}
                  className="px-3 py-1 text-sm bg-orange-500 text-white rounded hover:bg-orange-600"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
