import React from 'react';

function CycleMetrics({ metrics, inbound, outbound }) {
  // Calculate average cycle times
  const calculateAverageCycleTime = (shipments, timelineKey) => {
    if (shipments.length === 0) return 0;

    const completedShipments = shipments.filter(
      (s) => s.timeline[timelineKey] && (s.timeline.warehouseEntry || s.timeline.delivery)
    );

    if (completedShipments.length === 0) return 0;

    const totalTime = completedShipments.reduce((sum, shipment) => {
      const startTime = shipment.timeline[Object.keys(shipment.timeline)[0]];
      const endTime = shipment.timeline[timelineKey];
      return sum + (new Date(endTime) - new Date(startTime));
    }, 0);

    return Math.round(totalTime / completedShipments.length / 1000 / 60); // Convert to minutes
  };

  // Get end-to-end cycle time for a shipment
  const getShipmentCycleTime = (shipment, isOutbound = false) => {
    if (isOutbound) {
      const start = new Date(shipment.timeline.invoiceCreation);
      const end = shipment.timeline.delivery ? new Date(shipment.timeline.delivery) : new Date();
      return Math.round((end - start) / 1000 / 60); // Minutes
    } else {
      const start = new Date(shipment.timeline.truckWaiting);
      const end = shipment.timeline.warehouseEntry ? new Date(shipment.timeline.warehouseEntry) : new Date();
      return Math.round((end - start) / 1000 / 60); // Minutes
    }
  };

  const inboundCycleTimes = inbound.map((s) => getShipmentCycleTime(s, false));
  const outboundCycleTimes = outbound.map((s) => getShipmentCycleTime(s, true));

  const avgInboundTime = inboundCycleTimes.length > 0 ? Math.round(inboundCycleTimes.reduce((a, b) => a + b) / inboundCycleTimes.length) : 0;
  const avgOutboundTime = outboundCycleTimes.length > 0 ? Math.round(outboundCycleTimes.reduce((a, b) => a + b) / outboundCycleTimes.length) : 0;

  // Summary statistics
  const totalValue = outbound.reduce((sum, s) => sum + s.totalValue, 0);
  const deliveredCount = outbound.filter((s) => s.stage === 'DELIVERY').length;
  const inTransitCount = outbound.filter((s) => s.stage === 'IN_TRANSIT').length;

  return (
    <div className="cycle-metrics full-width">
      <h2>📊 End-to-End Cycle Time Dashboard</h2>

      <div className="cycle-timeline">
        <div className="timeline-item" style={{ borderLeft: '3px solid #00d4ff' }}>
          <div className="timeline-label">Avg Inbound Cycle</div>
          <div className="timeline-value" style={{ color: '#00d4ff' }}>
            {avgInboundTime}
          </div>
          <div className="stat-detail">minutes</div>
        </div>

        <div className="timeline-item" style={{ borderLeft: '3px solid #ffd700' }}>
          <div className="timeline-label">Warehouse Inventory</div>
          <div className="timeline-value" style={{ color: '#ffd700' }}>
            {metrics.warehouse.totalInventory}
          </div>
          <div className="stat-detail">items stored</div>
        </div>

        <div className="timeline-item" style={{ borderLeft: '3px solid #ff6b6b' }}>
          <div className="timeline-label">Avg Outbound Cycle</div>
          <div className="timeline-value" style={{ color: '#ff6b6b' }}>
            {avgOutboundTime}
          </div>
          <div className="stat-detail">minutes</div>
        </div>

        <div className="timeline-item" style={{ borderLeft: '3px solid #00ff00' }}>
          <div className="timeline-label">Delivered</div>
          <div className="timeline-value" style={{ color: '#00ff00' }}>
            {deliveredCount}
          </div>
          <div className="stat-detail">shipments</div>
        </div>

        <div className="timeline-item" style={{ borderLeft: '3px solid #ff9800' }}>
          <div className="timeline-label">In Transit</div>
          <div className="timeline-value" style={{ color: '#ff9800' }}>
            {inTransitCount}
          </div>
          <div className="stat-detail">shipments</div>
        </div>

        <div className="timeline-item" style={{ borderLeft: '3px solid #9c27b0' }}>
          <div className="timeline-label">Total Value</div>
          <div className="timeline-value" style={{ color: '#9c27b0' }}>
            ${(totalValue / 1000).toFixed(0)}K
          </div>
          <div className="stat-detail">in shipments</div>
        </div>
      </div>

      {/* Process Flow */}
      <div style={{ marginTop: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
        <h3 style={{ marginBottom: '15px', color: '#1a2f5a', fontSize: '16px' }}>Warehouse Process Flow</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
          {/* Inbound Process */}
          <ProcessStep number="1" title="Truck Waiting" count={metrics.inbound.byStage['TRUCK_WAITING'] || 0} color="#00d4ff" />
          <ProcessStep number="2" title="Material Inwarding" count={metrics.inbound.byStage['MATERIAL_INWARDING'] || 0} color="#00d4ff" />
          <ProcessStep number="3" title="Quality Check" count={metrics.inbound.byStage['QUALITY_CHECK'] || 0} color="#00d4ff" />
          <ProcessStep number="4" title="Warehouse Entry" count={metrics.inbound.byStage['WAREHOUSE_ENTRY'] || 0} color="#00d4ff" />

          {/* Warehouse Process */}
          <ProcessStep number="5" title="Stored" count={metrics.warehouse.totalInventory} color="#ffd700" />

          {/* Outbound Process */}
          <ProcessStep number="6" title="Invoice" count={metrics.outbound.byStage['INVOICE_CREATION'] || 0} color="#ff6b6b" />
          <ProcessStep number="7" title="Picking" count={metrics.outbound.byStage['PICKING'] || 0} color="#ff6b6b" />
          <ProcessStep number="8" title="Packing" count={metrics.outbound.byStage['PACKING'] || 0} color="#ff6b6b" />
          <ProcessStep number="9" title="QC" count={metrics.outbound.byStage['QUALITY_CHECK'] || 0} color="#ff6b6b" />
          <ProcessStep number="10" title="Shipment Gen" count={metrics.outbound.byStage['SHIPMENT_GENERATION'] || 0} color="#ff6b6b" />
          <ProcessStep number="11" title="In Transit" count={metrics.outbound.byStage['IN_TRANSIT'] || 0} color="#ff9800" />
          <ProcessStep number="12" title="Delivery" count={metrics.outbound.byStage['DELIVERY'] || 0} color="#00ff00" />
        </div>
      </div>

      {/* Key Metrics */}
      <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
        <MetricBox label="Total Inbound Shipments" value={metrics.inbound.totalShipments} unit="shipments" />
        <MetricBox label="Total Warehouse Items" value={metrics.warehouse.totalInventory} unit="items" />
        <MetricBox label="Total Outbound Shipments" value={metrics.outbound.totalShipments} unit="shipments" />
        <MetricBox label="Throughput Time" value={`${avgInboundTime + avgOutboundTime}`} unit="minutes avg" />
      </div>
    </div>
  );
}

function ProcessStep({ number, title, count, color }) {
  return (
    <div
      style={{
        padding: '12px',
        background: 'white',
        borderRadius: '8px',
        border: `2px solid ${color}`,
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '20px', fontWeight: '700', color: color }}>{number}</div>
      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px', fontWeight: '600' }}>{title}</div>
      <div style={{ fontSize: '18px', fontWeight: '700', color: color, marginTop: '4px' }}>{count}</div>
    </div>
  );
}

function MetricBox({ label, value, unit }) {
  return (
    <div style={{ padding: '16px', background: 'white', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
      <div style={{ fontSize: '12px', color: '#999', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
        {label}
      </div>
      <div style={{ fontSize: '24px', fontWeight: '700', color: '#1a2f5a' }}>{value}</div>
      <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>{unit}</div>
    </div>
  );
}

export default CycleMetrics;
