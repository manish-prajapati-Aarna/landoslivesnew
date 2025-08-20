import { db } from "@/db/db";
import { leads } from "@/db/schema";
import { format } from "date-fns";
import Sidebar  from "../dashboard/components/Sidebar";
import Topbar from "../dashboard/components/Topbar";

// ✅ Helper to safely format dates
function formatLeadDate(date: Date | string | null) {
    if (!date) return "N/A";
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) return "N/A";
    return format(parsed, "dd-MM-yyyy hh:mm a");
}

export default async function LeadsPage() {
    const allLeads = await db.select().from(leads).orderBy(leads.id);

    return (
        <div className="flex h-screen bg-gray-100 overflow-x-hidden">
            <Sidebar />

            <div className="flex flex-col flex-1 overflow-x-hidden">
                <Topbar />
                <main className="p-6">
                    <h1 className="text-2xl font-bold mb-4">📋 Leads Dashboard</h1>

                    <div className="overflow-x-auto rounded-lg shadow">
                        <table className="min-w-full divide-y divide-gray-200 bg-white">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-4 py-2 text-left">#</th>
                                    <th className="px-4 py-2 text-left">First Name</th>
                                    <th className="px-4 py-2 text-left">Last Name</th>
                                    <th className="px-4 py-2 text-left">Mobile</th>
                                    <th className="px-4 py-2 text-left">City</th>
                                    <th className="px-4 py-2 text-left">Service</th>
                                    <th className="px-4 py-2 text-left">Email</th>
                                    <th className="px-4 py-2 text-left">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {allLeads.map((lead, index) => (
                                    <tr key={lead.id}>
                                        <td className="px-4 py-2">{index + 1}</td>
                                        <td className="px-4 py-2">{lead.first_name || "—"}</td>
                                        <td className="px-4 py-2">{lead.last_name || "—"}</td>
                                        <td className="px-4 py-2">{lead.phone1 || "—"}</td>
                                        <td className="px-4 py-2">{lead.city || "—"}</td>
                                        <td className="px-4 py-2">{lead.service || "—"}</td>
                                        <td className="px-4 py-2">{lead.email1 || "—"}</td>
                                        <td className="px-4 py-2">{formatLeadDate(lead.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>
        </div>
    );
}
