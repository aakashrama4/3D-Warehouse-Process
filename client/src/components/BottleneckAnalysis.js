import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function BottleneckAnalysis({ data }) {
  const [viewMode, setViewMode] = useState('stages'); // stages, heatmap, timeline

  const bottlenecks = useMemo(() => {
    if (!data) return [];
    
    const items = [];
    
    // Inbound bottlenecks
    const inboundStages = ['TRUCK_WAITING', 'MATERIAL_INWARDING', 'QUALITY_CHECK', 'WAREHOUSE_ENTRY'];
    inboundStages.forEach(stage => {
      const count = data.metrics?.inbound?.byStage?.[stage] || 0;
      const avgTime = getAvgStageTime(stage, 'inbound');
      const severity = calculateSeverity(count, avgTime, stage);
      if (count > 0 || severity > 0) {
        items.push({
          id: stage,
          name: formatStageName(stage),
          category: 'inbound',
          count,
          avgTime,
          severity,
          color: getStageColor(stage),
          description: getStageDescription(stage),
          recommendation: getRecommendation(stage, count, avgTime),
        });
      }
    });

    // Warehouse bottlenecks
    if (data.warehouse && data.warehouse.length > 0) {
      const utilization = Math.min(100, (data.warehouse.length / 2000) * 100);
      const hotLocations = getHotLocations(data.warehouse);
      items.push({
        id: 'WAREHOUSE_CAPACITY',
        name: 'Storage Capacity',
        category: 'warehouse',
        count: data.warehouse.length,
        avgTime: 0,
        severity: utilization > 80 ? 'critical' : utilization > 60 ? 'high' : 'low',
        color: '#ffd700',
        description: `${utilization}% capacity utilized`,
        recommendation: utilization > 80 ? 'Urgent: Expand storage or increase outbound' : 'Monitor capacity',
        hotLocations,
      });
    }

    // Outbound bottlenecks
    const outboundStages = ['INVOICE_CREATION', 'PICKING', 'PACKING', 'QUALITY_CHECK', 'SHIPMENT_GENERATION', 'IN_TRANSIT'];
    outboundStages.forEach(stage => {
      const count = data.metrics?.outbound?.byStage?.[stage] || 0;
      const avgTime = getAvgStageTime(stage, 'outbound');
      const severity = calculateSeverity(count, avgTime, stage);
      if (count > 0 || severity > 0) {
        items.push({
          id: stage,
          name: formatStageName(stage),
          category: 'outbound',
          count,
          avgTime,
          severity,
          color: getStageColor(stage),
          description: getStageDescription(stage),
          recommendation: getRecommendation(stage, count, avgTime),
        });
      }
    });

    return items.sort((a, b) => getSeverityValue(b.severity) - getSeverityValue(a.severity));
  }, [data]);

  const severityColors = {
    critical: '#f44336',
    high: '#ff9800',
    medium: '#ffd700',
    low: '#4caf50',
  };

  const categoryColors = {
    inbound: '#00d4ff',
    warehouse: '#ffd700',
    outbound: '#ff6b6b',
  };

  return (
    <div className="chart-card bottleneck-analysis">
      <div className="chart-header">
        <h3>🔍 Bottleneck Analysis</h3>
        <div className="view-tabs">
          <button className={viewMode === 'stages' ? 'active' : ''} onClick={() => setViewMode('stages')}>
            By Stage
          </button>
          <button className={viewMode === 'heatmap' ? 'active' : ''} onClick={() => setViewMode('heatmap')}>
            Heatmap
          </button>
          <button className={viewMode === 'timeline' ? 'active' : ''} onClick={() => setViewMode('timeline')}>
            Timeline
          </button>
        </div>
      </div>

      <div className="chart-container">
        {viewMode === 'stages' && (
          <BottleneckStageView bottlenecks={bottlenecks} severityColors={severityColors} categoryColors={categoryColors} />
        )}
        {viewMode === 'heatmap' && (
          <BottleneckHeatmapView bottlenecks={bottlenecks} data={data} severityColors={severityColors} />
        )}
        {viewMode === 'timeline' && (
          <BottleneckTimelineView bottlenecks={bottlenecks} data={data} severityColors={severityColors} />
        )}
      </div>

      {/* Top Bottlenecks Summary */}
      <div className="bottleneck-summary">
        <h4>⚠️ Top Priority Actions</h4>
        <div className="priority-list">
          {bottlenecks.filter(b => b.severity !== 'low').slice(0, 3).map((bottleneck, idx) => (
            <div key={bottleneck.id} className={`priority-item ${bottleneck.severity}`}>
              <span className="priority-rank">#{idx + 1}</span>
              <div className="priority-info">
                <div className="priority-name" style={{ borderLeftColor: bottleneck.color }}>
                  {bottleneck.name} <span className="priority-category">{bottleneck.category}</span>
                </div>
                <div className="priority-desc">{bottleneck.recommendation}</div>
              </div>
              <div className="priority-severity" style={{ background: severityColors[bottleneck.severity] }}>
                {bottleneck.severity.toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BottleneckStageView({ bottlenecks, severityColors, categoryColors }) {
  return (
    <div className="bottleneck-stage-view">
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={bottlenecks} layout="vertical" margin={{ top: 10, right: 30, left: 120, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" horizontal={false} />
          <XAxis 
            type="number" 
            tickLine={false} 
            axisLine={false}
            tick={{ fill: '#999', fontSize: 11 }}
            tickFormatter={val => val}
          />
          <YAxis 
            type="category" 
            dataKey="name" 
            width={120}
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#333', fontSize: 12, fontWeight: 500 }}
          />
          <Tooltip 
            contentStyle={{ background: '#1a2f5a', border: '1px solid #00d4ff', borderRadius: '8px', color: '#fff' }}
            formatter={(value, name) => {
              const labels = { count: 'Active Items', avgTime: 'Avg Time (min)', severity: 'Severity' };
              return [value, labels[name] || name];
            }}
          />
          <Legend />
          
          {/* Severity Bar */}
          <Bar 
            dataKey="severityValue" 
            name="Severity Index"
            fill="#e0e0e0"
            radius={[0, 4, 4, 0]}
            maxBarSize={30}
          >
            {bottlenecks.map((b, i) => (
              <Cell key={b.id} fill={severityColors[b.severity]} />
            ))}
          </Bar>
          
          {/* Count Bar */}
          <Bar 
            dataKey="count" 
            name="Active Count"
            fill={(props) => categoryColors[props.payload.category] || '#888'}
            radius={[0, 4, 4, 0]}
            maxBarSize={30}
          />
          
          {/* Avg Time Bar */}
          <Bar 
            dataKey="avgTime" 
            name="Avg Time (min)"
            fill="#9c27b0"
            radius={[0, 4, 4, 0]}
            maxBarSize={30}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Severity Legend */}
      <div className="severity-legend">
        {Object.entries(severityColors).map(([level, color]) => (
          <span key={level} className="legend-badge" style={{ background: color }}>
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </span>
        ))}
      </div>
    </div>
  );
}

function BottleneckHeatmapView({ bottlenecks, data, severityColors }) {
  const locationData = useMemo(() => {
    if (!data?.warehouse) return [];
    const locations = {};
    data.warehouse.forEach(item => {
      if (!locations[item.location]) {
        locations[item.location] = { count: 0, items: [], utilization: 0 };
      }
      locations[item.location].count += item.quantity;
      locations[item.location].items.push(item);
    });
    return Object.entries(locations)
      .map(([loc, data]) => ({
        location: loc,
        count: data.count,
        utilization: Math.min(100, (data.count / 50) * 100),
        severity: data.count > 40 ? 'critical' : data.count > 25 ? 'high' : data.count > 10 ? 'medium' : 'low',
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }, [data]);

  return (
    <div className="bottleneck-heatmap-view">
      <div className="heatmap-grid">
        {locationData.map((loc, idx) => (
          <div 
            key={loc.location}
            className={`heatmap-cell ${loc.severity}`}
            style={{ 
              background: severityColors[loc.severity],
              opacity: 0.5 + (loc.utilization / 100) * 0.5,
            }}
            title={`${loc.location}: ${loc.count} items (${loc.utilization.toFixed(0)}%)`}
          >
            <div className="cell-location">{loc.location}</div>
            <div className="cell-count">{loc.count}</div>
            <div className="cell-util">{loc.utilization.toFixed(0)}%</div>
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        {Object.entries(severityColors).map(([level, color]) => (
          <div key={level} className="legend-row">
            <span className="legend-color" style={{ background: color }}></span>
            <span>{level.charAt(0).toUpperCase() + level.slice(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BottleneckTimelineView({ bottlenecks, data, severityColors }) {
  const timelineData = useMemo(() => {
    // Generate timeline of bottleneck events
    const events = [];
    const now = Date.now();
    
    bottlenecks.forEach(b => {
      if (b.severity !== 'low') {
        events.push({
          time: now - Math.random() * 3600000,
          stage: b.name,
          category: b.category,
          severity: b.severity,
          count: b.count,
          type: 'bottleneck',
        });
      }
    });

    // Add resolution events
    bottlenecks.filter(b => b.severity === 'low').forEach(b => {
      events.push({
        time: now - Math.random() * 3600000,
        stage: b.name,
        category: b.category,
        severity: 'resolved',
        count: b.count,
        type: 'resolved',
      });
    });

    return events.sort((a, b) => b.time - a.time).slice(0, 15);
  }, [bottlenecks]);

  return (
    <div className="bottleneck-timeline-view">
      <div className="timeline-list">
        {timelineData.map((event, idx) => (
          <div key={idx} className={`timeline-event ${event.severity}`}>
            <div className="event-time">
              {new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="event-marker" style={{ background: event.severity === 'resolved' ? '#4caf50' : severityColors[event.severity] }} />
            <div className="event-content">
              <div className="event-stage">{event.stage}</div>
              <div className="event-meta">
                <span className="event-category">{event.category}</span>
                <span className="event-count">{event.count} items</span>
                <span className="event-severity">{event.severity === 'resolved' ? '✅ Resolved' : event.severity.toUpperCase()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Helper functions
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
    'WAREHOUSE_CAPACITY': '#ffd700',
  };
  return colors[stage] || '#888888';
}

function getAvgStageTime(stage, category) {
  const times = {
    inbound: { 'TRUCK_WAITING': 15, 'MATERIAL_INWARDING': 25, 'QUALITY_CHECK': 20, 'WAREHOUSE_ENTRY': 10 },
    outbound: { 'INVOICE_CREATION': 5, 'PICKING': 30, 'PACKING': 20, 'QUALITY_CHECK': 15, 'SHIPMENT_GENERATION': 10, 'IN_TRANSIT': 120 },
  };
  return times[category]?.[stage] || 0;
}

function calculateSeverity(count, avgTime, stage) {
  const threshold = { 'TRUCK_WAITING': 10, 'MATERIAL_INWARDING': 8, 'QUALITY_CHECK': 5, 'WAREHOUSE_ENTRY': 5, 'PICKING': 10, 'PACKING': 8, 'QUALITY_CHECK': 5, 'SHIPMENT_GENERATION': 3 };
  const t = threshold[stage] || 5;
  if (count > t * 3) return 'critical';
  if (count > t * 2) return 'high';
  if (count > t) return 'medium';
  return 'low';
}

function getSeverityValue(severity) {
  const values = { critical: 4, high: 3, medium: 2, low: 1, resolved: 0 };
  return values[severity] || 0;
}

function getStageDescription(stage) {
  const descriptions = {
    'TRUCK_WAITING': 'Trucks queued at entrance awaiting dock assignment',
    'MATERIAL_INWARDING': 'Active unloading operations at loading docks',
    'QUALITY_CHECK': 'Items undergoing inspection and verification',
    'WAREHOUSE_ENTRY': 'Items being placed into storage locations',
    'INVOICE_CREATION': 'Orders being converted to shipment records',
    'PICKING': 'Workers retrieving items from storage locations',
    'PACKING': 'Items being packed, labeled, and prepared for ship',
    'SHIPMENT_GENERATION': 'Shipping labels and documentation being created',
    'IN_TRANSIT': 'Shipments currently en route to destinations',
    'WAREHOUSE_CAPACITY': 'Overall storage utilization across all aisles',
  };
  return descriptions[stage] || 'Processing stage';
}

function getRecommendation(stage, count, avgTime) {
  const recommendations = {
    'TRUCK_WAITING': count > 10 ? 'Add more dock doors or stagger arrivals' : 'Normal queue',
    'MATERIAL_INWARDING': count > 8 ? 'Deploy additional forklifts' : 'Normal pace',
    'QUALITY_CHECK': count > 5 ? 'Add QC stations or streamline checks' : 'Normal',
    'WAREHOUSE_ENTRY': count > 5 ? 'Optimize put-away routes' : 'Normal',
    'INVOICE_CREATION': count > 3 ? 'Automate invoice generation' : 'Normal',
    'PICKING': count > 10 ? 'Optimize pick paths or add pickers' : 'Normal',
    'PACKING': count > 8 ? 'Add packing stations' : 'Normal',
    'SHIPMENT_GENERATION': count > 3 ? 'Batch label printing' : 'Normal',
    'IN_TRANSIT': 'Monitor carrier performance',
    'WAREHOUSE_CAPACITY': count > 1600 ? 'URGENT: Expansion needed' : count > 1200 ? 'Plan capacity increase' : 'Adequate capacity',
  };
  return recommendations[stage] || 'Monitor';
}

function getHotLocations(warehouse) {
  const locCounts = {};
  warehouse.forEach(item => {
    locCounts[item.location] = (locCounts[item.location] || 0) + item.quantity;
  });
  return Object.entries(locCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([loc, count]) => ({ location: loc, count }));
}

export default BottleneckAnalysis;