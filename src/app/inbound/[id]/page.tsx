'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../dashboard/components/Sidebar';
import Topbar from '../../dashboard/components/Topbar';
import {
  CalendarDays,
  Megaphone, CheckCircle, AlertTriangle,
  Loader2
} from "lucide-react";
import { useParams } from 'next/navigation';
import Swal from 'sweetalert2';
type TagCategory = 'quality' | 'strategy' | 'size' | 'location_tag';
type TagSelection = {
  quality: string;
  strategy: string;
  size: string;
  location_tag: string;
};

interface Campaign {
  id: number;
  campaignName: string;
  dataset_id: number;

  status: string;
}

interface Lead {
  quality: string;
  strategy: string;
  size: string;
  location_tag: string;
  replyStatus: string;
  reply: string;
  zoning: string;
  tags: string;
  status: string;
  phone: string;
  city: string;
  zip: string;
  property_address: string;
  state: string;
  uploaded_at: string;
  id: number;
  datasetId: number;
  name: string;
  phoneNumber: string;
  replies: string;
  tag: string;
}

interface Dataset {
  id: number;
  name: string;
  // Add other fields as needed
}
interface CampaignMessage {
  quality: string;
  strategy: string;
  size: string;
  location_tag: string;
  state: string;
  phone: string;
  city: string;
  zip: string;

  reply_id: number;
  replyStatus: string;
  length: number;
  map(arg0: (msg: CampaignMessage, i: Lead) => React.JSX.Element): React.ReactNode;
  id: number;
  message: string;
  type: string;
  created_at: string;
  property_address: string;
  // Add any other fields from campaign_message
}
export default function InboundDashboard() {

  const params = useParams();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeComposer, setActiveComposer] = useState<"SMS" | "EMAIL" | null>(null);
  const [message, setMessage] = useState('');
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [selectedLeadIndex, setSelectedLeadIndex] = useState<number | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredLeads, setFilteredLeads] = useState(leads);
  const [campaignMessage, setCampaignMessage] = useState<CampaignMessage[] | null>(null);
  const [showTagModal, setShowTagModal] = useState(false);

  const [isEditingTag, setIsEditingTag] = useState(false);


  // const [selectedTags, setSelectedTags] = useState<any>({});

  const [selectedTags, setSelectedTags] = useState<TagSelection>({
    quality: '',
    strategy: '',
    size: '',
    location_tag: ''
  });

  //  console.log('Tag Data:', tagData);


  const [tagsAdded, setTagsAdded] = useState(false);

  const tagCategories: Record<TagCategory, string[]> = {
    quality: ["New Lead", "Starred", "Hot Lead"],
    strategy: ["Wholesale Deal", "Subdivide", "Buy & Flip"],
    size: ["<1 Acre", "1-5 Acres", "5+ Acres"],
    location_tag: ["Mohave County", "Pinal County", "Arizona"],
  };


  useEffect(() => {
    const hasTags =
      campaignMessage &&
      campaignMessage[0] &&
      (campaignMessage[0].quality ||
        campaignMessage[0].strategy ||
        campaignMessage[0].size ||
        campaignMessage[0].location_tag);
    setTagsAdded(!!hasTags);

    if (hasTags) {
      setSelectedTags({
        quality: campaignMessage[0]?.quality,
        strategy: campaignMessage[0]?.strategy,
        size: campaignMessage[0]?.size,
        location_tag: campaignMessage[0]?.location_tag,
      });
      setIsEditingTag(true);
    }
  }, [campaignMessage]);
  const handleCategoryClick = (category: keyof TagSelection, tag: string) => {
    setSelectedTags((prev) => ({
      ...prev,
      [category]: prev[category] === tag ? '' : tag,
    }));
  };




  const handleTagSave = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        console.error("User ID not found");
        return;
      }

      const leadId = filteredLeads[selectedLeadIndex!]?.id;
      if (!leadId) {
        console.error("Lead ID not found");
        return;
      }

      const response = await fetch(`/api/leads/${leadId}/tag`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(selectedTags), // sending fields directly
      });
      // Hide the button
      setShowTagModal(false);
      const data = await response.json();

      if (!response.ok) {
        console.error("Update error:", data?.message);
        await import('sweetalert2').then((Swal) =>
          Swal.default.fire({
            icon: 'error',
            title: 'Update failed',
            text: data?.message || 'Something went wrong',
            timer: 2000,
            showConfirmButton: false,
          })
        );
        return;
      }

      // Close the modal first
      setShowTagModal(false);

      // Wait briefly to avoid modal conflict, then show Swal
      setTimeout(async () => {
        import('sweetalert2').then((Swal) =>
          Swal.default.fire({
            icon: 'success',
            title: 'Lead updated successfully!',
            timer: 1500,
            showConfirmButton: false,
          })
        );
        if (selectedLeadIndex !== null && filteredLeads[selectedLeadIndex]) {
          await handleScheduleClick(filteredLeads[selectedLeadIndex]);
        }
      }, 200); // 200ms delay ensures clean modal transition
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Unexpected error:", error.message);
        await import('sweetalert2').then((Swal) =>
          Swal.default.fire({
            icon: 'error',
            title: 'Error',
            text: error.message,
            timer: 2000,
            showConfirmButton: false,
          })
        );
      } else {
        console.error("Unknown error:", error);
      }
    }
  };
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const results = leads.filter((lead) =>
      [lead.name, lead.phone, lead.property_address, lead.city, lead.state, lead.zip, lead.replies]
        .some((field) => field?.toLowerCase().includes(term))
    );
    setFilteredLeads(results);
  }, [searchTerm, leads]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
        if (!userId) {
          console.error('No user ID found in localStorage');
          setLoading(false);
          return;
        }

        const [campaignRes, datasetRes] = await Promise.all([
          fetch(`/api/campaign/${params.id}`, {
            headers: { 'x-user-id': userId }
          }),
          fetch(`/api/datasets`, {
            headers: { 'x-user-id': userId }
          })
        ]);

        const campaignJson = await campaignRes.json();
        const datasetJson = await datasetRes.json().catch(() => {
          console.error('Failed to parse datasets JSON');
          return {};
        });

        if (campaignRes.ok && campaignJson?.data) {
          setCampaign(campaignJson.data.campaign);
          setLeads(campaignJson.data.leads || []);
        } else {
          console.error('Campaign fetch error:', campaignJson?.error || 'Unknown error');
        }

        if (datasetRes.ok && datasetJson?.data) {
          setDatasets(datasetJson.data || []);
        } else {
          console.error('Dataset fetch error:', datasetJson?.message || 'Unknown error');
        }
      } catch (err) {
        console.error('Error in fetchAll:', err);
      } finally {
        setLoading(false);
      }
    };

    if (params?.id) {
      fetchAll();
    }
  }, [params?.id]);
  const fetchLeadsByDatasetId = async (id: number) => {
    try {
      const res = await fetch(`/api/datasets/${id}/leads`, { headers: { 'x-user-id': '1' } });
      const json = await res.json();

      console.log('lefsss:', json);
      setLeads(json.success ? json.data : []);
    } catch (err) {
      console.error('Failed to fetch leads', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!campaign) return <div>Loading campaign...</div>;
  const handleScheduleClick = async (lead: Lead) => {
    try {
      const userId = localStorage.getItem('userId') || '';
      if (!userId) {
        console.warn('User ID not found in localStorage');
        return;
      }

      const res = await fetch(`/api/campaign_message?leadId=${lead.id}`, {
        headers: { 'x-user-id': userId },
      });

      if (!res.ok) {
        console.error('❌ Failed to fetch campaign messages');
        return;
      }

      const data = await res.json();
      console.log('✅ Campaign Messages:', data);

      setCampaignMessage(data.messages);

      const firstMessage = data.messages?.[0];

      if (
        firstMessage &&
        firstMessage.message_id &&
        firstMessage.campaign_list_id &&
        firstMessage.templeadsnew_id
      ) {
        sessionStorage.setItem('message_id', String(firstMessage.message_id));
        sessionStorage.setItem('campaign_list_id', String(firstMessage.campaign_list_id));
        sessionStorage.setItem('templeadsnew_id', String(firstMessage.templeadsnew_id));

        console.log('✅ Stored in sessionStorage:');
        console.log('message_id:', sessionStorage.getItem('message_id'));
        console.log('campaign_list_id:', sessionStorage.getItem('campaign_list_id'));
        console.log('templeadsnew_id:', sessionStorage.getItem('templeadsnew_id'));
      } else {
        console.warn('⚠️ Missing expected fields in first message:', firstMessage);
      }
    } catch (err) {
      console.error('❌ Error fetching campaign messages:', err);
    }
  };


  const handleSendReply = async () => {
    try {
      const userId = localStorage.getItem('userId');
      const campaignListId = sessionStorage.getItem('campaign_list_id');
      const templeadsnewId = sessionStorage.getItem('templeadsnew_id');
      const type = activeComposer; // 'SMS' or 'EMAIL'

      if (!userId || !campaignListId || !templeadsnewId || !selectedMessageId) {
        return Swal.fire('Error', 'Missing required information. Please try again.', 'error');
      }

      const res = await fetch(`/api/campaign_message/${selectedMessageId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,  // ✅ User ID safely passed in header
        },
        body: JSON.stringify({
          reply: message,
          type,
          campaign_list_id: Number(campaignListId),
          templeadsnew_id: Number(templeadsnewId),
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        Swal.fire('Success', `${type} reply sent successfully.`, 'success');

        if (selectedLeadIndex !== null && leads[selectedLeadIndex]) {
          await handleScheduleClick(leads[selectedLeadIndex]);
        }

        closeModal();
      } else {
        Swal.fire('Error', data.error || 'Failed to send reply.', 'error');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      Swal.fire('Server Error', 'Something went wrong while sending the reply.', 'error');
    }
  };




  const openModal = (type: 'SMS' | 'EMAIL', messageId?: number) => {
    setActiveComposer(type);
    setSelectedMessageId(messageId ?? null); // Set to null if no ID passed
  };


  const closeModal = () => {
    setActiveComposer(null);
    setMessage('');
    setSelectedMessageId(null);
  };
  /* ─────────── UI ─────────── */
  return (

    <div className="flex h-screen overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />

        {/* Page heading */}
        <div className="px-6 pt-4 bg-white">
          <h2 className="text-2xl font-semibold">Ultimate Inbound System</h2>
          <p className="text-xs text-gray-600">
            AI‑powered lead management and communication
          </p>
        </div>

        {/* Main two‑column area */}
        <div className="flex flex-1 bg-gray-100 overflow-hidden">
          {/* ───────── Left: Firehose ───────── */}
          <div className="w-[300px] shrink-0 p-4 overflow-y-auto bg-[#f8f7f5]">
            <div className="bg-white px-4 py-2 rounded-t-lg border border-gray-200">
              <h3 className="text-lg font-semibold">Inbound Firehose</h3>
              {leads.length > 0 && (
                <div className="mb-2">
                  <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                    {leads.length} active lead{leads.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}

              <div>
                {/* <label className="block text-sm font-medium text-gray-700">Select Dataset</label> */}
                <select
                  className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  value={selectedDataset?.id || ''}
                  onChange={(e) => {
                    const selected = datasets.find(ds => ds.id === Number(e.target.value));
                    setSelectedDataset(selected || null);
                    //setLeads([]);
                    if (selected) {
                      fetchLeadsByDatasetId(selected.id); // ✅ Auto-fetch leads
                    }
                  }}
                >
                  {/* <option value="">-- {ds.name} --</option> */}
                  {datasets.map(ds => (
                    <option key={ds.id} value={ds.id}>{ds.name}</option>
                  ))}
                </select>

                {selectedDataset && (
                  <div className="mt-2">
                  </div>
                )}

              </div>
              <div className='mt-2'>
                <input
                  className="border border-gray-200 text-sm rounded px-3 py-1 w-full"
                  placeholder="Search by name, email, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

            </div>

            {/* Lead list */}
            <div className="bg-white border-x border-b border-gray-200 p-3 space-y-2 rounded-b-lg text-xs">
              {filteredLeads.map((i, index) => (
                <div
                  key={i.id}
                  className="border border-gray-200 rounded p-3 hover:bg-gray-50 transition"
                >
                  <div
                    className="flex items-center flex-wrap gap-1 mb-1 cursor-pointer"
                    onClick={() => {
                      handleScheduleClick(i);
                      setSelectedLeadIndex(index);
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="font-medium text-gray-800">{i.name}</span>
                    <span
                      className={`
            ml-auto text-[10px] font-semibold px-1.5 py-[1px] rounded-full 
            ${i.status === "new"
                          ? "bg-pink-100 text-pink-800"
                          : i.status === "closed"
                            ? "bg-blue-200 text-blue-800"
                            : i.status === "in_progress"
                              ? "bg-yellow-100 text-yellow-800"
                              : i.status === "contacted"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                        }
          `}
                    >
                      {i.status}
                    </span>
                    <span className="text-[10px] text-gray-600">{i.replyStatus}</span>
                    <span className="text-[10px] text-gray-500 truncate w-full">
                      {i.phone}, {i.property_address}, {i.zip}, {i.city}, {i.state}
                    </span>
                  </div>

                  {/* ✅ Tag Section */}
                  {(i.strategy || i.quality || i.size || i.location_tag) && (
                    <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
                      {i.strategy && (
                        <span className="bg-blue-100 text-blue-800 px-1.5 py-[1px] rounded-full">
                          Strategy: {i.strategy}
                        </span>
                      )}
                      {i.quality && (
                        <span className="bg-green-100 text-green-800 px-1.5 py-[1px] rounded-full">
                          Quality: {i.quality}
                        </span>
                      )}
                      {i.size && (
                        <span className="bg-purple-100 text-purple-800 px-1.5 py-[1px] rounded-full">
                          Size: {i.size}
                        </span>
                      )}
                      {i.location_tag && (
                        <span className="bg-orange-100 text-orange-800 px-1.5 py-[1px] rounded-full">
                          Location: {i.location_tag}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>



          </div>

          {/* ───────── Right: Lead details ───────── */}
          <div className="flex-1 overflow-y-auto p-6">
            {selectedLeadIndex === null ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                Select a lead from the left to view details.
              </div>
            ) : (
              <>

                {/* Summary cards */}
                <div className="grid grid-cols-3 gap-6 mb-6">
                  {/* Property */}
                  <div className="bg-white p-4 rounded-lg shadow flex flex-col justify-between min-h-[100px]">
                    <p className="text-sm font-semibold text-gray-600">Property Details</p>
                    <div className="text-xs mb-22">
                      {campaignMessage && campaignMessage.length > 0 ? (
                        <p className="text-xs gap-1">
                          {campaignMessage?.[0]?.phone || 'N/A'},
                          {campaignMessage?.[0]?.property_address || 'N/A'},
                          {campaignMessage?.[0]?.zip || 'N/A'},
                          {campaignMessage?.[0]?.city || 'N/A'},
                          {campaignMessage?.[0]?.state || 'N/A'}
                        </p>


                      ) : (
                        <p className="text-xs text-gray-500">No messages found.</p>
                      )}
                    </div>
                  </div>
                  {/* Lead score */}
                  {campaignMessage && campaignMessage.length > 0 ? (
                    <div className="bg-white p-4 rounded-lg shadow text-center flex flex-col items-center justify-between min-h-[160px]">
                      <p className="text-sm font-semibold text-gray-600 mb-2">Lead Score</p>

                      {(() => {
                        const replyStatus = campaignMessage[0]?.replyStatus;
                        const score = replyStatus === 'yes' ? 75 : 50;
                        const strokeColor = score === 75 ? 'text-green-600' : 'text-yellow-500';

                        const radius = 15.9155;
                        const circumference = 2 * Math.PI * radius;
                        const offset = circumference - (score / 100) * circumference;


                        return (
                          <div className="relative w-20 h-20 mb-2">
                            <svg
                              className="w-full h-full rotate-[-90deg]"
                              viewBox="0 0 36 36"
                            >
                              {/* Background Circle */}
                              <circle
                                className="text-gray-300"
                                stroke="currentColor"
                                strokeWidth="3.8"
                                fill="none"
                                r={radius}
                                cx="18"
                                cy="18"
                              />

                              {/* Progress Circle */}
                              <circle
                                className={strokeColor}
                                stroke="currentColor"
                                strokeWidth="3.8"
                                fill="none"
                                r={radius}
                                cx="18"
                                cy="18"
                                strokeDasharray={circumference}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                              />
                            </svg>

                            {/* Centered Score Text */}
                            <div className={`absolute inset-0 flex items-center justify-center text-lg font-bold ${strokeColor}`}>
                              {score}%
                            </div>
                          </div>


                        );
                      })()}
                      <p>{campaignMessage[0].replyStatus}</p>
                      <p className="text-xs text-gray-500">
                        {campaignMessage[0].replyStatus === 'yes' ? 'Replied Lead' : 'Active Lead'}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white p-4 rounded-lg shadow text-center flex flex-col items-center justify-between min-h-[160px]">
                      <p className="text-sm font-semibold text-gray-600 mb-2">Lead Score</p>
                      <div className="relative w-20 h-20 mb-2">
                        <svg className="w-full h-full rotate-[+10deg]" viewBox="0 0 36 36">
                          <path
                            className="text-gray-200"
                            d="M18 2.0845
          a 15.9155 15.9155 0 0 1 0 31.831
          a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.8"
                          />
                          <path
                            className="text-yellow-500"
                            d="M18 2.0845
          a 15.9155 15.9155 0 0 1 0 31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.8"
                            strokeDasharray="50, 100"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-yellow-500">
                          50
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">No messages found.</p>
                    </div>
                  )}
                  {/* AI insights */}
                  <div className="bg-white p-4 rounded-lg shadow flex flex-col justify-between min-h-[160px]">
                    <div>
                      <h4 className="font-semibold mb-2">Tags Details</h4>

                      {campaignMessage && campaignMessage.length > 0 ? (
                        campaignMessage[0]?.location_tag ||
                          campaignMessage[0]?.strategy ||
                          campaignMessage[0]?.quality ||
                          campaignMessage[0]?.size ? (
                          <div
                            className="text-xs text-gray-600 space-y-2 p-2 rounded border border-gray-100 bg-gray-50"
                          >
                            {campaignMessage[0]?.quality && <p>Quality: {campaignMessage[0].quality}</p>}
                            {campaignMessage[0]?.strategy && <p>Strategy: {campaignMessage[0].strategy}</p>}
                            {campaignMessage[0]?.size && <p>Size: {campaignMessage[0].size}</p>}
                            {campaignMessage[0]?.location_tag && <p>Location: {campaignMessage[0].location_tag}</p>}

                            {/* Edit & Remove Buttons */}
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => {
                                  setSelectedTags({
                                    quality: campaignMessage[0]?.quality || '',
                                    strategy: campaignMessage[0]?.strategy || '',
                                    size: campaignMessage[0]?.size || '',
                                    location_tag: campaignMessage[0]?.location_tag || '',
                                  });
                                  setShowTagModal(true);
                                }}
                                className="px-3 py-1 text-xs text-white bg-blue-600 rounded-md hover:bg-blue-700 transition duration-150"
                              >
                                Edit
                              </button>

                              <button
                                onClick={async () => {
                                  const confirmed = await Swal.fire({
                                    title: 'Are you sure?',
                                    text: 'This will remove all tags for this message.',
                                    icon: 'warning',
                                    showCancelButton: true,
                                    confirmButtonText: 'Yes, remove it!',
                                    cancelButtonText: 'Cancel',
                                  });

                                  if (confirmed.isConfirmed) {
                                    const messageId = sessionStorage.getItem('message_id');

                                    if (!messageId) {
                                      console.error('Message ID not found in sessionStorage');
                                      Swal.fire('Error', 'Message ID not found in session.', 'error');
                                      return;
                                    }

                                    try {
                                      const userId = localStorage.getItem('userId');

                                      if (!userId) {
                                        throw new Error('User ID not found in localStorage');
                                      }
                                      const res = await fetch('/api/campaign_message/remove-tags', {
                                        method: 'PUT',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'x-user-id': userId,
                                        },
                                        body: JSON.stringify({ messageId }),
                                      });

                                      const result = await res.json();

                                      if (result.success) {
                                        Swal.fire('Removed!', 'Tags have been removed.', 'success').then(() => {

                                          // Update frontend state
                                          setCampaignMessage((prev) =>
                                            (prev ?? []).map((msg, i) =>
                                              i === 0 ? { ...msg, quality: '', strategy: '', size: '', location_tag: '' } : msg
                                            )
                                          );

                                        });
                                      } else {
                                        Swal.fire('Error', result.message || 'Failed to remove tags.', 'error');
                                      }
                                    } catch (error) {
                                      console.error('Remove failed:', error);
                                      Swal.fire('Error', 'An error occurred while removing tags.', 'error');
                                    }
                                  }
                                }}
                                className="px-3 py-1 text-xs text-white bg-red-600 rounded-md hover:bg-red-700 transition duration-150"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500 italic">No tag details available</p>
                        )
                      ) : (
                        <p className="text-xs text-gray-500 italic">No tag details available</p>
                      )}
                    </div>
                  </div>



                </div>
                {/* Communication + Timeline + Deal room */}
                <div className="flex gap-6">
                  <div className="w-full max-w-3xl">
                    <div className="bg-white p-4 rounded-lg shadow min-h-[820px]">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold">Communication History</h3>
                      </div>
                      {/* Message list */}
                      <div className="h-[700px] overflow-y-auto space-y-2 pr-1">
                        <div className="flex gap-2 mb-4">
                          <button
                            onClick={() => {
                              const id = sessionStorage.getItem('message_id');
                              if (id) {
                                openModal('SMS', parseInt(id));
                              } else {
                                console.warn('No selected message ID found in sessionStorage.');
                              }
                            }}
                            className="px-3 py-1 text-xs bg-white rounded border border-gray-200"
                          >
                            New SMS
                          </button>
                          <button
                            onClick={() => {
                              const id = sessionStorage.getItem('message_id');
                              if (id) {
                                openModal('EMAIL', parseInt(id));
                              } else {
                                console.warn('No selected message ID found in sessionStorage.');
                              }
                            }}
                            className="px-3 py-1 text-xs bg-white rounded border border-gray-200"
                          >
                            New Email
                          </button>

                          {!tagsAdded && (
                            <button
                              onClick={() => {
                                setSelectedTags({
                                  quality: '',
                                  strategy: '',
                                  size: '',
                                  location_tag: ''
                                });
                                // reset on new add
                                setIsEditingTag(false);
                                setShowTagModal(true);
                              }}
                              className="px-3 py-1 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700 transition"
                            >
                              Add Tags
                            </button>
                          )}



                        </div>
                        {campaignMessage && campaignMessage.length > 0 ? (
                          campaignMessage.map((msg, i) => {
                            console.log(msg); // Debug: see if 'reply' exists
                            const isRightAligned = msg.reply_id !== 0;
                            return (
                              <div
                                key={i}
                                className={`flex ${isRightAligned ? 'justify-end' : 'justify-start'}`}>
                                <div
                                  className={`w-[80%] p-2 rounded-lg shadow bg-blue-100 text-xs
                                 ${isRightAligned ? 'bg-green-100 text-gray-800 border-r-4  border-green-600' : 'bg-blue-100  border-l-4  border-blue-600 text-gray-800'}
}`}
                                >
                                  <div className="flex justify-between items-center text-xs mb-1">
                                    <span className="font-bold">{msg.type}</span>
                                    <span className="text-gray-500 ml-2">
                                      {new Date(msg.created_at).toLocaleString('en-US', {
                                        timeZone: 'Asia/Kolkata',
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit',
                                        hour12: true,
                                      })}
                                    </span>

                                  </div>
                                  <div className="break-words text-xs" title={msg.message}>
                                    {msg.message}
                                  </div>
                                  <div className=" w-full text-right text-xs text-gray-500 mt-1">
                                    {isRightAligned ? 'From Lead' : 'From Team'}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-sm text-center text-gray-500 mt-4">
                            No messages found.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Timeline & Deal room */}
                  <div className="flex flex-col gap-4 w-full max-w-md">
                    <div className="bg-white p-4 rounded-lg shadow">
                      <h4 className="font-semibold mb-4">Lead Timeline</h4>
                      <ul className="text-sm space-y-3">
                        <li className="flex gap-2 items-start">
                          <CalendarDays className="w-5 h-5 text-gray-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-800">Lead Created</p>
                            <div className="text-xs text-gray-500">
                              {campaignMessage && campaignMessage.length > 0 ? (
                                <p className="text-xs text-gray-600">
                                  {new Date(campaignMessage[0].created_at).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true,
                                  })}
                                </p>
                              ) : (
                                <p className="text-xs text-gray-500">No Lead found.</p>
                              )}
                            </div>
                          </div>
                        </li>
                        <li className="flex gap-2 items-start">
                          <Megaphone className="w-5 h-5 text-gray-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-800">Outreach</p>
                            <p className="text-xs text-gray-500">Aug 20 2023</p>
                          </div>
                        </li>
                        <li className="flex gap-2 items-start">
                          <CheckCircle className="w-5 h-5 text-gray-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-800">Predicted Close</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>Aug 31 2023</span>
                              <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                                72% Confidence
                              </span>
                            </div>
                          </div>
                        </li>
                        <li className="flex gap-2 items-start">
                          <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
                          <div>
                            <p className="font-medium text-yellow-700">Opportunity Alert</p>
                            <p className="text-xs text-gray-500">
                              AI predicts follow-up needed within 48 h
                            </p>
                          </div>
                        </li>
                      </ul>
                    </div>

                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {/* ───────── Modal (global) ───────── */}
      {/* Tag Modal */}
      {showTagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-lg overflow-y-auto max-h-[80vh]">
            <h2 className="text-lg font-semibold mb-4">
              {isEditingTag ? 'Edit Tags' : 'Add Tags'} to Lead
            </h2>

            {(Object.entries(tagCategories) as [keyof TagSelection, string[]][]).map(([category, tags]) => (
              <div key={category}>
                <h4 className="font-semibold capitalize mt-4">{category.replace('_', ' ')}</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleCategoryClick(category, tag)}
                      className={`px-3 py-1 rounded-full border text-sm ${selectedTags[category] === tag
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                        }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Buttons */}
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={handleTagSave}
                className="bg-indigo-600 text-white text-sm px-4 py-2 rounded hover:bg-indigo-700 transition"
              >
                {isEditingTag ? 'Update' : 'Save'}
              </button>
              <button
                onClick={() => setShowTagModal(false)}
                className="bg-gray-300 text-sm px-4 py-2 rounded hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}


      {activeComposer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg">
            <h2 className="text-lg font-semibold mb-4">
              {activeComposer === 'SMS' ? 'Compose SMS' : 'Compose Email'}
            </h2>

            <textarea
              className="w-full p-3 border rounded text-sm"
              rows={5}
              placeholder={`Write your ${activeComposer.toLowerCase()}...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-1 text-sm bg-yellow-600 text-white rounded"
                onClick={handleSendReply}
              >
                Send
              </button>
              <button
                className="px-4 py-1 text-sm bg-gray-300 rounded"
                onClick={closeModal}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}


