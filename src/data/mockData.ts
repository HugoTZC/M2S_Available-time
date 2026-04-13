export type Status = 'ready' | 'change_over' | 'maintenance' | 'failure' | 'other';

export interface StatusHistoryEntry {
  status: Status;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export interface StationData {
  id: string;
  name: string;
  status: Status;
  availablePercent: number;
  availableMinutes: number;
  downtimeMinutes: number;
  downtimeBreakdown: {
    changeOver: number;
    maintenance: number;
    failure: number;
    other: number;
  };
  lastStatusChange: string;
  history: StatusHistoryEntry[];
}

export interface LaneData {
  id: string;
  name: string;
  stations: StationData[];
}

const STATUS_LABELS: Record<Status, string> = {
  ready: 'Ready',
  change_over: 'Change Over',
  maintenance: 'Maintenance',
  failure: 'Failure',
  other: 'Other',
};

function generateHistory(status: Status, _availablePercent: number): StatusHistoryEntry[] {
  const history: StatusHistoryEntry[] = [];
  const shiftStart = new Date();
  shiftStart.setHours(6, 0, 0, 0);
  
  const now = new Date();
  const totalMinutes = Math.floor((now.getTime() - shiftStart.getTime()) / 60000);
  
  const statuses: Status[] = ['ready', 'change_over', 'maintenance', 'failure', 'other'];
  let currentTime = new Date(shiftStart);
  let remaining = totalMinutes;
  
  // Ensure the current status is the last one
  const otherStatuses = statuses.filter(s => s !== status);
  
  while (remaining > 30) {
    const isLast = remaining < 120;
    const s = isLast ? status : otherStatuses[Math.floor(Math.random() * otherStatuses.length)];
    const duration = Math.min(remaining - (isLast ? 0 : 15), Math.floor(Math.random() * 90) + 15);
    
    const endTime = new Date(currentTime.getTime() + duration * 60000);
    history.push({
      status: s,
      startTime: currentTime.toTimeString().slice(0, 5),
      endTime: endTime.toTimeString().slice(0, 5),
      durationMinutes: duration,
    });
    
    currentTime = endTime;
    remaining -= duration;
  }
  
  // Add final entry with current status
  if (remaining > 0) {
    const endTime = new Date(currentTime.getTime() + remaining * 60000);
    history.push({
      status,
      startTime: currentTime.toTimeString().slice(0, 5),
      endTime: endTime.toTimeString().slice(0, 5),
      durationMinutes: remaining,
    });
  }
  
  return history;
}

function generateStation(id: string, name: string): StationData {
  const statuses: Status[] = ['ready', 'ready', 'ready', 'ready', 'change_over', 'maintenance', 'failure', 'other'];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  
  const availablePercent = status === 'ready' 
    ? Math.floor(Math.random() * 15) + 85 
    : status === 'failure' 
      ? Math.floor(Math.random() * 30) + 40 
      : Math.floor(Math.random() * 30) + 55;
  
  const shiftMinutes = 480; // 8-hour shift
  const availableMinutes = Math.floor(shiftMinutes * availablePercent / 100);
  const downtimeMinutes = shiftMinutes - availableMinutes;
  
  const changeOver = Math.floor(downtimeMinutes * (Math.random() * 0.4 + 0.1));
  const maintenance = Math.floor(downtimeMinutes * (Math.random() * 0.3 + 0.05));
  const failure = Math.floor(downtimeMinutes * (Math.random() * 0.3 + 0.05));
  const other = downtimeMinutes - changeOver - maintenance - failure;
  
  const lastChange = new Date(Date.now() - Math.floor(Math.random() * 7200000));
  
  return {
    id,
    name,
    status,
    availablePercent,
    availableMinutes,
    downtimeMinutes,
    downtimeBreakdown: {
      changeOver: Math.max(0, changeOver),
      maintenance: Math.max(0, maintenance),
      failure: Math.max(0, failure),
      other: Math.max(0, other),
    },
    lastStatusChange: lastChange.toTimeString().slice(0, 5),
    history: generateHistory(status, availablePercent),
  };
}

export function generateMockData(): LaneData[] {
  return [
    {
      id: 'mod1',
      name: 'Mod1',
      stations: ['1010', '1020', '1030', '1040', '1060'].map(id => 
        generateStation(id, `Station ${id}`)
      ),
    },
    {
      id: 'mod3',
      name: 'Mod3',
      stations: ['2010', '2030', '2060', '3010', '3020', '3040'].map(id => 
        generateStation(id, `Station ${id}`)
      ),
    },
    {
      id: 'mod4',
      name: 'Mod4',
      stations: ['3045', '3060', '4010', '4015', '4020', '4030'].map(id => 
        generateStation(id, `Station ${id}`)
      ),
    },
    {
      id: 'mod5',
      name: 'Mod5',
      stations: ['4050', '4060', '4070', '4080', '4100', '4110'].map(id => 
        generateStation(id, `Station ${id}`)
      ),
    },
  ];
}

export function getStatusLabel(status: Status): string {
  return STATUS_LABELS[status];
}

export function getStatusColor(status: Status): string {
  const colors: Record<Status, string> = {
    ready: 'var(--status-ready)',
    change_over: 'var(--status-changeover)',
    maintenance: 'var(--status-maintenance)',
    failure: 'var(--status-failure)',
    other: 'var(--status-other)',
  };
  return colors[status];
}

export function getStatusBg(status: Status): string {
  const colors: Record<Status, string> = {
    ready: 'var(--status-ready-bg)',
    change_over: 'var(--status-changeover-bg)',
    maintenance: 'var(--status-maintenance-bg)',
    failure: 'var(--status-failure-bg)',
    other: 'var(--status-other-bg)',
  };
  return colors[status];
}

export function getLaneSummary(lane: LaneData) {
  const totalStations = lane.stations.length;
  const avgAvailability = Math.round(
    lane.stations.reduce((sum, s) => sum + s.availablePercent, 0) / totalStations
  );
  const readyCount = lane.stations.filter(s => s.status === 'ready').length;
  const changeOverCount = lane.stations.filter(s => s.status === 'change_over').length;
  const maintenanceCount = lane.stations.filter(s => s.status === 'maintenance').length;
  const failureCount = lane.stations.filter(s => s.status === 'failure').length;
  const otherCount = lane.stations.filter(s => s.status === 'other').length;
  
  return {
    totalStations,
    avgAvailability,
    readyCount,
    changeOverCount,
    maintenanceCount,
    failureCount,
    otherCount,
  };
}

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}
