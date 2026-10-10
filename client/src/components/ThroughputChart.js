import React, { useMemo } from 'react';
import {
  Area, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ComposedChart
} from 'recharts';

function ThroughputChart({ data, timeRange }) {
  const chartData = useMemo(() => {
    // Generate time-series data based on current warehouse state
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
  }, [data, timeRange]);

  const colorInbound = '#00d4ff';
  const colorOutbound = '#ff6b6b';
  const colorNet = '#ffd700';

  return (
    <div className="chart-card throughput-chart">
      <div className="chart-header">
        <h3>📈 Throughput Analysis</h3>
        <div className="chart-legend">
          <span className="legend-item inbound">
            <span className="legend-dot" style={{ background: colorInbound }}></span> Inbound
          </span>
          <span className="legend-item outbound">
            <span className="legend-dot" style={{ background: colorOutbound }}></span> Outbound
          </span>
          <span className="legend-item net">
            <span className="legend-dot" style={{ background: colorNet }}></span> Net Flow
          </span>
        </div>
      </div>
      
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
            <defs>
              <linearGradient id="colorInbound" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colorInbound} stopOpacity={0.4} />
                <stop offset="95%" stopColor={colorInbound} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorOutbound" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colorOutbound} stopOpacity={0.4} />
                <stop offset="95%" stopColor={colorOutbound} stopOpacity={0} />
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#999" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#999' }}
              interval={timeRange === '1h' ? 2 : timeRange === '6h' ? 3 : 4}
            />
            <YAxis 
              stroke="#999" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#999' }}
              tickFormatter={val => val >= 1000 ? (val/1000).toFixed(1)+'k' : val}
            />
            <Tooltip 
              contentStyle={{ 
                background: '#1a2f5a', 
                border: '1px solid #00d4ff', 
                borderRadius: '8px',
                color: '#fff'
              }}
              labelStyle={{ color: '#00d4ff', fontWeight: 'bold' }}
              formatter={(value, name) => {
                const labels = { inbound: '📥 Inbound', outbound: '🚚 Outbound', netFlow: '📊 Net Flow', cumulative: '📈 Cumulative' };
                return [value, labels[name] || name];
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              formatter={(value) => {
                const labels = { inbound: '📥 Inbound', outbound: '🚚 Outbound', netFlow: '📊 Net Flow', cumulative: '📈 Cumulative' };
                return labels[value] || value;
              }}
            />
            
            {/* Inbound Area */}
            <Area
              type="monotone"
              dataKey="inbound"
              name="inbound"
              stroke={colorInbound}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorInbound)"
              dot={false}
              activeDot={{ r: 6, strokeWidth: 2, stroke: colorInbound }}
            />
            
            {/* Outbound Area */}
            <Area
              type="monotone"
              dataKey="outbound"
              name="outbound"
              stroke={colorOutbound}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorOutbound)"
              dot={false}
              activeDot={{ r: 6, strokeWidth: 2, stroke: colorOutbound }}
            />
            
            {/* Net Flow Line */}
            <Line
              type="monotone"
              dataKey="netFlow"
              name="netFlow"
              stroke={colorNet}
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={false}
              activeDot={{ r: 6, strokeWidth: 2, stroke: colorNet }}
            />
            
            {/* Cumulative Line */}
            <Line
              type="monotone"
              dataKey="cumulative"
              name="cumulative"
              stroke="#9c27b0"
              strokeWidth={2}
              dot={false}
              yAxisId="right"
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#9c27b0' }}
            />
            
            <YAxis 
              yAxisId="right" 
              orientation="right"
              stroke="#999" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#9c27b0' }}
              tickFormatter={val => val >= 1000 ? (val/1000).toFixed(1)+'k' : val}
              domain={['auto', 'auto']}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Key Insights */}
      <div className="chart-insights">
        <div className="insight-item">
          <span className="insight-label">Peak Inbound</span>
          <span className="insight-value">{Math.max(...chartData.map(d => d.inbound))} shipments</span>
        </div>
        <div className="insight-item">
          <span className="insight-label">Peak Outbound</span>
          <span className="insight-value">{Math.max(...chartData.map(d => d.outbound))} shipments</span>
        </div>
        <div className="insight-item">
          <span className="insight-label">Avg Net Flow</span>
          <span className="insight-value" style={{ color: chartData[chartData.length-1].cumulative >= 0 ? '#00ff00' : '#ff6b6b' }}>
            {Math.round(chartData.reduce((a, b) => a + b.netFlow, 0) / chartData.length)}/hr
          </span>
        </div>
        <div className="insight-item">
          <span className="insight-label">Inventory Trend</span>
          <span className="insight-value" style={{ color: chartData[chartData.length-1].cumulative > chartData[0].cumulative ? '#ff6b6b' : '#00ff00' }}>
            {chartData[chartData.length-1].cumulative > chartData[0].cumulative ? '📈 Building' : '📉 Draining'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default ThroughputChart;