import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

const MetricCard = ({
  title,
  value,
  change,
  icon: Icon,
  format = "number",
}) => {
  const isPositive = change >= 0;
  
  // Guard against null/undefined for value
  const safeValue = value ?? 0;

  const formattedValue =
    format === "currency"
      ? `$${safeValue.toLocaleString()}`
      : format === "percentage"
      ? `${safeValue.toFixed(2)}%`
      : safeValue.toLocaleString();

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 transition duration-300 hover:shadow-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        <Icon className="w-5 h-5 text-blue-500" />
      </div>
      <div className="text-3xl font-extrabold text-gray-900 mb-1">
        {formattedValue}
      </div>
      <div
        className={`flex items-center text-sm font-semibold ${
          isPositive ? "text-green-600" : "text-red-600"
        }`}
      >
        {isPositive ? (
          <TrendingUp className="w-4 h-4 mr-1" />
        ) : (
          <TrendingDown className="w-4 h-4 mr-1" />
        )}
        <span>{Math.abs(change).toFixed(2)}%</span>
      </div>
    </div>
  );
};

export default MetricCard;