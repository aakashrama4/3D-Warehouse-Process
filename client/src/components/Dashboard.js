import React, { useState, useMemo, useEffect, useRef } from 'react';
import InboundSection from './InboundSection';
import WarehouseSection from './WarehouseSection';
import OutboundSection from './OutboundSection';
import CycleMetrics from './CycleMetrics';
import ProcessFlow from './ProcessFlow';
import ThroughputChart from './ThroughputChart';
import BottleneckAnalysis from './BottleneckAnalysis';

function Dashboard({ data }) {
  const [timeRange, setTimeRange] = useState('1h');
  const [selectedMetric, setSelectedMetric] = useState('throughput');

  // Track the latest data in a ref so the historical series is regenerated
  // only when the time range changes, not on every 2s WebSocket tick.
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const historicalData = useMemo(
    () => generateHistoricalData(dataRef.current, timeRange),
    [timeRange]
  );

  return (
    <div className="tab-content tab-dashboard">
      <div className="dashboard-container">
        {/* Header with Time Range Selector */}
        <div className="dashboard-header">
          <h2 style={{ color: '#1a2f5a', margin: 0 }}>📊 Warehouse Operations Dashboard</h2>
          <div className="header-controls">
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="time-range-select"
            >
              <option value="1h">Last Hour</option>
              <option value="6h">Last 6 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
            <select 
              value={selectedMetric} 
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="metric-select"
            >
              <option value="throughput">Throughput</option>
              <option value="cycle-time">Cycle Time</option>
              <option value="utilization">Utilization</option>
              <option value="efficiency">Efficiency</option>
            </select>
          </div>
        </div>

        {/* KPI Summary Row */}
        <div className="kpi-row">
          <KPICard 
            title="Inbound Throughput" 
            value={data.inbound?.length || 0} 
            unit="shipments/hr"
            trend={'+12%'}
            trendUp={true}
            icon="📥"
            color="#00d4ff"
          />
          <KPICard 
            title="Warehouse Utilization" 
            value={Math.min(100, Math.round((data.warehouse?.length || 0) / 20))} 
            unit="%"
            trend={'+3%'}
            trendUp={true}
            icon="🏢"
            color="#ffd700"
          />
          <KPICard 
            title="Outbound Throughput" 
            value={data.outbound?.length || 0} 
            unit="shipments/hr"
            trend='-2%'
            trendUp={false}
            icon="🚚"
            color="#ff6b6b"
          />
          <KPICard 
            title="Avg Cycle Time" 
            value={calculateAvgCycleTime(data)} 
            unit="min"
            trend='-5 min'
            trendUp={true}
            icon="⏱️"
            color="#9c27b0"
          />
          <KPICard 
            title="Order Accuracy" 
            value="99.2" 
            unit="%"
            trend="+0.1%"
            trendUp={true}
            icon="✅"
            color="#00ff00"
          />
          <KPICard 
            title="Active Alerts" 
            value={calculateAlerts(data)} 
            unit="items"
            trend={calculateAlerts(data) > 0 ? '⚠️' : '✓'}
            trendUp={calculateAlerts(data) === 0}
            icon="⚠️"
            color="#ff9800"
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="dashboard-grid">
          <InboundSection inbound={data.inbound} />
          <WarehouseSection warehouse={data.warehouse} />
          <OutboundSection outbound={data.outbound} />
        </div>

        {/* Process Flow Diagram - Full Width */}
        <ProcessFlow data={data} />

        {/* Charts Row */}
        <div className="dashboard-grid" style={{ marginTop: '20px' }}>
          <ThroughputChart data={historicalData} timeRange={timeRange} />
          <BottleneckAnalysis data={data} />
        </div>

        {/* Cycle Metrics */}
        <CycleMetrics metrics={data.metrics} inbound={data.inbound} outbound={data.outbound} />

        {/* Detailed Views */}
        <div className="dashboard-grid" style={{ marginTop: '30px' }}>
          <InboundDetail inbound={data.inbound} />
          <OutboundDetail outbound={data.outbound} />
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, unit, trend, trendUp, icon, color }) {
  return (
    <div className="kpi-card" style={{ borderLeftColor: color }}>
      <div className="kpi-header">
        <span className="kpi-icon">{icon}</span>
        <span className="kpi-title">{title}</span>
      </div>
      <div className="kpi-value-container">
        <span className="kpi-value" style={{ color }}>{value}</span>
        <span className="kpi-unit">{unit}</span>
      </div>
      <div className={`kpi-trend ${trendUp ? 'positive' : 'negative'}`}>
        {trend}
      </div>
    </div>
  );
}

function InboundDetail({ inbound }) {
  const recentShipments = inbound.slice(-5).reverse();

  return (
    <div className="section inbound">
      <h2>📦 Recent Inbound Shipments</h2>
      <div className="items-list">
        {recentShipments.map((shipment) => (
          <div key={shipment.id} className="item-row">
            <div>
              <div className="item-sku">{shipment.truckId}</div>
              <div className="item-qty">{shipment.supplier}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="stat-label">{formatStageName(shipment.stage)}</div>
              <div className="item-qty">{shipment.itemCount} items</div>
            </div>
            <div className="stage-badge" style={{ backgroundColor: getStageColor(shipment.stage) }}>
              {formatStageName(shipment.stage)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OutboundDetail({ outbound }) {
  const recentShipments = outbound.slice(-5).reverse();

  return (
    <div className="section outbound">
      <h2>🚚 Recent Outbound Shipments</h2>
      <div className="items-list">
        {recentShipments.map((shipment) => (
          <div key={shipment.id} className="item-row">
            <div>
              <div className="item-sku">{shipment.orderId}</div>
              <div className="item-qty">{shipment.destination.name}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="stat-label">{formatStageName(shipment.stage)}</div>
              <div className="item-qty">${shipment.totalValue.toLocaleString()}</div>
            </div>
            <div className="stage-badge" style={{ backgroundColor: getStageColor(shipment.stage) }}>
              {formatStageName(shipment.stage)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatStageName(stage) {
  return stage
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}

function getStageColor(stage) {
  const colors = {
    'TRUCK_WAITING': '#ff6b6b',
    'MATERIAL_INWARDING': '#ffd700',
    'QUALITY_CHECK': '#00d4ff',
    'WAREHOUSE_ENTRY': '#00ff00',
    'INVOICE_CREATION': '#888888',
    'PICKING': '#ffd700',
    'PACKING': '#00d4ff',
    'SHIPMENT_GENERATION': '#9c27b0',
    'IN_TRANSIT': '#ff9800',
    'DELIVERY': '#00ff00',
  };
  return colors[stage] || '#888888';
}

function calculateAvgCycleTime(data) {
  if (!data?.inbound || !data?.outbound) return 0;
  const inboundTimes = data.inbound
    .filter(s => s.timeline?.warehouseEntry && s.timeline?.truckWaiting)
    .map(s => (new Date(s.timeline.warehouseEntry) - new Date(s.timeline.truckWaiting)) / 60000);
  const outboundTimes = data.outbound
    .filter(s => s.timeline?.delivery && s.timeline?.invoiceCreation)
    .map(s => (new Date(s.timeline.delivery) - new Date(s.timeline.invoiceCreation)) / 60000);
  const allTimes = [...inboundTimes, ...outboundTimes];
  return allTimes.length > 0 ? Math.round(allTimes.reduce((a, b) => a + b, 0) / allTimes.length) : 0;
}

function calculateAlerts(data) {
  let alerts = 0;
  if (data?.warehouse) {
    alerts += data.warehouse.filter(item => item.quantity > 100).length;
  }
  if (data?.inbound) {
    alerts += data.inbound.filter(s => s.stage === 'TRUCK_WAITING' && 
      (Date.now() - new Date(s.timeline?.truckWaiting || 0)) > 300000).length;
  }
  return alerts;
}

function generateHistoricalData(data, timeRange) {
  const points = timeRange === '1h' ? 20 : timeRange === '6h' ? 24 : timeRange === '24h' ? 24 : 30;
  const now = Date.now();
  const intervals = {
    '1h': 3 * 60 * 1000,
    '6h': 15 * 60 * 1000,
    '24h': 60 * 60 * 1000,
    '7d': 24 * 60 * 60 * 1000,
  };
  const interval = intervals[timeRange] / points;

  const baseInbound = data?.inbound?.length || 5;
  const baseOutbound = data?.outbound?.length || 3;
  const baseInventory = data?.warehouse?.length || 100;

  return Array.from({ length: points }, (_, i) => {
    const time = new Date(now - (points - i) * interval);
    const hour = time.getHours();
    const isPeak = (hour >= 8 && hour <= 10) || (hour >= 14 && hour <= 16) || (hour >= 20 && hour <= 22);
    const peakMultiplier = isPeak ? 1.5 : 1;
    const randomFactor = 0.8 + Math.random() * 0.4;

    return {
      time: timeRange === '7d' 
        ? time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
        : time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: time.getTime(),
      inbound: Math.max(0, Math.round(baseInbound * peakMultiplier * randomFactor + Math.sin(i * 0.5) * 2)),
      outbound: Math.max(0, Math.round(baseOutbound * peakMultiplier * randomFactor + Math.cos(i * 0.5) * 1.5)),
      netFlow: Math.round((baseInbound - baseOutbound) * peakMultiplier * randomFactor),
      cumulative: 0,
    };
  }).map((d, i, arr) => ({
    ...d,
    cumulative: i === 0 ? d.netFlow : arr[i - 1].cumulative + d.netFlow,
  }));
}

export default Dashboard;