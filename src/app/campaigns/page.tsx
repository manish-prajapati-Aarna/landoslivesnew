
'use client';

import { useEffect, useState } from 'react';
import Sidebar from '../dashboard/components/Sidebar';
import Topbar from '../dashboard/components/Topbar';
import { Trash2, Inbox } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

interface Campaign {
    campaignId: number;
    campaignName: string;
    datasetName: string;
    sequence: string;
    startDate: string;
    endDate: string;
    followupDays: number;
    status: 'active' | 'paused' | 'completed';
}

export default function CampaignsPage() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>(campaigns);
  
    useEffect(() => {
        const filtered = campaigns.filter((c) =>
            [c.campaignName, c.datasetName, c.sequence, c.status]
                .join(' ')
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
        );
        setFilteredCampaigns(filtered);
    }, [searchTerm, campaigns]);
   

  const fetchCampaigns = async () => {
  try {
    const userId = localStorage.getItem("userId");
    console.log("userId",userId);
    if (!userId) {
      console.error("User ID not found in localStorage");
      return;
    }

    const res = await fetch('/api/campaign', {
      headers: {
        'x-user-id': userId, // ✅ Send user ID to the API
      },
    });

    const json = await res.json();
    console.log("jsonData",json);
    if (res.ok && json.data) {
      setCampaigns(json.data);
    } else {
      console.error("Failed to fetch campaigns:", json?.error);
    }
  } catch (error) {
    console.error('Error fetching campaigns:', error);
  }
};
 useEffect(() => {
        fetchCampaigns();
    }, []);
    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: 'This campaign will be deleted (soft delete).',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        });

        if (result.isConfirmed) {
            try {
                const res = await fetch(`/api/campaign/${id}/delete`, {
                    method: 'DELETE',
                });

                const data = await res.json();

                if (res.ok) {
                    Swal.fire('Deleted!', data.message, 'success');
                    fetchCampaigns(); // Refresh the list after deletion
                } else {
                    Swal.fire('Error', data.error || 'Failed to delete campaign.', 'error');
                }
            } catch (err) {
                console.error('Delete failed:', err);
                Swal.fire('Error', 'Something went wrong.', 'error');
            }
        }
    };
    const handleStatusChange = async (id: number, currentStatus: Campaign['status']) => {
        const { value: newStatus } = await MySwal.fire({
            title: 'Update Campaign Status',
            input: 'select',
            inputOptions: {
                active: 'Active',
                paused: 'Paused',
                completed: 'Completed',
            },
            inputValue: currentStatus,
            showCancelButton: true,
            confirmButtonText: 'Update',
            customClass: {
                popup: 'rounded-xl',
                confirmButton: 'bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm mt-4',
                cancelButton: 'text-sm',
            },
        });

        if (newStatus && newStatus !== currentStatus) {
            try {
                const res = await fetch(`/api/campaign/${id}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: newStatus }),
                });

                if (res.ok) {
                    await MySwal.fire({
                        title: 'Updated!',
                        text: 'Campaign status has been updated.',
                        icon: 'success',
                        confirmButtonColor: '#facc15',
                    });
                    fetchCampaigns();
                } else {
                    throw new Error('Failed to update');
                }
            } catch {
                MySwal.fire('Error', 'Failed to update campaign status.', 'error');
            }
        }
    };

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar />
            <div className="flex flex-col flex-1">
                <Topbar />

                <main className="flex-1 p-6 overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-800">Campaigns</h1>
                        <div className="flex gap-2">
                            <button
                                onClick={() => router.push('/campaigns/builder')}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm font-medium shadow"
                            >
                                + Add Campaign
                            </button>
                        </div>
                    </div>

                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <SummaryBox label="Total Campaigns" value={campaigns.length} />
                        <SummaryBox label="Active Campaigns" value={campaigns.filter(c => c.status === 'active').length} />
                        <SummaryBox label="Paused Campaigns" value={campaigns.filter(c => c.status === 'paused').length} />
                        <SummaryBox label="Completed Campaigns" value={campaigns.filter(c => c.status === 'completed').length} />
                    </section>

                    <section className="bg-white p-2 rounded-xl shadow">
                        <h2 className="text-lg font-semibold mb-2 text-gray-800">All Campaigns</h2>
                        <p className="text-xs text-gray-500 mb-4">
                            Manage your lead outreach campaigns and track their progress
                        </p>
                        <div className="flex gap-2 m-2">
                            <input
                                type="text"
                                placeholder="Search campaigns..."
                                className="border border-gray-300 rounded px-3 py-2 text-sm w-64 shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="overflow-auto rounded-lg border border-gray-200 shadow-sm">
                            <table className="min-w-full text-[11px] table-auto border border-gray-300 rounded">
                                <thead className="bg-gray-100 text-gray-700">
                                    <tr>
                                        <th className="bg-gray-500 text-white px-2 py-1 border border-gray-200 text-left font-bold text-[11px] uppercase">Name</th>
                                        <th className="bg-gray-500 text-white px-2 py-1 border border-gray-200 text-left font-bold text-[11px] uppercase">Dataset</th>
                                        {/* <th className="bg-gray-500 text-white px-2 py-1 border border-gray-200 text-left font-bold text-[11px] uppercase">Sequence</th>  */}
                                        <th className="bg-gray-500 text-white px-2 py-1 border border-gray-200 text-left font-bold text-[11px] uppercase">Status</th>
                                        <th className="bg-gray-500 text-white px-2 py-1 border border-gray-200 text-left font-bold text-[11px] uppercase">Actions</th>
                                    </tr>
                                </thead>
                                
                                <tbody className="divide-y divide-gray-100 bg-white text-xs">
                                    {filteredCampaigns.map(c => (
                                        <tr key={c.campaignId} className="border-t hover:bg-gray-50">
                                            <td className="py-3 px-4">{c.campaignName}</td>
                                            <td className="py-3 px-4">{c.datasetName}</td>
                                            {/* <td className="py-3 px-4">{c.sequence}</td> */}

                                            <td className="py-3 px-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${c.status === 'active'
                                                        ? 'bg-green-100 text-green-700'
                                                        : c.status === 'paused'
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-gray-200 text-gray-600'
                                                        }`}
                                                    onClick={() => handleStatusChange(c.campaignId, c.status)}
                                                >
                                                    {c.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 flex space-x-2">
                                                <Inbox
                                                    size={16}
                                                    className="text-blue-500 cursor-pointer"
                                                    onClick={() => router.push(`/inbound/${c.campaignId}`)}
                                                />
                                                <Trash2 size={16} onClick={() => handleDelete(c.campaignId)}
                                                    className="text-red-500 cursor-pointer" />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                       
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}

function SummaryBox({ label, value }: { label: string; value: number }) {
    return (
        <div className="bg-white p-5 rounded-xl shadow text-center">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    );
}