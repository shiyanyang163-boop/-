import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getTrends, DailyRecord } from '../lib/api';
import { format, parseISO } from 'date-fns';

export default function Trends() {
  const [data, setData] = useState<DailyRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const trends = await getTrends();
        setData(trends);
      } catch (error) {
        console.error("Failed to fetch trends", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrends();
  }, []);

  const chartData = data.map(d => ({
    ...d,
    displayDate: format(parseISO(d.date), 'MM/dd'),
    sleepHours: d.sleep_minutes ? (d.sleep_minutes / 60).toFixed(1) : null
  }));

  if (isLoading) {
    return <div className="flex items-center justify-center h-full font-hand text-xl text-gray-400">Loading trends...</div>;
  }

  return (
    <div className="p-4 bg-[#fdfbf7] min-h-full pb-24 journal-bg">
      <h2 className="text-2xl font-hand font-bold text-[#2c2c2c] mb-6 border-b border-dashed border-gray-300 pb-2">
        近30天趋势
      </h2>

      <div className="space-y-8">
        {/* Weight Trend */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 体重变化 (kg)
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} dy={10} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#6b7280', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sleep Trend */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span> 睡眠时长 (h)
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} dy={10} />
                <YAxis domain={[4, 12]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#6b7280', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="sleepHours" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Report Mock */}
        <div className="bg-orange-50/50 rounded-2xl p-5 border border-orange-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-orange-800 mb-2">周度报表</h3>
          <p className="font-hand text-xl text-orange-900 leading-relaxed">
            本周日均摄入比上周 <span className="text-emerald-600 font-bold">↓12%</span>，睡眠时长 <span className="text-emerald-600 font-bold">↑30min</span>，状态极佳。继续保持！
          </p>
        </div>
      </div>
    </div>
  );
}
