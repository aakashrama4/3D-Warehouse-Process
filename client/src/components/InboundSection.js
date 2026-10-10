import React from 'react';

function InboundSection({ inbound }) {
  const totalShipments = inbound.length;
  const stageBreakdown = inbound.reduce((acc, shipment) => {
    acc[shipment.stage] = (acc[shipment.stage] || 0) + 1;
    return acc;
  }, {});

  const stages = ['TRUCK_WAITING', 'MATERIAL_INWARDING', 'QUALITY_CHECK', 'WAREHOUSE_ENTRY'];

  return (
    <div className="section inbound">
      <h2>📥 Inbound Operations</h2>
      <div className="section-content">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Inbound Shipments</div>
            <div className="stat-value">{totalShipments}</div>
          </div>
          <div style={{ fontSize: '40px' }}>📦</div>
        </div>

        <div className="stages-container">
          {stages.map((stage) => (
            <div key={stage} className="stage-bar">
              <div className="stage-name">{formatStageName(stage)}</div>
              <div className="stage-count">{stageBreakdown[stage] || 0}</div>
            </div>
          ))}
        </div>

        {inbound.length > 0 && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#f0f8ff', borderRadius: '6px' }}>
            <div className="stat-label">Last Updated</div>
            <div style={{ fontSize: '12px', color: '#00d4ff', marginTop: '4px' }}>
              {new Date(inbound[inbound.length - 1].createdAt).toLocaleTimeString()}
            </div>
          </div>
        )}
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

export default InboundSection;
