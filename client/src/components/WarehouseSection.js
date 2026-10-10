import React, { useState } from 'react';

function WarehouseSection({ warehouse }) {
  const [expandedLocation, setExpandedLocation] = useState(null);

  const totalItems = warehouse.length;
  const locationBreakdown = warehouse.reduce((acc, item) => {
    acc[item.location] = (acc[item.location] || 0) + 1;
    return acc;
  }, {});

  const statusBreakdown = warehouse.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});

  // Get top 10 locations
  const topLocations = Object.entries(locationBreakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const getIntensityClass = (count) => {
    if (count === 0) return 'empty';
    if (count <= 5) return 'low';
    if (count <= 15) return 'medium';
    return 'high';
  };

  return (
    <div className="section warehouse">
      <h2>🏢 Warehouse Operations</h2>
      <div className="section-content">
        <div className="stat-card warehouse">
          <div>
            <div className="stat-label">Total Inventory Items</div>
            <div className="stat-value">{totalItems}</div>
          </div>
          <div style={{ fontSize: '40px' }}>📊</div>
        </div>

        <div className="stages-container">
          {Object.entries(statusBreakdown).map(([status, count]) => (
            <div key={status} className="stage-bar warehouse">
              <div className="stage-name">{status}</div>
              <div className="stage-count warehouse">{count}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '16px' }}>
          <div className="stat-label" style={{ marginBottom: '10px' }}>Storage Heatmap (Top Locations)</div>
          <div className="inventory-heatmap">
            {topLocations.map(([location, count]) => (
              <div
                key={location}
                className={`location-cell ${getIntensityClass(count)}`}
                onClick={() => setExpandedLocation(expandedLocation === location ? null : location)}
                title={`${location}: ${count} items`}
              >
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', lineHeight: '1.2' }}>{location}</div>
                  <div style={{ fontSize: '13px', fontWeight: '700' }}>{count}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {expandedLocation && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#fffacd', borderRadius: '6px' }}>
            <div className="stat-label">Items in {expandedLocation}</div>
            <div style={{ fontSize: '14px', color: '#ff9800', marginTop: '4px', fontWeight: '600' }}>
              {locationBreakdown[expandedLocation]} items stored
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default WarehouseSection;
