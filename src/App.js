import React, { useState, useEffect, useCallback } from "react";

import {
  RefreshCw,
  DollarSign,
  Eye,
  MousePointer,
  Activity,
} from "lucide-react";
import CampaignDetailModal from "./components/CampaignDetailModal";
import CampaignRow from "./components/CampaignRow";
import MetricCard from "./components/MetricCard";
import { API_BASE } from "./constants";


// --- Main App Component ---
const App = () => {
  // Hooks are called correctly inside this functional component
  const [campaigns, setCampaigns] = useState([]);
  const [campaignInsights, setCampaignInsights] = useState(new Map());
  const [aggregateInsights, setAggregateInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchData = useCallback(async () => {
    try {
      const [campaignsRes, aggregateRes] = await Promise.all([
        fetch(`${API_BASE}/campaigns`),
        fetch(`${API_BASE}/campaigns/insights`),
      ]);

      let fetchedCampaigns = [];

      // 1. Fetch Campaigns
      if (campaignsRes.ok) {
        const campaignsData = await campaignsRes.json();
        const campaignsArr = campaignsData.campaigns || campaignsData;
        fetchedCampaigns = Array.isArray(campaignsArr) ? campaignsArr : [];
        setCampaigns(fetchedCampaigns);
      }

      // 2. Fetch Aggregate Insights
      if (aggregateRes.ok) {
        const aggData = await aggregateRes.json();
        setAggregateInsights(aggData.insights || aggData);
      }
      
      // 3. Fetch latest Insights for each Campaign to populate the table
      const insightsPromises = fetchedCampaigns.map((campaign) =>
        fetch(`${API_BASE}/campaigns/${campaign.id}/insights`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
             // Extract the single latest insight from the response structure
             const latestInsight = Array.isArray(data?.insights) 
                ? data.insights[data.insights.length - 1] 
                : (data?.insights || data);
             return { id: campaign.id, data: latestInsight };
          })
      );

      const insightsResults = await Promise.all(insightsPromises);
      const insightsMap = new Map();
      insightsResults.forEach((result) => {
        // Only set the insight if the data is a valid object
        if (result.data && typeof result.data === 'object' && !Array.isArray(result.data)) {
          insightsMap.set(result.id, result.data);
        }
      });
      setCampaignInsights(insightsMap);
      
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); 
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading campaigns and data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">
                Mixo Ads Dashboard
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Real-time Campaign Performance Monitoring
              </p>
            </div>
            <button
              onClick={fetchData}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
            >
              <RefreshCw className="w-4 h-4" />
              Fetch Latest
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Aggregate Metrics */}
        {aggregateInsights && (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-gray-800 mb-5">
              Overall Performance Metrics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Impressions"
                value={aggregateInsights.total_impressions}
                change={4.5}
                icon={Eye}
              />
              <MetricCard
                title="Total Clicks"
                value={aggregateInsights.total_clicks}
                change={2.8}
                icon={MousePointer}
              />
              <MetricCard
                title="Total Conversions"
                value={aggregateInsights.total_conversions}
                change={-0.5}
                icon={Activity}
              />
              <MetricCard
                title="Total Spend"
                value={aggregateInsights.total_spend}
                change={3.2}
                icon={DollarSign}
                format="currency"
              />
            </div>
          </div>
        )}

        {/* Campaigns Table */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Campaigns Overview</h2>
              <span className="text-sm text-gray-500">
                Data refreshed at: {lastUpdated.toLocaleTimeString()}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Campaign
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Impressions
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Clicks
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Conversions
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Spend
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                    CTR
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                    ROAS
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {campaigns.map((campaign) => (
                  <CampaignRow
                    key={campaign.id}
                    campaign={campaign}
                    insights={campaignInsights.get(campaign.id)}
                    onClick={setSelectedCampaignId}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Campaign Detail Modal */}
      {selectedCampaignId && (
        <CampaignDetailModal
          campaignId={selectedCampaignId}
          onClose={() => setSelectedCampaignId(null)}
        />
      )}
    </div>
  );
};

export default App;


