import LeadForm from "@/components/LeadForm";

export default function LeadPage() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="max-w-md w-full bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Lead Form</h1>
        <LeadForm />
      </div>
    </div>
  );
}
