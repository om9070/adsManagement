import React from "react";

const CampaignRow = ({ campaign, insights, onClick }) => {
  const statusColor =
    campaign.status === "active"
      ? "bg-green-100 text-green-800 ring-green-500/10"
      : campaign.status === "paused"
      ? "bg-yellow-100 text-yellow-800 ring-yellow-500/10"
      : "bg-gray-100 text-gray-800 ring-gray-500/10";

  return (
    <tr
      onClick={() => onClick(campaign.id)}
      className="border-b border-gray-200 hover:bg-blue-50/50 cursor-pointer transition-colors"
    >
      <td className="px-6 py-4">
        <div className="font-medium text-gray-900">{campaign.name}</div>
        <div className="text-sm text-gray-500">{campaign.id}</div>
      </td>
      <td className="px-6 py-4">
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ring-1 ${statusColor}`}
        >
          {campaign.status}
        </span>
      </td>
      <td className="px-6 py-4 text-right">{insights?.impressions?.toLocaleString() || "-"}</td>
      <td className="px-6 py-4 text-right">{insights?.clicks?.toLocaleString() || "-"}</td>
      <td className="px-6 py-4 text-right">{insights?.conversions?.toLocaleString() || "-"}</td>
      <td className="px-6 py-4 text-right">${insights?.spend?.toLocaleString() || "0"}</td>
      <td className="px-6 py-4 text-right">{insights?.ctr?.toFixed(2) || "0"}%</td>
      <td className="px-6 py-4 text-right">{insights?.roas?.toFixed(2) || "0"}x</td>
    </tr>
  );
};

export default CampaignRow;