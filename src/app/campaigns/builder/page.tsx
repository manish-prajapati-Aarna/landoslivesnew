'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FaRegSave } from 'react-icons/fa';
import Sidebar from '../../dashboard/components/Sidebar';
import Topbar from '../../dashboard/components/Topbar';
import Swal from 'sweetalert2';
type TagCategory = 'quality' | 'strategy' | 'size' | 'location_tag';
type TagSelection = {
  quality: string;
  strategy: string;
  size: string;
  location_tag: string;
};
interface Dataset {
  leads: Lead[];
  id: number;
  name: string;
  // Add other fields as needed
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


export default function AdvancedCampaignBuilder() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
 

  const [campaignName, setCampaignName] = useState('');
  // const [startDate, setStartDate] = useState('');
  // const [endDate, setEndDate] = useState('');
  // const [followupDays, setFollowupDays] = useState('');
  const [steps, setSteps] = useState([{ message: '', delay: 0 }]);
  const [isEditingTag, setIsEditingTag] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false); // if required separately
  // const [filteredLeads, setFilteredLeads] = useState(leads);
  // useEffect(() => {
  //   const term = searchTerm.toLowerCase();
  //   const results = leads.filter((lead) =>
  //     [lead.name, lead.phone, lead.property_address, lead.city, lead.state, lead.zip, lead.replies]
  //       .some((field) => field?.toLowerCase().includes(term))
  //   );
  //   setFilteredLeads(results);
  // }, [searchTerm, leads]);

  // Define selectedTags with default empty values
  const [selectedTags, setSelectedTags] = useState<{
    strategy: string;
    quality: string;
    size: string;
    location_tag: string;
  }>({
    strategy: '',
    quality: '',
    size: '',
    location_tag: '',
  });
  const tagCategories: Record<TagCategory, string[]> = {
    quality: ["New Lead", "Starred", "Hot Lead"],
    strategy: ["Wholesale Deal", "Subdivide", "Buy & Flip"],
    size: ["<1 Acre", "1-5 Acres", "5+ Acres"],
    location_tag: ["Mohave County", "Pinal County", "Arizona"],
  };

  const handleCategoryClick = (category: keyof typeof selectedTags, tag: string) => {
    setSelectedTags((prev) => ({
      ...prev,
      [category]: tag,
    }));
  };

  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [showLeadsModal, setShowLeadsModal] = useState(false);

  useEffect(() => {
    const fetchDatasets = async () => {
      try {
        const userId = localStorage.getItem("userId");

    if (!userId) {
      await Swal.fire({
        icon: 'error',
        title: 'User Not Logged In',
        text: 'Please login again to create a campaign.',
      });
      return;
    }

        const res = await fetch('/api/datasets', { headers: { 'x-user-id':userId } });
        const json = await res.json();
        if (json.success) setDatasets(json.data);
      } catch (err) {
        console.error('Failed to fetch datasets', err);
      }
    };
    fetchDatasets();
  }, []);

  const fetchLeadsByDatasetId = async (id: number): Promise<void> => {
    try {
       const userId = localStorage.getItem("userId");

    if (!userId) {
      await Swal.fire({
        icon: 'error',
        title: 'User Not Logged In',
        text: 'Please login again to create a campaign.',
      });
      return;
    }



      const res = await fetch(`/api/datasets/${id}/leads`, {
        headers: { 'x-user-id': userId, },
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const json = await res.json();
      setLeads(json.success ? json.data : []);

      // Store the dataset ID in sessionStorage
      sessionStorage.setItem('dataSet', String(id));
    } catch (err) {
      console.error('Failed to fetch leads', err);
      // Optionally clear the dataset if fetch fails
      sessionStorage.removeItem('dataSet');
    }
  };

  const handleSave = async () => {
  if (!campaignName || !selectedDataset) {
    return Swal.fire({
      icon: 'warning',
      title: 'Missing Fields',
      text: 'Please fill in all required fields.',
    });
  }

  if (leads.length === 0) {
    return Swal.fire({
      icon: 'error',
      title: 'No Leads',
      text: 'No leads found for selected dataset.',
    });
  }

  const userId = localStorage.getItem("userId");

  if (!userId) {
    return Swal.fire({
      icon: 'error',
      title: 'User Not Logged In',
      text: 'Please login again to create a campaign.',
    });
  }

  try {
    const res = await fetch('/api/campaign/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,  // ✅ Safe since userId is guaranteed to be string
      },
      body: JSON.stringify({
        dataset_id: selectedDataset.id,
        campaign_name: campaignName,
        steps: steps.map((s, i) => ({
          step: i + 1,
          message: s.message,
          delay: s.delay,
        })),
      }),
    });

    const result = await res.json();

    if (res.ok && result.success) {
      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: result.message || 'Campaign created successfully.',
      });
      router.push('/campaigns');
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: result.message || 'Something went wrong.',
      });
    }
  } catch (err) {
    console.error('Error saving campaign:', err);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Internal server error. Please try again.',
    });
  }
};


  const handleTagSave = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const datasetIdStr = sessionStorage.getItem("dataSet");
      const datasetId = datasetIdStr ? Number(datasetIdStr) : null;

      if (!userId) {
        console.error("User ID not found in localStorage");
        return;
      }

      if (!datasetId || isNaN(datasetId)) {
        console.error("Invalid dataset ID in sessionStorage");
        await import("sweetalert2").then((Swal) =>
          Swal.default.fire({
            icon: "error",
            title: "Dataset Not Found",
            text: "No dataset selected or dataset ID is invalid.",
            timer: 2000,
            showConfirmButton: false,
          })
        );
        return;
      }

      const { quality, strategy, size, location_tag } = selectedTags || {};
      if (!quality || !strategy || !size || !location_tag) {
        await import("sweetalert2").then((Swal) =>
          Swal.default.fire({
            icon: "warning",
            title: "Missing Tags",
            text: "Please fill all tag fields before saving.",
            timer: 2000,
            showConfirmButton: false,
          })
        );
        return;
      }

      const leadIds = leads.map((lead) => lead.id);
      if (leadIds.length === 0) {
        console.error("No leads in this dataset to update.");
        await import("sweetalert2").then((Swal) =>
          Swal.default.fire({
            icon: "info",
            title: "No Leads",
            text: "No leads found in the selected dataset.",
            timer: 2000,
            showConfirmButton: false,
          })
        );
        return;
      }

      const res = await fetch(`/api/datasettag/${datasetId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
           'x-user-id': userId,  // ✅
        },
        body: JSON.stringify({
          quality,
          strategy,
          size,
          location_tag,
          leadIds,
        }),
      });

      const data = await res.json();
      console.log("Response data:", data);

      if (!res.ok || !data.success) {
        console.error("Failed to update leads:", data?.message);
        await import("sweetalert2").then((Swal) =>
          Swal.default.fire({
            icon: "error",
            title: "Update Failed",
            text: data?.message || "An error occurred while updating leads.",
            timer: 2000,
            showConfirmButton: false,
          })
        );
        return;
      }

      setShowTagModal(false);
      await import("sweetalert2").then((Swal) =>
        Swal.default.fire({
          icon: "success",
          title: "Tags Saved",
          text: "All leads in the dataset were updated successfully!",
          timer: 1500,
          showConfirmButton: false,
        })
      );
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : "Unknown error occurred";
      console.error("Unexpected error:", errMsg);

      await import("sweetalert2").then((Swal) =>
        Swal.default.fire({
          icon: "error",
          title: "Error",
          text: errMsg,
          timer: 2000,
          showConfirmButton: false,
        })
      );
    }


  };




  return (
    <div className="flex flex-col md:flex-row h-screen w-full overflow-x-hidden bg-gray-100">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="w-full max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-bold">Create Campaign</h1>
              <div className="flex gap-3">
                <button
                  onClick={() => router.back()}
                  className="text-sm border border-gray-300 px-4 py-2 rounded hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="text-sm bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded flex items-center gap-2"
                >
                  <FaRegSave /> Save Campaign
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* Campaign Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Campaign Name</label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="e.g., Texas Vacant Follow-up"
                    className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>

                {/* Dataset Select */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Select Dataset</label>
                  <select
                    className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                    value={selectedDataset?.id || ''}
                    onChange={(e) => {
                      const selected = datasets.find(ds => ds.id === Number(e.target.value));
                      setSelectedDataset(selected || null);
                      if (selected) fetchLeadsByDatasetId(selected.id);
                    }}
                  >
                    <option value="">-- Select Dataset --</option>
                    {datasets.map(ds => (
                      <option key={ds.id} value={ds.id}>{ds.name}</option>
                    ))}
                  </select>
                </div>

                {/* Add Tags Button OR Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tags</label>
                  {selectedTags && selectedTags.strategy ? (
                    <input
                      type="text"
                      value={Object.values(selectedTags).join(', ')}
                      readOnly
                      className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                    />
                  ) : (
                    <button
                      onClick={() => {
                        setIsEditingTag(false);
                        setShowTagModal(true);
                      }}
                      className="mt-1 inline-block bg-indigo-600 text-white text-sm px-4 py-2 rounded hover:bg-indigo-700 transition"
                    >
                      + Add Tags
                    </button>
                  )}
                </div>
              </div>

              {/* View Leads button is separate and always below dataset */}
              {selectedDataset && (
                <div className="mt-2  flex justify-center">
                  <button
                    onClick={async () => {
                      await fetchLeadsByDatasetId(selectedDataset.id);
                      setShowLeadsModal(true);
                    }}
                    className="inline-block rounded border border-blue-500 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 transition"
                  >
                    View Leads
                  </button>
                </div>
              )}



              {/* <div>
                <label className="block text-sm font-medium text-gray-700">Message Template</label>
                <textarea
                  rows={4}
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  placeholder='e.g., Hey {name}, are you still thinking about selling your lot on {property_address}?'
                  className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use merge fields like <code>{'{name}'}</code> and <code>{'{property_address}'}</code>.
                </p>
              </div> */}
              {/* Sequence Steps */}
              {steps.map((step, index) => (
                <div
                  key={index}
                  className="relative border border-gray-300 rounded-lg p-4 mb-4 bg-gray-50"
                >
                  {/* Cross Icon */}
                  <button
                    onClick={() => {
                      const updated = [...steps];
                      updated.splice(index, 1);
                      setSteps(updated);
                    }}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-600 font-bold text-lg"
                    aria-label="Remove step"
                  >
                    ×
                  </button>

                  {/* Step Header + Delay Inline */}
                  {/* <div className="flex items-center justify-between mb-4"> */}
                  <h2 className="text-md font-semibold">Step {index + 1}</h2>
                  {/* <div className="flex items-center gap-2 mt-4">
                      <label className="text-sm text-gray-700 whitespace-nowrap">Delay (Hours):</label>
                      <input
                        type="number"
                        value={step.delay}
                        onChange={(e) => {
                          const updated = [...steps];
                          updated[index].delay = parseInt(e.target.value) || 0;
                          setSteps(updated);
                        }}
                        placeholder="0"
                        className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                    </div>
                  </div> */}

                  {/* Message Textarea */}
                  <div className="mb-2">
                    <div className="flex items-center justify-between mb-4">
                      <label className="block text-sm font-medium text-gray-700">Message Template</label>
                      <div className="flex items-center gap-2 mt-4">
                        <label className="text-sm text-gray-700 whitespace-nowrap">Delay (Hours):</label>
                        <input
                          type="number"
                          value={step.delay}
                          onChange={(e) => {
                            const updated = [...steps];
                            updated[index].delay = parseInt(e.target.value) || 0;
                            setSteps(updated);
                          }}
                          placeholder="0"
                          className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                        />
                      </div>
                    </div>
                    <textarea
                      rows={4}
                      value={step.message}
                      onChange={(e) => {
                        const updated = [...steps];
                        updated[index].message = e.target.value;
                        setSteps(updated);
                      }}
                      placeholder="e.g., Hey {name}, are you still thinking about selling your lot on {property_address}?"
                      className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use merge fields like <code>{'{name}'}</code> and <code>{'{property_address}'}</code>.
                    </p>
                  </div>
                </div>
              ))}


              {/* Add Step Button */}
              <div className="mt-4">
                <button
                  onClick={() =>
                    setSteps([...steps, { message: '', delay: 0 }])
                  }
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm"
                >
                  + Add Sequence
                </button>
              </div>

              {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Follow-Up Days</label>
                  <input
                    type="number"
                    min="0"
                    value={followupDays}
                    onChange={(e) => setFollowupDays(e.target.value)}
                    className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
              </div> */}
            </div>
          </div>
        </main>
      </div>
      {selectedDataset && (<div>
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
      </div>
      )}
      {/* Leads Modal */}
      {showLeadsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 ">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col border border-gray-200">

            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-b">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                📋 Leads in Dataset
              </h2>
              <button
                onClick={() => setShowLeadsModal(false)}
                className="text-sm text-red-500 hover:text-red-600  font-bold transition duration-200"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-auto p-6">
              <table className="w-full text-sm border rounded-lg overflow-hidden table-auto">
                <thead className="bg-gray-100 sticky top-0 shadow-sm z-10 text-gray-700">
                  <tr>
                    <th className="p-3 border-b text-left">👤 Name</th>
                    <th className="p-3 border-b text-left">📞 Phone</th>
                    <th className="p-3 border-b text-left">🏠 Property</th>
                    <th className="p-3 border-b text-left">🌆 City</th>
                    <th className="p-3 border-b text-left">📍 State</th>
                    <th className="p-3 border-b text-left">📍 Tag</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead, index) => (
                    <tr
                      key={lead.id}
                      className={`transition hover:bg-gray-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                    >
                      <td className="p-3 border-b">{lead.name}</td>
                      <td className="p-3 border-b">{lead.phone}</td>
                      <td className="p-3 border-b">{lead.property_address}</td>
                      <td className="p-3 border-b">{lead.city}</td>
                      <td className="p-3 border-b">{lead.state}</td>
                      <td className="p-3 border-b">{lead.strategy},{lead.quality}
                        ,{lead.size},{lead.location_tag}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
