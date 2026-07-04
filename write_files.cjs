const fs = require('fs');

// ── 1. usePredictiveWellness hook ────────────────────────────────────────────
const hook = `import { useEffect, useState } from 'react';
import { predictiveInsightsApi } from '@/services/api';

export interface PredictiveInsight {
  id: string | number;
  title: string;
  description: string;
  confidence?: number;
  timestamp: string;
  severity?: 'low' | 'medium' | 'high';
  type?: string;
}

export interface PredictiveData {
  confidence: number;
  alerts: PredictiveInsight[];
  trends: PredictiveInsight[];
  recent: PredictiveInsight[];
}

export const usePredictiveWellness = () => {
  const [data, setData] = useState<PredictiveData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const resp = await predictiveInsightsApi.get();
      setData(resp as PredictiveData);
      setError(null);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, error, refresh: fetchData };
};
`;

// ── 2. PredictiveInsights component ──────────────────────────────────────────
const component = `import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePredictiveWellness } from '@/hooks/usePredictiveWellness';
import { Link } from '@tanstack/react-router';

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const SkeletonLoader = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-5 w-48 bg-white/10 rounded-lg" />
    <div className="h-3 w-full bg-white/10 rounded" />
    <div className="h-3 w-5/6 bg-white/10 rounded" />
    <div className="h-3 w-4/6 bg-white/10 rounded" />
  </div>
);

const severityColor: Record<string, string> = {
  high: 'bg-red-400',
  medium: 'bg-yellow-400',
  low: 'bg-green-400',
};

export default function PredictiveInsights() {
  const { data, loading, error, refresh } = usePredictiveWellness();

  return (
    <section className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/10 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-lg shadow-lg">
            🤖
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">AI Predictive Wellness Insights</h2>
            <p className="text-xs text-gray-400">Powered by your wellness patterns</p>
          </div>
        </div>
        <button
          onClick={refresh}
          className="text-xs text-violet-300 hover:text-violet-100 border border-violet-400/30 px-3 py-1.5 rounded-full transition-all hover:bg-violet-500/20"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && <SkeletonLoader />}

      {/* Error */}
      {!loading && error && (
        <div className="text-red-300 bg-red-500/10 rounded-xl p-4 text-sm">
          <p>Unable to load insights. Please try again.</p>
          <button onClick={refresh} className="mt-2 underline text-violet-300">
            Retry
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && data && (
        <AnimatePresence mode="wait">
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-5"
          >
            {/* Confidence Bar */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-24 shrink-0">AI Confidence</span>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-violet-500 to-indigo-400 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: String(data.confidence ?? 0) + '%' }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                />
              </div>
              <span className="text-xs text-gray-300 w-8 text-right">{data.confidence ?? 0}%</span>
            </div>

            {/* Alerts */}
            {data.alerts && data.alerts.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                  🚨 Alerts
                </h3>
                <ul className="space-y-2">
                  {data.alerts.map((alert) => (
                    <li
                      key={alert.id}
                      className="flex items-start gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/8 transition-colors"
                    >
                      <span
                        className={
                          'flex-shrink-0 w-2 h-2 rounded-full mt-1.5 ' +
                          (severityColor[alert.severity ?? 'low'] ?? 'bg-green-400')
                        }
                      />
                      <div>
                        <p className="text-sm font-medium text-white">{alert.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{alert.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Trends */}
            {data.trends && data.trends.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                  📈 Trends
                </h3>
                <ul className="space-y-2">
                  {data.trends.map((trend) => (
                    <li
                      key={trend.id}
                      className="text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-xl"
                    >
                      <span className="font-medium text-white">{trend.title}: </span>
                      {trend.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recent Insights Timeline */}
            {data.recent && data.recent.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                  🕐 Recent Insights
                </h3>
                <ul className="space-y-4 border-l-2 border-violet-400/30 pl-4">
                  {data.recent.map((insight) => (
                    <li key={insight.id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 w-3 h-3 bg-violet-500 rounded-full border-2 border-[#0a0a1a]" />
                      <p className="text-sm font-semibold text-white">{insight.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{insight.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(insight.timestamp)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Empty State */}
            {!data.alerts?.length && !data.trends?.length && !data.recent?.length && (
              <div className="text-center py-10">
                <div className="text-5xl mb-3">✨</div>
                <p className="text-sm font-medium text-gray-300 mb-1">All clear!</p>
                <p className="text-xs text-gray-500 mb-4">No predictive alerts at the moment.</p>
                <Link
                  to="/notifications"
                  className="inline-block px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-full transition-colors"
                >
                  View All Notifications
                </Link>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
`;

fs.writeFileSync('src/hooks/usePredictiveWellness.ts', hook, 'utf8');
fs.writeFileSync('src/components/mindrift/PredictiveInsights.tsx', component, 'utf8');
console.log('Both files written successfully.');