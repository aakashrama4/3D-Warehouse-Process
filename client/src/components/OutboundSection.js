import React from 'react';

function OutboundSection({ outbound }) {
  const totalShipments = outbound.length;
  const stageBreakdown = outbound.reduce((acc, shipment) => {
    acc[shipment.stage] = (acc[shipment.stage] || 0) + 1;
    return acc;
  }, {});

  const destinationBreakdown = outbound.reduce((acc, shipment) => {
    acc[shipment.destination.type] = (acc[shipment.destination.type] || 0) + 1;
    return acc;
  }, {});

  const totalValue = outbound.reduce((sum, shipment) => sum + shipment.totalValue, 0);

  const stages = [
    'INVOICE_CREATION',
    'PICKING',
    'PACKING',
    'QUALITY_CHECK',
    'SHIPMENT_GENERATION',
    'IN_TRANSIT',
    'DELIVERY',
  ];

  return (
    <div className="section outbound">
      <h2>🚚 Outbound Logistics</h2>
      <div className="section-content">
        <div className="stat-card outbound">
          <div>
            <div className="stat-label">Total Outbound Shipments</div>
            <div className="stat-value">{totalShipments}</div>
          </div>
          <div style={{ fontSize: '40px' }}>🚀</div>
        </div>

        <div className="stat-card outbound" style={{ background: 'linear-gradient(135deg, #ffe0e6 0%, #ffb3c1 100%)' }}>
          <div>
            <div className="stat-label">Total Shipment Value</div>
            <div className="stat-value" style={{ color: '#ff6b6b' }}>
              ${(totalValue / 1000).toFixed(0)}K
            </div>
          </div>
        </div>

        <div style={{ marginTop: '12px' }}>
          <div className="stat-label" style={{ marginBottom: '8px' }}>Destination Types</div>
          <div className="stages-container">
            {Object.entries(destinationBreakdown).map(([type, count]) => (
              <div key={type} className="stage-bar outbound">
                <div className="stage-name">{type.replace('_', ' ')}</div>
                <div className="stage-count outbound">{count}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '12px' }}>
          <div className="stat-label" style={{ marginBottom: '8px' }}>Processing Pipeline</div>
          <div className="stages-container">
            {stages.map((stage) => (
              <div key={stage} className="stage-bar outbound" style={{ fontSize: '11px' }}>
                <div className="stage-name" style={{ fontSize: '10px', minWidth: '100px' }}>
                  {formatStageName(stage)}
                </div>
                <div className="stage-count outbound" style={{ fontSize: '12px' }}>
                  {stageBreakdown[stage] || 0}
                </div>
              </div>
            ))}
          </div>
        </div>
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

export default OutboundSection;
