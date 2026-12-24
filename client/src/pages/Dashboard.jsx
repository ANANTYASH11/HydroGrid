/**
 * Dashboard Page - Main analytics view after login
 * Preserves existing layout, theme, and features while fixing:
 * - Real Live Feed status ("LIVE" only when connected, else "Reconnecting" + Retry + live mini-graph)
 * - Reactive India Tariff Estimate in ₹
 * - 90 days of realistic "Demo data" ONLY for the demo account when empty/offline
 * - Empty-state message + "Add Reading" button for real users with no data
 * - Brighter readable secondary text
 */

import { useState, useEffect, useRef, useCallback, lazy, Suspense, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Droplets, Zap, IndianRupee, TrendingDown, Plus, Cpu,
  RefreshCw, Wifi, WifiOff, Download, UploadCloud, Database, RotateCw,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, Tooltip as RechartsTooltip, XAxis } from 'recharts';
import StatCard from '../components/cards/StatCard';
import { usageAPI, liveAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const UsageLineChart = lazy(() => import('../components/charts/UsageLineChart'));
const UsageBarChart = lazy(() => import('../components/charts/UsageBarChart'));
const UsagePieChart = lazy(() => import('../components/charts/UsagePieChart'));

function ChartSkeleton() {
  return <div className="glass-card p-6 h-[380px] skeleton rounded-2xl" aria-hidden="true" />;
}

const INDIA_REGIONS = [
  { value: 'andhra_pradesh', label: 'Andhra Pradesh' },
  { value: 'arunachal_pradesh', label: 'Arunachal Pradesh' },
  { value: 'assam', label: 'Assam' },
  { value: 'bihar', label: 'Bihar' },
  { value: 'chhattisgarh', label: 'Chhattisgarh' },
  { value: 'goa', label: 'Goa' },
  { value: 'gujarat', label: 'Gujarat' },
  { value: 'haryana', label: 'Haryana' },
  { value: 'himachal_pradesh', label: 'Himachal Pradesh' },
  { value: 'jharkhand', label: 'Jharkhand' },
  { value: 'karnataka', label: 'Karnataka' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'madhya_pradesh', label: 'Madhya Pradesh' },
  { value: 'maharashtra', label: 'Maharashtra' },
  { value: 'manipur', label: 'Manipur' },
  { value: 'meghalaya', label: 'Meghalaya' },
  { value: 'mizoram', label: 'Mizoram' },
  { value: 'nagaland', label: 'Nagaland' },
  { value: 'odisha', label: 'Odisha' },
  { value: 'punjab', label: 'Punjab' },
  { value: 'rajasthan', label: 'Rajasthan' },
  { value: 'sikkim', label: 'Sikkim' },
  { value: 'tamil_nadu', label: 'Tamil Nadu' },
  { value: 'telangana', label: 'Telangana' },
  { value: 'tripura', label: 'Tripura' },
  { value: 'uttar_pradesh', label: 'Uttar Pradesh' },
  { value: 'uttarakhand', label: 'Uttarakhand' },
  { value: 'west_bengal', label: 'West Bengal' },
  { value: 'andaman_and_nicobar_islands', label: 'Andaman and Nicobar Islands (UT)' },
  { value: 'chandigarh', label: 'Chandigarh (UT)' },
  { value: 'dadra_and_nagar_haveli_and_daman_and_diu', label: 'Dadra and Nagar Haveli and Daman and Diu (UT)' },
  { value: 'delhi', label: 'Delhi (NCT)' },
  { value: 'jammu_and_kashmir', label: 'Jammu and Kashmir (UT)' },
  { value: 'ladakh', label: 'Ladakh (UT)' },
  { value: 'lakshadweep', label: 'Lakshadweep (UT)' },
  { value: 'puducherry', label: 'Puducherry (UT)' },
];

// State-wise base tariff rates (₹/kWh and ₹/1000L) for offline fallback calculation
const STATE_RATE_MULTIPLIER = {
  maharashtra: { elec: 7.4, water: 26 },
  delhi: { elec: 6.2, water: 22 },
  karnataka: { elec: 6.8, water: 24 },
  tamil_nadu: { elec: 5.9, water: 20 },
  gujarat: { elec: 6.1, water: 21 },
  uttar_pradesh: { elec: 6.5, water: 19 },
};

function computeLocalTariff({ state, electricityUnits, waterLiters }) {
  const rates = STATE_RATE_MULTIPLIER[state] || { elec: 6.5, water: 22 };
  const units = Math.max(0, Number(electricityUnits) || 0);
  const liters = Math.max(0, Number(waterLiters) || 0);

  // Progressive slab approximation
  const slabMultiplier = units > 400 ? 1.15 : units > 200 ? 1.0 : 0.85;
  const elecTotal = Math.round(units * rates.elec * slabMultiplier);
  const waterTotal = Math.round((liters / 1000) * rates.water);
  return {
    electricity: { total: elecTotal },
    water: { total: waterTotal },
    totalEstimatedBill: elecTotal + waterTotal,
    source: 'Demo data',
  };
}

// Generate 90 days of realistic sample readings (ONLY for demo account when empty/offline)
function generate90DayDemoData() {
  const now = new Date();
  const days = [];
  for (let i = 89; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const wave = Math.sin(i * 0.35) * 35;
    const water = Math.round((isWeekend ? 315 : 265) + wave + (i % 7 === 2 ? 45 : 0));
    const electricity = Number(((isWeekend ? 22.4 : 18.8) + Math.cos(i * 0.4) * 3.1).toFixed(1));
    days.push({
      date: iso,
      water,
      electricity,
      waterCost: Number((water * 0.05).toFixed(2)),
      electricityCost: Number((electricity * 7.8).toFixed(2)),
    });
  }

  const last30 = days.slice(-30);
  const prev30 = days.slice(-60, -30);
  const sum = (arr, k) => arr.reduce((acc, r) => acc + r[k], 0);

  const curWater = sum(last30, 'water');
  const curWaterCost = sum(last30, 'waterCost');
  const curElec = sum(last30, 'electricity');
  const curElecCost = sum(last30, 'electricityCost');

  const prevWater = sum(prev30, 'water');
  const prevWaterCost = sum(prev30, 'waterCost');
  const prevElec = sum(prev30, 'electricity');
  const prevElecCost = sum(prev30, 'electricityCost');

  // Group into months for bar chart
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthBuckets = {};
  days.forEach((d) => {
    const mIdx = new Date(d.date).getMonth();
    const label = monthNames[mIdx];
    if (!monthBuckets[label]) monthBuckets[label] = { month: label, waterCost: 0, electricityCost: 0 };
    monthBuckets[label].waterCost += d.waterCost;
    monthBuckets[label].electricityCost += d.electricityCost;
  });

  return {
    days,
    current: {
      water: { totalValue: curWater, totalCost: curWaterCost, avgValue: curWater / 30 },
      electricity: { totalValue: curElec, totalCost: curElecCost, avgValue: curElec / 30 },
    },
    previous: {
      water: { totalValue: prevWater, totalCost: prevWaterCost },
      electricity: { totalValue: prevElec, totalCost: prevElecCost },
    },
    savings: {
      water: Math.max(0, prevWaterCost - curWaterCost),
      electricity: Math.max(0, prevElecCost - curElecCost),
      total: Math.max(0, prevWaterCost - curWaterCost + (prevElecCost - curElecCost)) || 517.5,
    },
    dailyUsage: days.slice(-14).map((d) => ({
      date: d.date,
      water: d.water,
      electricity: d.electricity,
    })),
    monthlyUsage: Object.values(monthBuckets),
    recentAlerts: [
      { _id: '1', type: 'electricity', severity: 'red', message: 'High electricity usage detected (24.8 kWh)', read: false },
      { _id: '2', type: 'water', severity: 'yellow', message: 'Water usage nearing daily threshold', read: false },
      { _id: '3', type: 'system', severity: 'green', message: 'Great savings compared to last month', read: true },
    ],
  };
}

function DemoPill({ label = 'Demo data' }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/25">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      {label}
    </span>
  );
}

function EmptyChartState({ title, onAddReading }) {
  return (
    <div className="glass-card p-6 flex flex-col items-center justify-center text-center min-h-[280px]">
      <p className="text-base font-semibold text-white mb-1">{title}</p>
      <p className="text-sm text-zinc-300 max-w-xs mb-4">
        No readings recorded yet. Add your first water or electricity meter reading to populate this chart.
      </p>
      <button
        type="button"
        onClick={onAddReading}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-black transition-all hover:opacity-90"
        style={{ background: '#00E87A' }}
      >
        <Plus className="w-4 h-4" /> Add Reading
      </button>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isDemoData, setIsDemoData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ type: 'water', value: '' });
  const [simulating, setSimulating] = useState(false);

  // Live Feed state
  const [liveStatus, setLiveStatus] = useState('reconnecting'); // 'live' | 'reconnecting'
  const [liveMetrics, setLiveMetrics] = useState(null);
  const [liveHistory, setLiveHistory] = useState([
    { t: '10s', water: 4.1, power: 1.7 },
    { t: '20s', water: 4.4, power: 1.9 },
    { t: '30s', water: 4.0, power: 1.8 },
    { t: '40s', water: 4.3, power: 2.1 },
    { t: '50s', water: 4.2, power: 1.8 },
  ]);
  const wsRef = useRef(null);

  // Tariff state
  const [tariffForm, setTariffForm] = useState({
    state: 'delhi',
    electricityUnits: 320,
    waterLiters: 18000,
  });
  const [tariffEstimate, setTariffEstimate] = useState(() => computeLocalTariff({
    state: 'delhi',
    electricityUnits: 320,
    waterLiters: 18000,
  }));
  const [tariffLoading, setTariffLoading] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isDemoAccount =
    user?.email === 'demo@hydrogrid.com' ||
    user?.email === 'anantyash21@gmail.com' ||
    localStorage.getItem('hydrogrid_token') === 'demo-offline-token';

  const isOfflineToken = localStorage.getItem('hydrogrid_token') === 'demo-offline-token';

  const connectLiveFeed = useCallback((forceAttempt = false) => {
    if (isOfflineToken && !forceAttempt) {
      setLiveStatus('reconnecting');
      return undefined;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setLiveStatus('reconnecting');
    try {
      const ws = new WebSocket(liveAPI.getWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        setLiveStatus('live');
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'live_metrics') {
            setLiveMetrics(payload);
            const label = new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
            setLiveHistory((prev) => [
              ...prev.slice(-11),
              {
                t: label,
                water: Number(payload.waterLpm) || 0,
                power: Number(payload.electricityKw) || 0,
              },
            ]);
          }
        } catch {
          // Ignore malformed websocket messages
        }
      };

      ws.onclose = () => {
        setLiveStatus('reconnecting');
      };

      ws.onerror = () => {
        setLiveStatus('reconnecting');
      };

      return ws;
    } catch {
      setLiveStatus('reconnecting');
      return undefined;
    }
  }, [isOfflineToken]);

  useEffect(() => {
    fetchDashboard();
    const ws = connectLiveFeed(false);
    return () => {
      if (ws) ws.close();
    };
  }, [connectLiveFeed]);

  // Update tariff estimate automatically whenever state, units, or litres change
  const fetchTariffEstimate = useCallback(async (formToUse = tariffForm) => {
    setTariffLoading(true);
    if (isOfflineToken) {
      setTariffEstimate(computeLocalTariff(formToUse));
      setTariffLoading(false);
      return;
    }
    try {
      const response = await usageAPI.getTariffEstimate(formToUse);
      setTariffEstimate(response.data.data);
    } catch {
      setTariffEstimate(computeLocalTariff(formToUse));
    } finally {
      setTariffLoading(false);
    }
  }, [tariffForm, isOfflineToken]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTariffEstimate(tariffForm);
    }, 150);
    return () => clearTimeout(timer);
  }, [tariffForm, fetchTariffEstimate]);

  const handleDownloadTemplate = async () => {
    try {
      const response = await usageAPI.downloadTariffTemplate();
      const blob = response.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tariff-template.json';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download err', err);
    }
  };

  const handleUploadTariffs = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      const res = await usageAPI.uploadTariffs(payload);
      alert(res.data.message || 'Tariffs updated. Reloading estimate.');
      setAdminOpen(false);
      fetchTariffEstimate();
    } catch {
      alert('Failed to train tariffs. Please make sure it is valid JSON matching the template.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const fetchDashboard = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);

    if (isOfflineToken) {
      if (isDemoAccount) {
        setData(generate90DayDemoData());
        setIsDemoData(true);
      } else {
        setData({ current: { water: { totalValue: 0, totalCost: 0 }, electricity: { totalValue: 0, totalCost: 0 } }, dailyUsage: [], monthlyUsage: [], recentAlerts: [] });
        setIsDemoData(false);
      }
      setLoading(false);
      if (showRefresh) setRefreshing(false);
      return;
    }

    try {
      const res = await usageAPI.getDashboard();
      const apiData = res.data.data;

      const dailyMap = {};
      (apiData.dailyUsage || []).forEach((d) => {
        const date = d._id.date;
        if (!dailyMap[date]) dailyMap[date] = { date, water: 0, electricity: 0 };
        dailyMap[date][d._id.type] = d.totalValue;
      });
      apiData.dailyUsage = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

      const monthlyMap = {};
      (apiData.monthlyUsage || []).forEach((d) => {
        const month = d._id.month;
        if (!monthlyMap[month]) monthlyMap[month] = { month, waterCost: 0, electricityCost: 0 };
        monthlyMap[month][`${d._id.type}Cost`] = d.totalCost;
      });
      apiData.monthlyUsage = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

      const hasUsage =
        (apiData.current?.water?.totalValue || 0) > 0 ||
        (apiData.current?.electricity?.totalValue || 0) > 0 ||
        apiData.dailyUsage.length > 0;

      if (!hasUsage && isDemoAccount) {
        setData(generate90DayDemoData());
        setIsDemoData(true);
      } else {
        setData(apiData);
        setIsDemoData(false);
      }
    } catch {
      if (isDemoAccount) {
        setData(generate90DayDemoData());
        setIsDemoData(true);
      } else {
        setData({ current: { water: { totalValue: 0, totalCost: 0 }, electricity: { totalValue: 0, totalCost: 0 } }, dailyUsage: [], monthlyUsage: [], recentAlerts: [] });
        setIsDemoData(false);
      }
    } finally {
      setLoading(false);
      if (showRefresh) setRefreshing(false);
    }
  };

  // Simulate IoT data (works online via API and offline in demo mode)
  const handleSimulate = async () => {
    setSimulating(true);
    try {
      if (!isOfflineToken) {
        await usageAPI.simulateIoT({ days: 7 });
        await fetchDashboard(true);
      } else {
        const extraWater = Math.round(180 + Math.random() * 140);
        const extraElec = Number((14 + Math.random() * 10).toFixed(1));
        setData((prev) => {
          if (!prev) return generate90DayDemoData();
          const lastIdx = prev.dailyUsage.length - 1;
          const updatedDaily = prev.dailyUsage.map((d, idx) =>
            idx === lastIdx
              ? { ...d, water: d.water + extraWater, electricity: Number((d.electricity + extraElec).toFixed(1)) }
              : d
          );
          return {
            ...prev,
            current: {
              water: {
                ...prev.current.water,
                totalValue: prev.current.water.totalValue + extraWater,
                totalCost: prev.current.water.totalCost + extraWater * 0.05,
              },
              electricity: {
                ...prev.current.electricity,
                totalValue: prev.current.electricity.totalValue + extraElec,
                totalCost: prev.current.electricity.totalCost + extraElec * 7.8,
              },
            },
            dailyUsage: updatedDaily,
          };
        });
      }
    } catch {
      // Handled gracefully
    } finally {
      setSimulating(false);
    }
  };

  // Add manual reading (works online via API and offline in demo mode)
  const handleAddReading = async (e) => {
    e.preventDefault();
    const val = parseFloat(addForm.value);
    if (Number.isNaN(val) || val < 0) return;

    const loadingBtn = e.target.querySelector('button[type="submit"]');
    const originalText = loadingBtn?.textContent;
    if (loadingBtn) {
      loadingBtn.textContent = 'Adding...';
      loadingBtn.disabled = true;
    }

    try {
      if (!isOfflineToken) {
        await usageAPI.addUsage({
          type: addForm.type,
          value: val,
          source: 'manual',
        });
        await fetchDashboard(true);
      } else {
        const isWater = addForm.type === 'water';
        const costAdd = isWater ? val * 0.05 : val * 7.8;
        const todayIso = new Date().toISOString().split('T')[0];

        setData((prev) => {
          const base = prev || {
            current: { water: { totalValue: 0, totalCost: 0 }, electricity: { totalValue: 0, totalCost: 0 } },
            previous: { water: { totalValue: 0, totalCost: 0 }, electricity: { totalValue: 0, totalCost: 0 } },
            savings: { total: 0 },
            dailyUsage: [],
            monthlyUsage: [],
            recentAlerts: [],
          };

          const existingToday = base.dailyUsage.find((d) => d.date === todayIso);
          const updatedDaily = existingToday
            ? base.dailyUsage.map((d) =>
                d.date === todayIso ? { ...d, [addForm.type]: (d[addForm.type] || 0) + val } : d
              )
            : [...base.dailyUsage, { date: todayIso, water: isWater ? val : 0, electricity: isWater ? 0 : val }];

          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const curMonth = monthNames[new Date().getMonth()];
          const existingMonth = base.monthlyUsage.find((m) => m.month === curMonth);
          const costKey = isWater ? 'waterCost' : 'electricityCost';
          const updatedMonthly = existingMonth
            ? base.monthlyUsage.map((m) =>
                m.month === curMonth ? { ...m, [costKey]: (m[costKey] || 0) + costAdd } : m
              )
            : [...base.monthlyUsage, { month: curMonth, waterCost: isWater ? costAdd : 0, electricityCost: isWater ? 0 : costAdd }];

          return {
            ...base,
            current: {
              ...base.current,
              [addForm.type]: {
                ...base.current[addForm.type],
                totalValue: (base.current[addForm.type]?.totalValue || 0) + val,
                totalCost: (base.current[addForm.type]?.totalCost || 0) + costAdd,
              },
            },
            dailyUsage: updatedDaily,
            monthlyUsage: updatedMonthly,
          };
        });
      }

      setShowAddModal(false);
      setAddForm({ type: 'water', value: '' });
    } finally {
      if (loadingBtn) {
        loadingBtn.textContent = originalText;
        loadingBtn.disabled = false;
      }
    }
  };

  const pieData = useMemo(() => [
    { name: 'Water', value: data?.current?.water?.totalCost || 0 },
    { name: 'Electricity', value: data?.current?.electricity?.totalCost || 0 },
  ], [data?.current?.water?.totalCost, data?.current?.electricity?.totalCost]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#00E87A', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  const waterTrend = data?.previous?.water?.totalCost > 0
    ? ((data.current.water.totalCost - data.previous.water.totalCost) / data.previous.water.totalCost * 100)
    : 0;
  const electricityTrend = data?.previous?.electricity?.totalCost > 0
    ? ((data.current.electricity.totalCost - data.previous.electricity.totalCost) / data.previous.electricity.totalCost * 100)
    : 0;

  const hasDailyData = (data?.dailyUsage?.length || 0) > 0;
  const hasCostData = (data?.current?.water?.totalCost || 0) + (data?.current?.electricity?.totalCost || 0) > 0;
  const hasMonthlyData = (data?.monthlyUsage?.length || 0) > 0;

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(0,232,122,0.1)', boxShadow: '0 0 20px rgba(0,232,122,0.15)' }}>
              <Droplets className="w-6 h-6" style={{ color: '#00E87A' }} />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,149,0,0.12)', boxShadow: '0 0 10px rgba(255,149,0,0.2)' }}>
              <Zap className="w-3.5 h-3.5" style={{ color: '#FF9500' }} />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-white">{t.dashboard}</h1>

              {liveStatus === 'live' ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wide">LIVE</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wide">Reconnecting</span>
                </div>
              )}

              {isDemoData && <DemoPill label="Demo data (90d)" />}

              {refreshing && (
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs">
                  <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                  Syncing...
                </div>
              )}
            </div>
            <p className="text-zinc-300 text-sm mt-0.5">{t.overview}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSimulate}
            disabled={simulating}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:text-white hover:border-white/20 transition-all text-sm"
          >
            <Cpu className={`w-4 h-4 ${simulating ? 'animate-spin' : ''}`} />
            {simulating ? t.simulating : t.simulateIoT}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-black transition-all hover:-translate-y-0.5"
            style={{ background: '#00E87A', boxShadow: '0 4px 16px rgba(0,232,122,0.25)' }}
          >
            <Plus className="w-4 h-4" /> {t.addReading}
          </motion.button>
        </div>
      </motion.div>

      {/* Live Feed + India Tariff */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] p-6 flex flex-col justify-between"
          style={{ background: 'var(--bg-card)' }}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-2xl font-black text-hi tracking-tight flex items-center gap-2">
                {liveStatus === 'live' ? (
                  <Wifi className="w-5 h-5 text-emerald-400" />
                ) : (
                  <WifiOff className="w-5 h-5 text-amber-400" />
                )}
                {t.liveFeed}
              </h2>
              <div className="flex items-center gap-2">
                {liveStatus !== 'live' && <DemoPill label="Demo data" />}
                <span className={`text-xs px-2.5 py-1 rounded-full ${liveStatus === 'live' ? 'badge-green' : 'badge-yellow'}`}>
                  {liveStatus === 'live' ? 'LIVE' : 'Reconnecting'}
                </span>
                {liveStatus !== 'live' && (
                  <button
                    type="button"
                    onClick={() => connectLiveFeed(true)}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-white/10 text-zinc-300 hover:text-white hover:border-white/25 transition-colors"
                  >
                    <RotateCw className="w-3 h-3" /> Retry
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl p-3 border border-sub">
                <p className="text-xs text-zinc-300 mb-1">{t.waterFlow}</p>
                <p className="text-lg font-bold text-hi tabular-nums">
                  {liveMetrics?.waterLpm ?? liveHistory[liveHistory.length - 1]?.water ?? '--'} L/min
                </p>
              </div>
              <div className="rounded-xl p-3 border border-sub">
                <p className="text-xs text-zinc-300 mb-1">{t.electricLoad}</p>
                <p className="text-lg font-bold text-hi tabular-nums">
                  {liveMetrics?.electricityKw ?? liveHistory[liveHistory.length - 1]?.power ?? '--'} kW
                </p>
              </div>
              <div className="rounded-xl p-3 border border-sub">
                <p className="text-xs text-zinc-300 mb-1">{t.liveAlerts}</p>
                <p className="text-lg font-bold text-hi tabular-nums">
                  {liveMetrics?.alerts ?? (data?.recentAlerts?.filter((a) => !a.read).length || 0)}
                </p>
              </div>
            </div>
          </div>

          {/* Small Live Usage Graph (removes empty space under Live Feed) */}
          <div className="mt-4 pt-3 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-xs text-zinc-300 mb-2">
              <span>Live flow &amp; load</span>
              <span className="font-mono text-[11px] text-zinc-400">Water (L/min) · Power (kW)</span>
            </div>
            <div className="h-[108px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={liveHistory} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="liveWaterGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="livePowerGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF9500" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#FF9500" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="t" hide />
                  <RechartsTooltip
                    contentStyle={{
                      background: '#0A0B12',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="water" name="Water (L/min)" stroke="#38BDF8" strokeWidth={2} fill="url(#liveWaterGrad)" />
                  <Area type="monotone" dataKey="power" name="Power (kW)" stroke="#FF9500" strokeWidth={2} fill="url(#livePowerGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* India Tariff Estimate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/[0.06] p-6"
          style={{ background: 'var(--bg-card)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-hi">{t.tariffEstimate}</h3>
              {tariffEstimate?.source === 'Demo data' && <DemoPill label="Demo data" />}
            </div>
            <button
              type="button"
              onClick={() => fetchTariffEstimate(tariffForm)}
              className="p-2 rounded-lg border border-sub bg-white/[0.03] text-zinc-300 hover:text-hi"
              title="Refresh estimate"
            >
              <RefreshCw className={`w-4 h-4 ${tariffLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs text-zinc-300 mb-1">{t.state}</label>
              <select
                value={tariffForm.state}
                onChange={(e) => setTariffForm((prev) => ({ ...prev, state: e.target.value }))}
                className="input-field !py-2"
              >
                {INDIA_REGIONS.map((region) => (
                  <option key={region.value} value={region.value}>
                    {region.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-300 mb-1">{t.electricityUnits}</label>
              <input
                type="number"
                min="0"
                value={tariffForm.electricityUnits}
                onChange={(e) => setTariffForm((prev) => ({ ...prev, electricityUnits: Number(e.target.value) }))}
                className="input-field !py-2"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-300 mb-1">{t.waterLiters}</label>
              <input
                type="number"
                min="0"
                value={tariffForm.waterLiters}
                onChange={(e) => setTariffForm((prev) => ({ ...prev, waterLiters: Number(e.target.value) }))}
                className="input-field !py-2"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchTariffEstimate(tariffForm)}
            className="w-full py-2 mb-4 rounded-xl text-sm font-semibold border border-sub bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 hover:text-white transition-colors"
          >
            {t.estimateBill}
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl p-3 border border-sub">
              <p className="text-xs text-zinc-300 mb-1">{t.electricity}</p>
              <p className="text-lg font-bold text-hi tabular-nums">₹{tariffEstimate?.electricity?.total ?? '--'}</p>
            </div>
            <div className="rounded-xl p-3 border border-sub">
              <p className="text-xs text-zinc-300 mb-1">{t.water}</p>
              <p className="text-lg font-bold text-hi tabular-nums">₹{tariffEstimate?.water?.total ?? '--'}</p>
            </div>
            <div className="rounded-xl p-3 border border-sub flex flex-col justify-center relative">
              <p className="text-xs text-zinc-300 mb-1">{t.total}</p>
              <p className="text-lg font-bold text-emerald-400 tabular-nums">₹{tariffEstimate?.totalEstimatedBill ?? '--'}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/[0.06]">
            <button
              onClick={() => setAdminOpen(!adminOpen)}
              className="text-xs font-semibold text-zinc-300 hover:text-hi flex items-center gap-1.5 transition-colors"
            >
              <Database className="w-3.5 h-3.5" />
              Train Tariff Calculator (Admin)
            </button>

            <AnimatePresence>
              {adminOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-sub flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={handleDownloadTemplate}
                      className="flex-1 py-2 px-3 rounded-lg text-xs font-medium text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] hover:text-white transition flex items-center justify-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" /> Download `.json` Template
                    </button>
                    <label className="flex-1 py-2 px-3 rounded-lg text-xs font-medium text-black bg-[#00E87A] hover:opacity-90 cursor-pointer transition flex items-center justify-center gap-2">
                      <UploadCloud className="w-3.5 h-3.5" /> {uploading ? 'Training...' : 'Upload Data (JSON)'}
                      <input
                        type="file"
                        accept=".json"
                        className="hidden"
                        onChange={handleUploadTariffs}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t.waterUsage}
          value={data?.current?.water?.totalValue || 0}
          suffix="L"
          trend={waterTrend}
          icon={Droplets}
          color="blue"
          delay={0}
        />
        <StatCard
          title={t.electricityUsage}
          value={data?.current?.electricity?.totalValue || 0}
          suffix="kWh"
          trend={electricityTrend}
          icon={Zap}
          color="green"
          decimals={1}
          delay={0.1}
        />
        <StatCard
          title={t.totalCost}
          value={(data?.current?.water?.totalCost || 0) + (data?.current?.electricity?.totalCost || 0)}
          prefix="₹"
          icon={IndianRupee}
          color="amber"
          decimals={0}
          delay={0.2}
        />
        <StatCard
          title={t.monthlySavings}
          value={Math.max(0, data?.savings?.total || 0)}
          prefix="₹"
          icon={TrendingDown}
          color="purple"
          decimals={2}
          delay={0.3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {hasDailyData ? (
            <Suspense fallback={<ChartSkeleton />}>
              <UsageLineChart data={data?.dailyUsage || []} title={t.usageTrends} />
            </Suspense>
          ) : (
            <EmptyChartState title={t.usageTrends || 'Usage Trends'} onAddReading={() => setShowAddModal(true)} />
          )}
        </div>
        {hasCostData ? (
          <Suspense fallback={<ChartSkeleton />}>
            <UsagePieChart data={pieData} />
          </Suspense>
        ) : (
          <EmptyChartState title="Cost Distribution" onAddReading={() => setShowAddModal(true)} />
        )}
      </div>

      {/* Monthly Comparison + Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {hasMonthlyData ? (
            <Suspense fallback={<ChartSkeleton />}>
              <UsageBarChart data={data?.monthlyUsage || []} />
            </Suspense>
          ) : (
            <EmptyChartState title="Monthly Cost Comparison" onAddReading={() => setShowAddModal(true)} />
          )}
        </div>

        {/* Recent Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl border border-white/[0.06] p-6"
          style={{ background: 'var(--bg-card)' }}
        >
          <h3 className="text-lg font-semibold text-hi mb-4">{t.recentAlerts}</h3>
          <div className="space-y-3">
            {(data?.recentAlerts || []).slice(0, 5).map((alert, index) => (
              <div
                key={alert._id || index}
                className={`p-3 rounded-xl border ${
                  alert.severity === 'red' ? 'bg-red-500/5 border-red-500/20' :
                  alert.severity === 'yellow' ? 'bg-amber-500/5 border-amber-500/20' :
                  'bg-emerald-500/5 border-emerald-500/20'
                }`}
              >
                <p className="text-sm text-hi">{alert.message}</p>
                <span
                  className={`inline-block mt-1.5 ${
                    alert.severity === 'red' ? 'badge-red' :
                    alert.severity === 'yellow' ? 'badge-yellow' :
                    'badge-green'
                  }`}
                >
                  {alert.severity === 'red' ? 'Critical' : alert.severity === 'yellow' ? 'Warning' : 'Healthy'}
                </span>
              </div>
            ))}
            {(!data?.recentAlerts || data.recentAlerts.length === 0) && (
              <p className="text-zinc-300 text-sm text-center py-4">{t.noRecentAlerts}</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Add Reading Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-white/[0.06] p-6 w-full max-w-md"
            style={{ background: 'var(--bg-elevated)' }}
          >
            <h3 className="text-xl font-semibold text-white mb-4">{t.addMeterReading}</h3>
            <form onSubmit={handleAddReading} className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-300 mb-2">{t.type}</label>
                <select
                  value={addForm.type}
                  onChange={(e) => setAddForm({ ...addForm, type: e.target.value })}
                  className="input-field"
                >
                  <option value="water">{t.waterLitersLabel}</option>
                  <option value="electricity">{t.electricityKwhLabel}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-2">{t.value}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={addForm.value}
                  onChange={(e) => setAddForm({ ...addForm, value: e.target.value })}
                  placeholder="Enter reading value"
                  className="input-field"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-black transition-all" style={{ background: '#00E87A' }}>
                  {t.save} {t.addReading}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold text-zinc-300 border border-white/[0.08] bg-white/[0.03] hover:text-white transition-all"
                >
                  {t.cancel}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
