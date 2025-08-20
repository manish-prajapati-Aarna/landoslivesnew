'use client';
import { useEffect, useState } from 'react';
import { Search, Trash2, RotateCcw } from 'lucide-react';
import { FiSend } from 'react-icons/fi';
import Sidebar from '../dashboard/components/Sidebar';
import Topbar from '../dashboard/components/Topbar';
interface Message {
    reply_by: string;
    uploaded_at: string;
    property_address: string;
    replyStatus: string;
    message: string;
    message_id: number;
    campaign_list_id: number;
    templeadsnew_id: number;
    type: string;
    reply: string | null;
    reply_id: number | null;
    created_at: string;
}
export default function SmartInbox() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        const fetchMessages = async () => {
            const userId = localStorage.getItem('userId');
            if (!userId) {
                setError('User ID is missing');
                setLoading(false);
                return;
            }
            try {
                const res = await fetch(`/api/inbox`, {
                    headers: {
                        'x-user-id': userId,
                    },
                });

                const data = await res.json();

                if (res.ok && data.success) {
                    setMessages(data.messages);
                } else {
                    setError(data.message || 'Failed to load messages');
                }
            } catch (err) {
                console.error('Error fetching messages:', err);
                setError('An error occurred while fetching messages');
            } finally {
                setLoading(false);
            }
        };
        fetchMessages();
    }, []);

    if (loading) return <p>Loading messages...</p>;
     if (error) return <p className="text-red-500">Error: {error}</p>;
    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
                <Topbar />
                <div className="flex flex-2 overflow-hidden mx-4">
                    {/* Left Panel */}
                    <div className="w-[380px] bg-white border-r border-gray-200 p-4">
                        <h2 className="font-bold text-lg mb-2">Smart Inbox</h2>
                        <p className="text-xs text-gray-500 mb-4">
                            Manage all your lead communications in one place
                        </p>

                        {/* Search and Actions */}
                        <div className="flex items-center gap-2 mb-4">
                            {/* Search Input */}
                            <div className="relative flex-1">
                                <Search className="absolute top-2.5 left-2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search conversations..."
                                    className="pl-8 pr-2 py-2 border border-gray-200 rounded text-xs w-full"
                                />
                            </div>

                            {/* Refresh Button */}
                            <button className="p-1 text-gray-500 hover:text-orange-600">
                                <RotateCcw size={16} />
                            </button>

                            {/* Bin Button */}
                            <button
                                type="button"
                                className="flex items-center gap-1 p-1 text-gray-500 hover:text-orange-600 text-xs shadow rounded"
                                onClick={() => setShowForm(true)}
                            >
                                <Trash2 size={16} />
                                <span>Bin</span>
                            </button>

                            {/* New Conversation Button */}
                            <button className="px-2 py-1 bg-orange-500 text-white text-xs rounded hover:bg-orange-600">
                                + New
                            </button>
                        </div>


                        {/* Filter Section */}
                        <div className="flex items-center gap-2 mb-4 py-2  text-gray-600 shadow">
                            {/* <p className="text-xs text-gray-400">59 conversation</p> */}
                            <div className="ml-auto flex gap-4 px-2">
                                <button className="flex items-center gap-1 text-xs hover:text-black">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h6m-6 4h4M21 12c0 4.418-4.03 8-9 8a9.97 9.97 0 01-5-1.25L3 20l1.25-4A9.97 9.97 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    All
                                </button>
                                <button className="flex items-center gap-1 text-xs hover:text-black">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    All Time
                                </button>
                            </div>
                        </div>

                        {/* Conversation List */}
        <div className="space-y-2">
  <h2 className="text-xl font-semibold">Messages</h2>

  <div className="space-y-2 h-[500px] overflow-y-auto pr-2">
    {[...messages]
      .filter(msg => msg?.message)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // Sort by time
      .map((msg, index) => {
        const isTeam =  msg.type === 'SMS';
        return (
          <div
            key={msg.message_id || index}
           
          >
            <div
              className={`relative group p-3 max-w-xs rounded-lg shadow-md ${
                isTeam ? 'bg-blue-100' : 'bg-green-100'
              }`}
            >
                  <p className="text-[11px] text-gray-600 mt-1 text-right">
                {msg.created_at
                  ? new Date(msg.created_at).toLocaleString()
                  : 'No Date'}
              </p>
              <p className="text-xs font-semibold text-gray-800">{msg.type}</p>

              {/* Truncated message with hover */}
              <p
                className="text-xs text-gray-900 truncate max-w-[200px]"
                // title={msg.message}
              >
                {msg.message}
              </p>
 <div className="absolute z-10 hidden group-hover:block bg-black text-white text-xs rounded p-2 shadow-md top-full left-0 w-max max-w-[300px] mt-1">
                {msg.message}
              </div>
            

              
            </div>
          </div>
        );
      })}
  </div>
</div>

                   
               



                    </div>

                    {/* Right Panel */}
                    <div className="flex-1 bg-white p-8 flex flex-col justify-center items-center text-center mt-20">
                        <h2 className="text-xl font-semibold mb-2">Welcome to the Smart Inbox</h2>
                        <p className="text-xs text-gray-500 mb-6 max-w-lg">
                            The Smart Inbox centralizes all your lead communications in one place. Select a conversation to view messages or create a new conversation to get started.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 w-full max-w-4xl">
                            <div className="bg-gray-100 p-4 rounded shadow-sm text-left">
                                <h3 className="font-bold mb-1">All Channels in One Place</h3>
                                <p className="text-xs text-gray-600">
                                    The Smart Inbox integrates SMS, Email, Calls, and RVM communications into a unified view.
                                </p>
                            </div>
                            <div className="bg-gray-100 p-4 rounded shadow-sm text-left">
                                <h3 className="font-bold mb-1">AI-Assisted Communication</h3>
                                <p className="text-xs text-gray-600">
                                    Use AI to generate personalized templates and response suggestions based on lead data.
                                </p>
                            </div>
                        </div>
                        {/* <button className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 text-xs">
                            <Plus size={16} />
                            Create New Conversation
                        </button> */}
                    </div>
                </div>

                {/* Modal Form */}
                {showForm && (
                    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">

                        {/* Modal box */}
                        <div className="bg-white w-full max-w-md p-6 rounded-md shadow-lg">
                            <form className="space-y-4 text-sm">
                                <div>
                                    <h1 className="font-bold mt-4 mb-1 text-lg">New Conversation</h1>
                                    <p className="text-xs mb-4 text-gray-600">
                                        Create a new conversation with a lead or contact
                                    </p>

                                    <div className="mb-4">
                                        <label htmlFor="contact" className="block mb-1 font-bold text-gray-700">
                                            Contact
                                        </label>
                                        <input
                                            id="contact"
                                            type="text"
                                            placeholder="Search by name, phone, or email"
                                            className="w-full text-xs border border-gray-200 rounded px-2 py-2
                                             focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500
                                            hover:border-orange-500 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-1 font-bold text-gray-700">Communication Channel</label>
                                    <select
                                        className="w-full border border-gray-200 rounded px-2 py-2 text-xs
                     focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500
                     hover:border-orange-500 transition-colors"
                                    >
                                        <option value="">Select Channel</option>
                                        <option value="email">Email</option>
                                        <option value="sms">SMS</option>
                                        <option value="whatsapp">WhatsApp</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block mb-1 font-bold text-gray-700">Message</label>
                                    <textarea
                                        rows={5}
                                        className="w-full border border-gray-200 rounded px-2 py-2 text-xs
                     focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500
                     hover:border-orange-500 transition-colors"
                                        placeholder="Enter your message..."
                                    />
                                </div>

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        className="px-3 py-1 rounded border text-gray-600 hover:bg-gray-100"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex items-center gap-1 px-3 py-1 rounded bg-orange-500 text-white hover:bg-orange-600"
                                    >
                                        <FiSend size={14} />
                                        Send Message
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                )}

            </div>
        </div>
    );
}