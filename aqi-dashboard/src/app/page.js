"use client";
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This is where Next.js calls your Flask API
    const fetchData = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/api/data');
        const result = await response.json();
        setData(result);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
    
    // Auto-refresh the dashboard every 30 seconds to look for new ESP32 data!
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Grab the very last row of data for our big stat cards
  const latestData = data.length > 0 ? data[data.length - 1] : { temperature_celsius: '--', humidity_percent: '--' };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center text-blue-400">Air Quality Dashboard</h1>

        {/* Big Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <h2 className="text-xl text-gray-400 mb-2">Latest Temperature</h2>
            <p className="text-5xl font-bold text-orange-400">{latestData.temperature_celsius}°C</p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <h2 className="text-xl text-gray-400 mb-2">Latest Humidity</h2>
            <p className="text-5xl font-bold text-blue-300">{latestData.humidity_percent}%</p>
          </div>
        </div>

        {/* The Recharts Graph */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
          <h2 className="text-xl text-gray-400 mb-6">Temperature & Humidity History</h2>
          {loading ? (
            <p className="text-center text-gray-400 py-20">Loading sensor data...</p>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="timestamp" stroke="#9CA3AF" tick={{fontSize: 12}} />
                  <YAxis yAxisId="left" stroke="#F6AD55" />
                  <YAxis yAxisId="right" orientation="right" stroke="#93C5FD" />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Line yAxisId="left" type="monotone" dataKey="temperature_celsius" stroke="#F6AD55" strokeWidth={3} dot={false} name="Temp (°C)" />
                  <Line yAxisId="right" type="monotone" dataKey="humidity_percent" stroke="#93C5FD" strokeWidth={3} dot={false} name="Humidity (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}