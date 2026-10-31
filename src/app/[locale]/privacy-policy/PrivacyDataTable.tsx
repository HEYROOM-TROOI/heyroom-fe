"use client";

interface DataRow {
  type: string;
  purpose: string;
  retention: string;
}

const data: DataRow[] = [
  {
    type: "Account information",
    purpose: "User registration, authentication, and profile management",
    retention: "Until account deletion",
  },
  {
    type: "Contact details",
    purpose: "Communication, support, and service updates",
    retention: "Until account deletion or consent withdrawal",
  },
  {
    type: "Residence and contract data",
    purpose: "Apartment management, contract processing, and billing",
    retention: "Duration of contract + legal retention period",
  },
  {
    type: "Payment information",
    purpose: "Billing, transaction processing, and financial records",
    retention: "7 years per accounting regulations",
  },
  {
    type: "Incident reports and media",
    purpose: "Issue tracking, resolution, and quality improvement",
    retention: "3 years after resolution",
  },
  {
    type: "Device and usage data",
    purpose: "Security, analytics, and app performance optimization",
    retention: "2 years",
  },
];

export function PrivacyDataTable() {
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
      <table
        className="w-full min-w-[600px] border-collapse bg-white text-left text-sm"
        aria-label="Data types, purposes, and retention periods"
      >
        <thead className="bg-slate-50">
          <tr>
            <th
              scope="col"
              className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900"
            >
              Data type
            </th>
            <th
              scope="col"
              className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900"
            >
              Purpose of use
            </th>
            <th
              scope="col"
              className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900"
            >
              Retention period
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              className="border-b border-slate-100 last:border-b-0 hover:bg-blue-50/30"
            >
              <td className="px-4 py-3 text-slate-700">{row.type}</td>
              <td className="px-4 py-3 text-slate-600">{row.purpose}</td>
              <td className="px-4 py-3 text-slate-600">{row.retention}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
