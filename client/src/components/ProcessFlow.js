import React, { useState, useMemo } from 'react';

function ProcessFlow({ data }) {
  const [highlightedStage, setHighlightedStage] = useState(null);
  const [viewMode, setViewMode] = useState('horizontal'); // horizontal, vertical, compact

  const stages = useMemo(() => {
    if (!data) return [];
    
    const inboundStages = [
      { id: 'TRUCK_WAITING', name: 'Truck Waiting', icon: '🚛', category: 'inbound', color: '#ff6b6b', 
        count: data.metrics?.inbound?.byStage?.['TRUCK_WAITING'] || 0,
        avgTime: 15, description: 'Trucks awaiting dock assignment' },
      { id: 'MATERIAL_INWARDING', name: 'Material Inwarding', icon: '📦', category: 'inbound', color: '#ffd700',
        count: data.metrics?.inbound?.byStage?.['MATERIAL_INWARDING'] || 0,
        avgTime: 25, description: 'Unloading and initial sorting' },
      { id: 'QUALITY_CHECK', name: 'Quality Check', icon: '🔍', category: 'inbound', color: '#00d4ff',
        count: data.metrics?.inbound?.byStage?.['QUALITY_CHECK'] || 0,
        avgTime: 20, description: 'Inspection and verification' },
      { id: 'WAREHOUSE_ENTRY', name: 'Warehouse Entry', icon: '🏢', category: 'inbound', color: '#00ff00',
        count: data.metrics?.inbound?.byStage?.['WAREHOUSE_ENTRY'] || 0,
        avgTime: 10, description: 'Items stored in assigned locations' },
    ];

    const warehouseStage = {
      id: 'WAREHOUSE_STORAGE', name: 'Storage', icon: '📊', category: 'warehouse', color: '#ffd700',
      count: data.metrics?.warehouse?.totalInventory || 0,
      avgTime: 0, description: 'Inventory stored across aisles A-D'
    };

    const outboundStages = [
      { id: 'INVOICE_CREATION', name: 'Invoice Creation', icon: '📄', category: 'outbound', color: '#888888',
        count: data.metrics?.outbound?.byStage?.['INVOICE_CREATION'] || 0,
        avgTime: 5, description: 'Order converted to shipment' },
      { id: 'PICKING', name: 'Picking', icon: '👁️', category: 'outbound', color: '#ffd700',
        count: data.metrics?.outbound?.byStage?.['PICKING'] || 0,
        avgTime: 30, description: 'Items retrieved from storage' },
      { id: 'PACKING', name: 'Packing', icon: '📦', category: 'outbound', color: '#00d4ff',
        count: data.metrics?.outbound?.byStage?.['PACKING'] || 0,
        avgTime: 20, description: 'Items packed and labeled' },
      { id: 'QUALITY_CHECK_OUT', name: 'Quality Check', icon: '✅', category: 'outbound', color: '#9c27b0',
        count: data.metrics?.outbound?.byStage?.['QUALITY_CHECK'] || 0,
        avgTime: 15, description: 'Final verification before ship' },
      { id: 'SHIPMENT_GENERATION', name: 'Shipment Gen', icon: '🏷️', category: 'outbound', color: '#ff9800',
        count: data.metrics?.outbound?.byStage?.['SHIPMENT_GENERATION'] || 0,
        avgTime: 10, description: 'Labels and documentation created' },
      { id: 'IN_TRANSIT', name: 'In Transit', icon: '🚚', category: 'outbound', color: '#ff9800',
        count: data.metrics?.outbound?.byStage?.['IN_TRANSIT'] || 0,
        avgTime: 0, description: 'Shipments en route to destination' },
      { id: 'DELIVERY', name: 'Delivered', icon: '🎯', category: 'outbound', color: '#00ff00',
        count: data.metrics?.outbound?.byStage?.['DELIVERY'] || 0,
        avgTime: 0, description: 'Successfully delivered' },
    ];

    return [...inboundStages, warehouseStage, ...outboundStages];
  }, [data]);

  const categoryLabels = {
    inbound: '📥 INBOUND OPERATIONS',
    warehouse: '🏢 WAREHOUSE OPERATIONS',
    outbound: '🚚 OUTBOUND LOGISTICS',
  };

  return (
    <div className="process-flow-section">
      <div className="process-flow-header">
        <h3>🔄 End-to-End Process Flow</h3>
        <div className="flow-controls">
          <button 
            className={viewMode === 'horizontal' ? 'active' : ''}
            onClick={() => setViewMode('horizontal')}
          >
            Horizontal
          </button>
          <button 
            className={viewMode === 'vertical' ? 'active' : ''}
            onClick={() => setViewMode('vertical')}
          >
            Vertical
          </button>
          <button 
            className={viewMode === 'compact' ? 'active' : ''}
            onClick={() => setViewMode('compact')}
          >
            Compact
          </button>
        </div>
      </div>

      <div className={`process-flow-container ${viewMode}`}>
        {/* Category Headers */}
        <div className="category-bands">
          <div className="category-band inbound" style={{ width: '30%' }}>
            <span>{categoryLabels.inbound}</span>
          </div>
          <div className="category-band warehouse" style={{ width: '10%' }}>
            <span>{categoryLabels.warehouse}</span>
          </div>
          <div className="category-band outbound" style={{ width: '60%' }}>
            <span>{categoryLabels.outbound}</span>
          </div>
        </div>

        {/* Flow Visualization */}
        <div className="flow-visualization">
          {/* Animated Flow Lines Background */}
          <FlowBackground stages={stages} highlightedStage={highlightedStage} viewMode={viewMode} />
          
          {/* Stage Nodes */}
          <div className="stage-nodes">
            {stages.map((stage, index) => (
              <StageNode
                key={stage.id}
                stage={stage}
                index={index}
                total={stages.length}
                isHighlighted={highlightedStage === stage.id}
                onMouseEnter={() => setHighlightedStage(stage.id)}
                onMouseLeave={() => setHighlightedStage(null)}
                viewMode={viewMode}
              />
            ))}
          </div>

          {/* Connecting Arrows */}
          <div className="flow-arrows">
            {stages.slice(0, -1).map((stage, index) => (
              <FlowArrow
                key={stage.id}
                fromStage={stage}
                toStage={stages[index + 1]}
                index={index}
                highlighted={highlightedStage === stage.id || highlightedStage === stages[index + 1].id}
                viewMode={viewMode}
              />
            ))}
          </div>
        </div>

        {/* Stage Detail Panel */}
        {highlightedStage && (
          <StageDetailPanel 
            stage={stages.find(s => s.id === highlightedStage)} 
            onClose={() => setHighlightedStage(null)}
          />
        )}

        {/* Summary Metrics */}
        <div className="flow-summary">
          <FlowSummary data={data} />
        </div>
      </div>
    </div>
  );
}

function FlowBackground({ stages, highlightedStage, viewMode }) {
  const inboundStages = stages.filter(s => s.category === 'inbound');
  const warehouseStage = stages.find(s => s.category === 'warehouse');
  const outboundStages = stages.filter(s => s.category === 'outbound');

  return (
    <div className="flow-background">
      {/* Inbound Flow Path */}
      <svg className="flow-path" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker id="arrowhead-inbound" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#00d4ff" />
          </marker>
          <marker id="arrowhead-outbound" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#ff6b6b" />
          </marker>
        </defs>
        
        {/* Inbound path */}
        <path 
          d="M 5 50 L 15 50 L 25 30 L 25 70" 
          stroke="#00d4ff" 
          strokeWidth="3" 
          fill="none" 
          strokeDasharray="10,5"
          marker-end="url(#arrowhead-inbound)"
          opacity={highlightedStage && stages.find(s => s.id === highlightedStage)?.category === 'inbound' ? 1 : 0.5}
        />
        
        {/* Warehouse to Outbound */}
        <path 
          d="M 35 50 L 45 50" 
          stroke="#ffd700" 
          strokeWidth="4" 
          fill="none" 
          opacity={0.6}
        />
        
        {/* Outbound path */}
        <path 
          d="M 50 50 L 60 50 L 70 30 L 80 50 L 90 50 L 95 30" 
          stroke="#ff6b6b" 
          strokeWidth="3" 
          fill="none" 
          strokeDasharray="10,5"
          marker-end="url(#arrowhead-outbound)"
          opacity={highlightedStage && stages.find(s => s.id === highlightedStage)?.category === 'outbound' ? 1 : 0.5}
        />
      </svg>
    </div>
  );
}

function StageNode({ stage, index, total, isHighlighted, onMouseEnter, onMouseLeave, viewMode }) {
  
  const basePositions = viewMode === 'horizontal' ? {
    inbound: { left: `${5 + (index % 4) * 6.5}%`, top: '50%' },
    warehouse: { left: '32%', top: '50%' },
    outbound: { left: `${42 + (index - 5) * 7.5}%`, top: '50%' },
  } : viewMode === 'vertical' ? {
    inbound: { left: '50%', top: `${10 + (index % 4) * 18}%` },
    warehouse: { left: '50%', top: '50%' },
    outbound: { left: '50%', top: `${58 + (index - 5) * 5}%` },
  } : {
    inbound: { left: `${5 + (index % 4) * 6.5}%`, top: '30%' },
    warehouse: { left: '32%', top: '30%' },
    outbound: { left: `${42 + (index - 5) * 7.5}%`, top: '30%' },
  };

  const pos = basePositions[stage.category] || { left: '50%', top: '50%' };
  const pulse = isHighlighted ? 'pulse' : '';

  return (
    <div 
      className={`stage-node ${stage.category} ${isHighlighted ? 'highlighted' : ''} ${pulse}`}
      style={{ 
        left: pos.left, 
        top: pos.top,
        transform: viewMode !== 'horizontal' ? 'translate(-50%, -50%)' : 'translate(-50%, -50%)',
        borderColor: stage.color,
        boxShadow: isHighlighted ? `0 0 30px ${stage.color}, 0 0 60px ${stage.color}` : undefined,
        zIndex: isHighlighted ? 10 : 1,
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="node-inner">
        <div className="node-icon" style={{ background: stage.color }}>{stage.icon}</div>
        <div className="node-info">
          <div className="node-name">{stage.name}</div>
          <div className="node-count">{stage.count} active</div>
        </div>
        {stage.avgTime > 0 && (
          <div className="node-time" style={{ color: stage.color }}>
            ⏱ {stage.avgTime}min
          </div>
        )}
        <div className="node-progress-ring" style={{ '--progress-color': stage.color }}>
          <svg viewBox="0 0 36 36">
            <circle 
              cx="18" cy="18" r="15.5"
              fill="none" 
              stroke="rgba(255,255,255,0.1)" 
              strokeWidth="3"
            />
            <circle 
              cx="18" cy="18" r="15.5"
              fill="none" 
              stroke={`var(--progress-color)`} 
              strokeWidth="3"
              strokeDasharray={`${Math.min(100, stage.count * 10)} 100`}
              strokeLinecap="round"
              transform="rotate(-90 18 18)"
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          </svg>
        </div>
      </div>
      {isHighlighted && (
        <div className="node-tooltip">
          <div className="tooltip-header" style={{ background: stage.color }}>
            {stage.icon} {stage.name}
          </div>
          <div className="tooltip-content">
            <p>{stage.description}</p>
            <div className="tooltip-stats">
              <span>Active: {stage.count}</span>
              {stage.avgTime > 0 && <span>Avg Time: {stage.avgTime}min</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FlowArrow({ fromStage, toStage, index, highlighted, viewMode }) {
  const colors = {
    inbound: '#00d4ff',
    warehouse: '#ffd700',
    outbound: '#ff6b6b',
  };
  
  const color = colors[fromStage.category] || '#888888';
  
  return (
    <div 
      className={`flow-arrow ${viewMode}`}
      style={{ 
        borderColor: color,
        opacity: highlighted ? 1 : 0.6,
        animation: highlighted ? 'arrowPulse 1s infinite' : 'none',
      }}
    >
      <div className="arrow-shaft" style={{ background: color }} />
      <div className="arrow-head" style={{ borderLeftColor: color }} />
      {fromStage.count > 0 || toStage.count > 0 ? (
        <div className="arrow-flow-count" style={{ color }}>
          {(fromStage.count + toStage.count) / 2} flow
        </div>
      ) : null}
    </div>
  );
}

function StageDetailPanel({ stage, onClose }) {
  return (
    <div className="stage-detail-panel">
      <div className="panel-header" style={{ background: stage.color }}>
        <h4>{stage.icon} {stage.name}</h4>
        <button onClick={onClose} className="close-btn">×</button>
      </div>
      <div className="panel-content">
        <p>{stage.description}</p>
        <div className="panel-metrics">
          <div className="panel-metric">
            <span className="metric-label">Active Count</span>
            <span className="metric-value">{stage.count}</span>
          </div>
          {stage.avgTime > 0 && (
            <div className="panel-metric">
              <span className="metric-label">Avg Process Time</span>
              <span className="metric-value">{stage.avgTime} min</span>
            </div>
          )}
          <div className="panel-metric">
            <span className="metric-label">Category</span>
            <span className="metric-value" style={{ textTransform: 'capitalize' }}>{stage.category}</span>
          </div>
        </div>
        <div className="panel-actions">
          <button className="action-btn primary">View Details</button>
          <button className="action-btn secondary">Set Alert</button>
        </div>
      </div>
    </div>
  );
}

function FlowSummary({ data }) {
  const totalInbound = data?.metrics?.inbound?.totalShipments || 0;
  const totalOutbound = data?.metrics?.outbound?.totalShipments || 0;
  const totalInventory = data?.metrics?.warehouse?.totalInventory || 0;
  const inboundCycle = data?.metrics?.inbound?.averageCycleTime || 0;
  const outboundCycle = data?.metrics?.outbound?.averageCycleTime || 0;

  return (
    <div className="flow-summary-grid">
      <div className="summary-card inbound">
        <div className="summary-icon">📥</div>
        <div className="summary-info">
          <span className="summary-label">Total Inbound</span>
          <span className="summary-value">{totalInbound}</span>
        </div>
        <div className="summary-detail">Avg Cycle: {inboundCycle}min</div>
      </div>
      <div className="summary-card warehouse">
        <div className="summary-icon">🏢</div>
        <div className="summary-info">
          <span className="summary-label">Inventory</span>
          <span className="summary-value">{totalInventory}</span>
        </div>
        <div className="summary-detail">Items Stored</div>
      </div>
      <div className="summary-card outbound">
        <div className="summary-icon">🚚</div>
        <div className="summary-info">
          <span className="summary-label">Total Outbound</span>
          <span className="summary-value">{totalOutbound}</span>
        </div>
        <div className="summary-detail">Avg Cycle: {outboundCycle}min</div>
      </div>
      <div className="summary-card efficiency">
        <div className="summary-icon">⚡</div>
        <div className="summary-info">
          <span className="summary-label">Throughput Ratio</span>
          <span className="summary-value">{totalOutbound > 0 ? ((totalOutbound / Math.max(1, totalInbound)) * 100).toFixed(1) : 0}%</span>
        </div>
        <div className="summary-detail">Outbound/Inbound</div>
      </div>
    </div>
  );
}

export default ProcessFlow;