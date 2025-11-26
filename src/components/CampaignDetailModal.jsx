import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { DollarSign, Eye, MousePointer, Activity } from "lucide-react";
import MetricCard from "./MetricCard";
import { API_BASE } from "../constants";

const CampaignDetailModal = ({ campaignId, onClose }) => {
  const [insights, setInsights] = useState([]);
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [campaignRes, insightsRes] = await Promise.all([
          fetch(`${API_BASE}/campaigns/${campaignId}`),
          fetch(`${API_BASE}/campaigns/${campaignId}/insights`),
        ]);

        const campaignData = await campaignRes.json();
        const insightsData = await insightsRes.json();

        if (campaignRes.ok) {
          setCampaign(campaignData.campaigns || campaignData);
        }
        if (insightsRes.ok) {
          const insightsArray = insightsData.insights || insightsData;
          setInsights(
            (Array.isArray(insightsArray)
              ? insightsArray
              : [insightsArray]
            ).filter(Boolean)
          );
        }
      } catch (err) {
        console.error("Error fetching campaign details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // SSE for real-time updates
    const eventSource = new EventSource(
      `${API_BASE}/campaigns/${campaignId}/insights/stream`
    );

    eventSource.onmessage = (event) => {
      try {
        const newInsight = JSON.parse(event.data);
        if (!newInsight || typeof newInsight !== "object") return;

        const insightsArray = newInsight.insights || newInsight;

        setInsights((prev) => {
          const newInsights = (Array.isArray(insightsArray) ? insightsArray : [insightsArray]).filter(Boolean);
          
          // Simple append of the latest insight, keeping the last 20 for chart
          const last20 = [...prev.slice(-19), ...newInsights].slice(-20);
          return last20;
        });

      } catch (err) {
        console.error("Error parsing SSE data:", err);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [campaignId]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 shadow-2xl">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-700 font-medium">Loading Campaign Data...</p>
          </div>
        </div>
      </div>
    );
  }

  const latestInsight = insights[insights.length - 1];

  const validInsights = (insights || []).filter(
    (i) => i && typeof i === "object"
  );

  const chartData = validInsights.slice(-10).map((insight, idx) => {
    return {
      time: `T${validInsights.length - validInsights.slice(-10).length + idx + 1}`,
      impressions: insight.impressions ?? 0,
      clicks: insight.clicks ?? 0,
      conversions: insight.conversions ?? 0,
      ctr: insight.ctr ?? 0,
    };
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[95vh] overflow-y-auto shadow-2xl transform transition-all duration-300">
        
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center z-10 rounded-t-xl">
          <div>
            <h2 className="text-2xl font-bold text-blue-700">
              {campaign?.name || "Campaign Details"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Campaign ID: {campaignId}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-800 p-2 rounded-full transition-colors bg-gray-50 hover:bg-gray-200"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {latestInsight ? (
            <>
              {/* Metric Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <MetricCard
                  title="Impressions"
                  value={latestInsight.impressions || 0}
                  change={5.2} 
                  icon={Eye}
                />
                <MetricCard
                  title="Clicks"
                  value={latestInsight.clicks || 0}
                  change={3.8}
                  icon={MousePointer}
                />
                <MetricCard
                  title="Conversions"
                  value={latestInsight.conversions || 0}
                  change={-1.2}
                  icon={Activity}
                />
                <MetricCard
                  title="Spend"
                  value={latestInsight.spend || 0}
                  change={2.1}
                  icon={DollarSign}
                  format="currency"
                />
              </div>

              {/* Rate Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 rounded-lg p-4 shadow-inner">
                  <div className="text-sm text-blue-700 font-semibold mb-1">CTR</div>
                  <div className="text-2xl font-extrabold text-gray-900">
                    {latestInsight.ctr?.toFixed(2) || "0.00"}%
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 shadow-inner">
                  <div className="text-sm text-blue-700 font-semibold mb-1">CPC</div>
                  <div className="text-2xl font-extrabold text-gray-900">
                    ${latestInsight.cpc?.toFixed(2) || "0.00"}
                  </div>
                </div>
                
              </div>

              {/* Performance Trend Chart */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 mb-8">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                  Performance Trends (Impressions, Clicks, Conversions)
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  {chartData.length > 1 ? (
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", padding: '10px' }} />
                      <Legend />
                      <Line type="monotone" name="Impressions" dataKey="impressions" stroke="#3b82f6" strokeWidth={3} dot={false} />
                      <Line type="monotone" name="Clicks" dataKey="clicks" stroke="#10b981" strokeWidth={3} dot={false} />
                      <Line type="monotone" name="Conversions" dataKey="conversions" stroke="#f59e0b" strokeWidth={3} dot={false} />
                    </LineChart>
                  ) : (
                    <div className="text-center py-10 text-gray-500">
                       <p style={{width:"40rem"}}>
                        Awaiting enough data points for trend chart (need {'>'} 1).
                        </p> 
                    </div>
                  )}
                </ResponsiveContainer>
              </div>

              {/* CTR Bar Chart */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                  Click-Through Rate (%)
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  {chartData.length > 0 ? (
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                      <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#6b7280' }}
                        label={{
                          value: "CTR (%)",
                          angle: -90,
                          position: "insideLeft",
                          fill: "#6b7280",
                          fontSize: 12
                        }}
                        domain={[0, 'auto']}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", padding: '10px' }}
                        formatter={(value) => [`${Number(value).toFixed(2)}%`, 'CTR']}
                      />
                      <Bar dataKey="ctr" fill="#6366f1" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  ) : (
                    <div className="text-center py-10 text-gray-500">
                        No CTR data available.
                    </div>
                  )}
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">
                No insights available for this campaign.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignDetailModal;