const express = require('express');
const WebSocket = require('ws');
const http = require('http');
const cors = require('cors');
const DataGenerator = require('./dataGenerator');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());

// Initialize data generator
const dataGenerator = new DataGenerator();
dataGenerator.startContinuousSimulation(5000);

// WebSocket connections tracking
const clients = new Set();

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('New WebSocket client connected');
  clients.add(ws);

  // Send initial data
  ws.send(
    JSON.stringify({
      type: 'INITIAL_DATA',
      data: dataGenerator.getWarehouse().getEndToEndView(),
      timestamp: new Date(),
    })
  );

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });
});

// Broadcast updates to all connected clients
function broadcastUpdate(type, data) {
  const message = JSON.stringify({
    type,
    data,
    timestamp: new Date(),
  });

  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Periodically send updates to all clients
setInterval(() => {
  const view = dataGenerator.getWarehouse().getEndToEndView();
  broadcastUpdate('UPDATE', view);
}, 2000);

// ===== API ENDPOINTS =====

// Get complete end-to-end view
app.get('/api/warehouse/overview', (req, res) => {
  const view = dataGenerator.getWarehouse().getEndToEndView();
  res.json({
    success: true,
    data: view,
    timestamp: new Date(),
  });
});

// Get inbound operations
app.get('/api/inbound', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const inbound = Array.from(warehouse.inboundShipments.values());
  res.json({
    success: true,
    data: inbound,
    total: inbound.length,
    byStage: inbound.reduce((acc, shipment) => {
      acc[shipment.stage] = (acc[shipment.stage] || 0) + 1;
      return acc;
    }, {}),
  });
});

// Get specific inbound shipment
app.get('/api/inbound/:shipmentId', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const shipment = warehouse.inboundShipments.get(req.params.shipmentId);
  if (!shipment) {
    return res.status(404).json({ success: false, message: 'Shipment not found' });
  }
  res.json({
    success: true,
    data: shipment,
  });
});

// Get warehouse inventory
app.get('/api/warehouse/inventory', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const inventory = Array.from(warehouse.warehouseInventory.values());
  const byLocation = inventory.reduce((acc, item) => {
    acc[item.location] = (acc[item.location] || 0) + 1;
    return acc;
  }, {});
  const byStatus = inventory.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});

  res.json({
    success: true,
    data: inventory,
    total: inventory.length,
    byLocation,
    byStatus,
  });
});

// Get specific inventory item
app.get('/api/warehouse/inventory/:itemId', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const item = warehouse.warehouseInventory.get(req.params.itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }
  res.json({
    success: true,
    data: item,
  });
});

// Get outbound operations
app.get('/api/outbound', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const outbound = Array.from(warehouse.outboundShipments.values());
  res.json({
    success: true,
    data: outbound,
    total: outbound.length,
    byStage: outbound.reduce((acc, shipment) => {
      acc[shipment.stage] = (acc[shipment.stage] || 0) + 1;
      return acc;
    }, {}),
  });
});

// Get specific outbound shipment
app.get('/api/outbound/:shipmentId', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const shipment = warehouse.outboundShipments.get(req.params.shipmentId);
  if (!shipment) {
    return res.status(404).json({ success: false, message: 'Shipment not found' });
  }
  res.json({
    success: true,
    data: shipment,
  });
});

// Get cycle metrics
app.get('/api/metrics', (req, res) => {
  const warehouse = dataGenerator.getWarehouse();
  const metrics = warehouse.calculateCycleMetrics();
  res.json({
    success: true,
    data: metrics,
  });
});

// Get simulation statistics
app.get('/api/simulation/stats', (req, res) => {
  const stats = dataGenerator.getSimulationStats();
  res.json({
    success: true,
    data: stats,
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'Server is running',
    timestamp: new Date(),
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
// A failed listen() leaves its 'listening' callback registered, so a later
// successful bind can fire stale callbacks that report the wrong port. The port
// is therefore read from server.address() after the real bind, and duplicate
// EADDRINUSE responses are collapsed into a single forward step.
const REQUESTED_PORT = process.env.PORT || 5000;
const MAX_PORT_ATTEMPTS = 10;
let currentPort = REQUESTED_PORT;
let attemptsLeft = MAX_PORT_ATTEMPTS;
let settled = false;

// ws re-emits the HTTP server's 'error' event on the WebSocketServer instance
// (see ws/lib/websocket-server.js), so a single handler on `wss` covers
// EADDRINUSE for both. Registering on both would double-fire.
wss.on('error', (err) => {
  if (settled) return;
  if (err && err.code === 'EADDRINUSE' && attemptsLeft > 0) {
    console.warn(`⚠️  Port ${currentPort} is already in use (macOS AirPlay Receiver often occupies 5000).`);
    console.warn(`    Retrying on port ${currentPort + 1}...`);
    currentPort += 1;
    attemptsLeft -= 1;
    server.listen(currentPort);
  } else {
    settled = true;
    console.error(`Failed to start server on port ${currentPort}:`, err.message);
    process.exit(1);
  }
});

server.on('listening', () => {
  if (settled) return;
  settled = true;
  const boundPort = server.address().port;

  console.log(`🚀 Warehouse Operations Server running on port ${boundPort}`);
  console.log(`📊 WebSocket available at ws://localhost:${boundPort}`);
  console.log(`🔗 API available at http://localhost:${boundPort}/api`);
  if (boundPort !== REQUESTED_PORT) {
    console.warn(`⚠️  Requested port ${REQUESTED_PORT} was busy. Point the client at this port with:`);
    console.warn(`    REACT_APP_WS_URL=ws://localhost:${boundPort} npm run client`);
  }
});

server.listen(REQUESTED_PORT);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
