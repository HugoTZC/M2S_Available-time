import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Sun, Moon, ArrowLeft, Clock, AlertTriangle, Wrench, RotateCcw,
  CheckCircle, HelpCircle, TrendingUp, TrendingDown, Activity,
  ChevronRight, Factory, BarChart3
} from 'lucide-react';
import {
  generateMockData,
  getStatusLabel,
  getStatusColor,
  getStatusBg,
  getLaneSummary,
  formatMinutes,
  type LaneData,
  type StationData,
  type Status,
} from './data/mockData';

type View = 'overview' | 'lane' | 'station';

// ─── Status Badge ───────────────────────────────────────────────
function StatusBadge({ status, size = 'md' }: { status: Status; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  const dotSize = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${sizeClasses[size]}`}
      style={{
        backgroundColor: getStatusBg(status),
        color: getStatusColor(status),
      }}
    >
      <span className={`${dotSize[size]} rounded-full pulse-dot`} style={{ backgroundColor: getStatusColor(status) }} />
      {getStatusLabel(status)}
    </span>
  );
}

// ─── Availability Ring ──────────────────────────────────────────
function AvailabilityRing({ percent, size = 120, strokeWidth = 10 }: { percent: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const getColor = (p: number) => {
    if (p >= 80) return 'var(--status-ready)';
    if (p >= 60) return 'var(--status-changeover)';
    return 'var(--status-failure)';
  };

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-color)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor(percent)}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-bold" style={{ fontSize: size * 0.22, color: 'var(--text-primary)' }}>
          {percent}%
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)', fontSize: size * 0.1 }}>
          Available
        </span>
      </div>
    </div>
  );
}

// ─── Horizontal Bar ─────────────────────────────────────────────
function HorizontalBar({ label, value, maxValue, color, showLabel = true }: {
  label: string;
  value: number;
  maxValue: number;
  color: string;
  showLabel?: boolean;
}) {
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0;
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-base font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
          <span className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{formatMinutes(value)}</span>
        </div>
      )}
      <div className="w-full h-4 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-color)' }}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

// ─── Status Icon ────────────────────────────────────────────────
function StatusIcon({ status, size = 20 }: { status: Status; size?: number }) {
  const iconProps = { size, color: getStatusColor(status) };
  switch (status) {
    case 'ready': return <CheckCircle {...iconProps} />;
    case 'change_over': return <RotateCcw {...iconProps} />;
    case 'maintenance': return <Wrench {...iconProps} />;
    case 'failure': return <AlertTriangle {...iconProps} />;
    case 'other': return <HelpCircle {...iconProps} />;
  }
}

// ─── Lane Overview Card ─────────────────────────────────────────
function LaneCard({ lane, onClick }: { lane: LaneData; onClick: () => void }) {
  const summary = getLaneSummary(lane);

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl p-10 transition-all duration-200 hover:scale-[1.02] hover:shadow-xl fade-in"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-5">
          <div className="p-2.5 rounded-xl" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <Factory size={24} color="#fff" />
          </div>
          <div>
            <h3 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{lane.name}</h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{summary.totalStations} Stations</p>
          </div>
        </div>
        <ChevronRight size={24} style={{ color: 'var(--text-muted)' }} />
      </div>

      {/* Availability Ring + Stats */}
      <div className="flex items-center gap-8 mb-8">
        <AvailabilityRing percent={summary.avgAvailability} size={110} strokeWidth={9} />
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <TrendingUp size={16} color="var(--status-ready)" />
            <span className="text-base font-medium" style={{ color: 'var(--text-secondary)' }}>
              Ready: <span className="font-bold" style={{ color: 'var(--status-ready)' }}>{summary.readyCount}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <RotateCcw size={16} color="var(--status-changeover)" />
            <span className="text-base font-medium" style={{ color: 'var(--text-secondary)' }}>
              Change Over: <span className="font-bold" style={{ color: 'var(--status-changeover)' }}>{summary.changeOverCount}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Wrench size={16} color="var(--status-maintenance)" />
            <span className="text-base font-medium" style={{ color: 'var(--text-secondary)' }}>
              Maint: <span className="font-bold" style={{ color: 'var(--status-maintenance)' }}>{summary.maintenanceCount}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <AlertTriangle size={16} color="var(--status-failure)" />
            <span className="text-base font-medium" style={{ color: 'var(--text-secondary)' }}>
              Failure: <span className="font-bold" style={{ color: 'var(--status-failure)' }}>{summary.failureCount}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Mini station bar */}
      <div className="flex gap-1 rounded-lg overflow-hidden h-3">
        {lane.stations.map(station => (
          <div
            key={station.id}
            className="flex-1 transition-all duration-300"
            style={{ backgroundColor: getStatusColor(station.status) }}
            title={`${station.name}: ${getStatusLabel(station.status)} (${station.availablePercent}%)`}
          />
        ))}
      </div>
    </button>
  );
}

// ─── Station Card (Lane Detail View) ────────────────────────────
function StationCard({ station, onClick }: { station: StationData; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-xl p-8 transition-all duration-200 hover:scale-[1.03] hover:shadow-xl fade-in"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow)',
        borderLeft: `4px solid ${getStatusColor(station.status)}`,
      }}
    >
      <div className="flex items-start justify-between mb-5">
        <div>
          <h4 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Station {station.id}</h4>
          <StatusBadge status={station.status} size="sm" />
        </div>
        <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
      </div>

      <div className="flex items-center gap-6 mt-6">
        <div className="text-center">
          <div className="text-4xl font-bold" style={{ color: getStatusColor(station.status) }}>
            {station.availablePercent}%
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Available</div>
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex justify-between text-xs">
            <span style={{ color: 'var(--text-muted)' }}>Uptime</span>
            <span style={{ color: 'var(--text-primary)' }}>{formatMinutes(station.availableMinutes)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span style={{ color: 'var(--text-muted)' }}>Downtime</span>
            <span style={{ color: 'var(--status-failure)' }}>{formatMinutes(station.downtimeMinutes)}</span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden flex" style={{ backgroundColor: 'var(--border-color)' }}>
            <div className="h-full transition-all duration-500" style={{ width: `${station.availablePercent}%`, backgroundColor: 'var(--status-ready)' }} />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
        <Clock size={12} />
        <span>Last change: {station.lastStatusChange}</span>
      </div>
    </button>
  );
}

// ─── Station Detail View ────────────────────────────────────────
function StationDetailView({ station, onBack }: { station: StationData; onBack: () => void }) {
  const maxDowntime = Math.max(
    station.downtimeBreakdown.changeOver,
    station.downtimeBreakdown.maintenance,
    station.downtimeBreakdown.failure,
    station.downtimeBreakdown.other,
    1
  );

  return (
    <div className="fade-in">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 mb-10 px-6 py-4 rounded-lg transition-colors duration-200 hover:opacity-80"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
      >
        <ArrowLeft size={18} />
        <span className="font-medium">Back to Lane</span>
      </button>

      {/* Header */}
      <div className="rounded-2xl p-10 mb-12" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
        <div className="flex items-center justify-between flex-wrap gap-8">
          <div className="flex items-center gap-6">
            <div className="p-3 rounded-xl" style={{ backgroundColor: getStatusBg(station.status) }}>
              <StatusIcon status={station.status} size={32} />
            </div>
            <div>
              <h2 className="text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>Station {station.id}</h2>
              <div className="flex items-center gap-3 mt-3">
                <StatusBadge status={station.status} size="md" />
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  <Clock size={14} className="inline mr-1" />
                  Last change: {station.lastStatusChange}
                </span>
              </div>
            </div>
          </div>
          <AvailabilityRing percent={station.availablePercent} size={140} strokeWidth={12} />
        </div>
      </div>

      {/* Time Summary */}
        <div className="grid grid-cols-2 gap-10 mb-12">
        <div className="rounded-2xl p-12" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
          <div className="flex items-center gap-5 mb-5">
            <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--status-ready-bg)' }}>
              <TrendingUp size={20} color="var(--status-ready)" />
            </div>
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Available Time</h3>
          </div>
          <div className="text-5xl font-bold mb-2" style={{ color: 'var(--status-ready)' }}>
            {formatMinutes(station.availableMinutes)}
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{station.availablePercent}% of shift</p>
          <div className="mt-6">
            <HorizontalBar
              label=""
              value={station.availableMinutes}
              maxValue={480}
              color="var(--status-ready)"
              showLabel={false}
            />
          </div>
        </div>

        <div className="rounded-2xl p-12" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
          <div className="flex items-center gap-5 mb-5">
            <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'var(--status-failure-bg)' }}>
              <TrendingDown size={20} color="var(--status-failure)" />
            </div>
            <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Downtime</h3>
          </div>
          <div className="text-5xl font-bold mb-2" style={{ color: 'var(--status-failure)' }}>
            {formatMinutes(station.downtimeMinutes)}
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{100 - station.availablePercent}% of shift</p>
          <div className="mt-4">
            <HorizontalBar
              label=""
              value={station.downtimeMinutes}
              maxValue={480}
              color="var(--status-failure)"
              showLabel={false}
            />
          </div>
        </div>
      </div>

      {/* Downtime Breakdown */}
      <div className="rounded-2xl p-12 mb-12" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
        <div className="flex items-center gap-5 mb-6">
          <BarChart3 size={22} style={{ color: 'var(--accent-primary)' }} />
          <h3 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Downtime Breakdown</h3>
        </div>
        <div className="space-y-10">
          <HorizontalBar
            label="Change Over"
            value={station.downtimeBreakdown.changeOver}
            maxValue={maxDowntime}
            color="var(--status-changeover)"
          />
          <HorizontalBar
            label="Maintenance"
            value={station.downtimeBreakdown.maintenance}
            maxValue={maxDowntime}
            color="var(--status-maintenance)"
          />
          <HorizontalBar
            label="Failure"
            value={station.downtimeBreakdown.failure}
            maxValue={maxDowntime}
            color="var(--status-failure)"
          />
          <HorizontalBar
            label="Other"
            value={station.downtimeBreakdown.other}
            maxValue={maxDowntime}
            color="var(--status-other)"
          />
        </div>
      </div>

      {/* Status History Timeline */}
      <div className="rounded-2xl p-12" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
        <div className="flex items-center gap-5 mb-6">
          <Activity size={22} style={{ color: 'var(--accent-primary)' }} />
          <h3 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Status History (Current Shift)</h3>
        </div>
        <div className="space-y-0">
          {station.history.map((entry, i) => (
            <div key={i} className="flex items-stretch gap-6">
              {/* Timeline line */}
              <div className="flex flex-col items-center">
                <div className="w-5 h-5 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: getStatusColor(entry.status) }} />
                {i < station.history.length - 1 && (
                  <div className="w-0.5 flex-1 mt-1" style={{ backgroundColor: 'var(--border-color)' }} />
                )}
              </div>
              {/* Content */}
              <div className="flex-1 pb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StatusIcon status={entry.status} size={16} />
                    <span className="font-semibold text-base" style={{ color: getStatusColor(entry.status) }}>
                      {getStatusLabel(entry.status)}
                    </span>
                  </div>
                  <span className="text-base font-mono" style={{ color: 'var(--text-muted)' }}>
                    {entry.startTime} — {entry.endTime}
                  </span>
                </div>
                <span className="text-xs mt-0.5 block" style={{ color: 'var(--text-muted)' }}>
                  Duration: {formatMinutes(entry.durationMinutes)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Lane Detail View ───────────────────────────────────────────
function LaneDetailView({ lane, onBack, onStationClick }: {
  lane: LaneData;
  onBack: () => void;
  onStationClick: (station: StationData) => void;
}) {
  const summary = getLaneSummary(lane);

  return (
    <div className="fade-in">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 mb-10 px-6 py-4 rounded-lg transition-colors duration-200 hover:opacity-80"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
      >
        <ArrowLeft size={18} />
        <span className="font-medium">Back to Overview</span>
      </button>

      {/* Lane Header */}
      <div className="rounded-2xl p-10 mb-10" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
        <div className="flex items-center justify-between flex-wrap gap-6">
          <div className="flex items-center gap-6">
            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--accent-primary)' }}>
              <Factory size={28} color="#fff" />
            </div>
            <div>
              <h2 className="text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>{lane.name}</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{summary.totalStations} Stations • Avg Availability: {summary.avgAvailability}%</p>
            </div>
          </div>
          <AvailabilityRing percent={summary.avgAvailability} size={100} strokeWidth={8} />
        </div>

        {/* Status Summary Bar */}
        <div className="mt-8 flex gap-1 rounded-lg overflow-hidden h-4">
          {lane.stations.map(station => (
            <div
              key={station.id}
              className="flex-1 transition-all duration-300 cursor-pointer hover:opacity-80"
              style={{ backgroundColor: getStatusColor(station.status) }}
              title={`${station.name}: ${getStatusLabel(station.status)}`}
              onClick={() => onStationClick(station)}
            />
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <div className="flex gap-6">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-ready)' }} /> Ready ({summary.readyCount})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-changeover)' }} /> Change Over ({summary.changeOverCount})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-maintenance)' }} /> Maint ({summary.maintenanceCount})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-failure)' }} /> Failure ({summary.failureCount})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--status-other)' }} /> Other ({summary.otherCount})</span>
          </div>
        </div>
      </div>

      {/* Station Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {lane.stations.map((station, i) => (
          <div key={station.id} style={{ animationDelay: `${i * 50}ms` }}>
            <StationCard station={station} onClick={() => onStationClick(station)} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Overview ───────────────────────────────────────────────────
function OverviewView({ lanes, onLaneClick }: { lanes: LaneData[]; onLaneClick: (lane: LaneData) => void }) {
  const totalStations = lanes.reduce((sum, l) => sum + l.stations.length, 0);
  const totalReady = lanes.reduce((sum, l) => sum + l.stations.filter(s => s.status === 'ready').length, 0);
  const totalFailure = lanes.reduce((sum, l) => sum + l.stations.filter(s => s.status === 'failure').length, 0);
  const avgAvailability = Math.round(
    lanes.reduce((sum, l) => sum + l.stations.reduce((s, st) => s + st.availablePercent, 0) / l.stations.length, 0) / lanes.length
  );

  return (
    <div className="fade-in">
      {/* Global Summary */}
        <div className="rounded-2xl p-10 mb-10" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }}>
        <h2 className="text-2xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>
          <Activity size={22} className="inline mr-2" style={{ color: 'var(--accent-primary)' }} />
          Plant Overview
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="rounded-xl p-8 text-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{totalStations}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Total Stations</div>
          </div>
          <div className="rounded-xl p-6 text-center" style={{ backgroundColor: 'var(--status-ready-bg)' }}>
            <div className="text-3xl font-bold" style={{ color: 'var(--status-ready)' }}>{totalReady}</div>
            <div className="text-sm" style={{ color: 'var(--status-ready)' }}>Ready</div>
          </div>
          <div className="rounded-xl p-6 text-center" style={{ backgroundColor: 'var(--status-failure-bg)' }}>
            <div className="text-3xl font-bold" style={{ color: 'var(--status-failure)' }}>{totalFailure}</div>
            <div className="text-sm" style={{ color: 'var(--status-failure)' }}>Failures</div>
          </div>
          <div className="rounded-xl p-6 text-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="text-3xl font-bold" style={{ color: 'var(--accent-primary)' }}>{avgAvailability}%</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Avg Availability</div>
          </div>
        </div>
      </div>

      {/* Lane Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {lanes.map((lane, i) => (
          <div key={lane.id} style={{ animationDelay: `${i * 100}ms` }}>
            <LaneCard lane={lane} onClick={() => onLaneClick(lane)} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [view, setView] = useState<View>('overview');
  const [selectedLane, setSelectedLane] = useState<LaneData | null>(null);
  const [selectedStation, setSelectedStation] = useState<StationData | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lanes, setLanes] = useState<LaneData[]>([]);

  // Initialize data
  useEffect(() => {
    setLanes(generateMockData());
  }, []);

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Refresh data every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLanes(generateMockData());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleLaneClick = useCallback((lane: LaneData) => {
    setSelectedLane(lane);
    setView('lane');
  }, []);

  const handleStationClick = useCallback((station: StationData) => {
    setSelectedStation(station);
    setView('station');
  }, []);

  const handleBackToOverview = useCallback(() => {
    setView('overview');
    setSelectedLane(null);
    setSelectedStation(null);
  }, []);

  const handleBackToLane = useCallback(() => {
    setView('lane');
    setSelectedStation(null);
  }, []);

  // Keep selected lane in sync with refreshed data
  const currentLane = useMemo(() => {
    if (!selectedLane) return null;
    return lanes.find(l => l.id === selectedLane.id) || selectedLane;
  }, [lanes, selectedLane]);

  const currentStation = useMemo(() => {
    if (!selectedStation || !currentLane) return null;
    return currentLane.stations.find(s => s.id === selectedStation.id) || selectedStation;
  }, [currentLane, selectedStation]);

  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div className="max-w-[1920px] mx-auto px-10 py-8 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                <Factory size={24} color="#fff" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Production Dashboard</h1>
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  {view === 'overview' && 'Plant Overview'}
                  {view === 'lane' && currentLane && `${currentLane.name} — Station Detail`}
                  {view === 'station' && currentStation && `Station ${currentStation.id} — Full Detail`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
              <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.7)' }}>LIVE</span>
            </div>

            {/* Date & Time */}
            <div className="text-right">
              <div className="text-lg font-bold text-white font-mono">{formattedTime}</div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>{formattedDate}</div>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
              className="p-2.5 rounded-lg transition-colors duration-200 hover:bg-white/10"
              style={{ color: 'rgba(255,255,255,0.8)' }}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="max-w-[1920px] mx-auto px-10 py-6">
        <nav className="flex items-center gap-5 text-lg" style={{ color: 'var(--text-muted)' }}>
          <button
            onClick={handleBackToOverview}
            className="hover:underline transition-colors"
            style={{ color: view !== 'overview' ? 'var(--accent-primary)' : 'var(--text-muted)' }}
          >
            Overview
          </button>
          {view !== 'overview' && (
            <>
              <ChevronRight size={14} />
              <button
                onClick={handleBackToLane}
                className="hover:underline transition-colors"
                style={{ color: view === 'station' ? 'var(--accent-primary)' : 'var(--text-muted)' }}
              >
                {currentLane?.name}
              </button>
            </>
          )}
          {view === 'station' && currentStation && (
            <>
              <ChevronRight size={14} />
              <span style={{ color: 'var(--text-primary)' }}>Station {currentStation.id}</span>
            </>
          )}
        </nav>
      </div>

      {/* Main Content */}
      <main className="max-w-[1920px] mx-auto px-10 pb-20 space-y-12">
        {view === 'overview' && (
          <OverviewView lanes={lanes} onLaneClick={handleLaneClick} />
        )}
        {view === 'lane' && currentLane && (
          <LaneDetailView
            lane={currentLane}
            onBack={handleBackToOverview}
            onStationClick={handleStationClick}
          />
        )}
        {view === 'station' && currentStation && (
          <StationDetailView
            station={currentStation}
            onBack={handleBackToLane}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
        Production Line Monitoring System • Data refreshes every 30s • Shift: 06:00 — 14:00
      </footer>
    </div>
  );
}
