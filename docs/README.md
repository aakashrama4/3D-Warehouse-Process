# Warehouse Operations Platform

A comprehensive end-to-end warehouse management system with real-time synthetic data simulation and live dashboards.

## 🎯 Platform Overview

The Warehouse Operations Platform provides complete visibility into your warehouse operations across three main domains:

### 1. **Inbound Operations** 📥
- Truck Waiting: Incoming trucks waiting for dock assignment
- Material Inwarding: Unloading and receiving materials
- Quality Check: Initial quality inspection of received goods
- Warehouse Entry: Materials entering the warehouse system

### 2. **Warehouse Operations** 🏢
- Real-time inventory tracking with location mapping
- Heatmap visualization of storage utilization
- Inventory status monitoring (Stored, Picking, Packed)
- Location-based item tracking (Aisle-Shelf-Bin format)

### 3. **Outbound Logistics** 🚚
- Invoice Creation: Order to invoice conversion
- Picking: Items selected from warehouse locations
- Packing: Items packed for shipment
- Quality Check: Final quality inspection before shipping
- Shipment Generation: Shipping label creation
- In Transit: Shipments in delivery
- Delivery: Final delivery to destination

## 📊 Key Features

- **Real-time Dashboard**: Live updates via WebSocket
- **End-to-End Cycle Time Tracking**: Complete visibility from inbound to outbound
- **Synthetic Data Generation**: Continuous, realistic warehouse operations
- **Process Flow Visualization**: 12-step warehouse operation pipeline
- **Inventory Heatmap**: Visual representation of storage utilization
- **Multi-destination Tracking**: Secondary warehouses and end customers
- **Performance Metrics**: Average cycle times, throughput, and inventory levels

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **WebSocket** for real-time updates
- **UUID** for unique identifiers
- **CORS** for cross-origin requests

### Frontend
- **React 18** for UI
- **CSS3** with responsive design
- **Real-time WebSocket communication**
- **Recharts** (optional for advanced visualizations)

## 📦 Project Structure

```
warehouse-operations-platform/
├── server/
│   ├── index.js              # Express server with WebSocket
│   ├── models.js             # Warehouse operation models
│   └── dataGenerator.js      # Synthetic data generator
├── client/
│   ├── public/
│   │   └── index.html        # React HTML template
│   └── src/
│       ├── index.js          # React entry point
│       ├── App.js            # Main App component
│       ├── App.css           # Global styles
│       └── components/
│           ├── Dashboard.js       # Main dashboard
│           ├── InboundSection.js  # Inbound operations
│           ├── WarehouseSection.js # Warehouse operations
│           ├── OutboundSection.js  # Outbound logistics
│           └── CycleMetrics.js    # End-to-end metrics
├── docs/
│   ├── README.md             # This file
│   ├── INSTALLATION.md       # Installation guide
│   └── API.md                # API documentation
└── package.json              # Root dependencies
```

## 🚀 Getting Started

### Prerequisites
- Node.js 14+ and npm
- Git

### Installation

1. **Clone/Navigate to the repository**
   ```bash
   cd "3D Warehouse Annimation"
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Install server dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

### Running the Application

#### Option 1: Run Both Server and Client Together
```bash
npm run dev
```
This starts:
- Backend server on `http://localhost:5000`
- Frontend on `http://localhost:3000`

#### Option 2: Run Separately

**Terminal 1 - Start Backend Server:**
```bash
npm run server
```

**Terminal 2 - Start Frontend:**
```bash
npm run client
```

#### Option 3: Production Build
```bash
npm run build
npm start
```

## 📡 API Endpoints

### Overview
- `GET /api/warehouse/overview` - Complete end-to-end view

### Inbound Operations
- `GET /api/inbound` - All inbound shipments
- `GET /api/inbound/:shipmentId` - Specific shipment

### Warehouse Inventory
- `GET /api/warehouse/inventory` - All inventory items
- `GET /api/warehouse/inventory/:itemId` - Specific item

### Outbound Operations
- `GET /api/outbound` - All outbound shipments
- `GET /api/outbound/:shipmentId` - Specific shipment

### Metrics & Simulation
- `GET /api/metrics` - Cycle time metrics
- `GET /api/simulation/stats` - Simulation statistics
- `GET /api/health` - Server health check

## 🔌 WebSocket Events

### Connection
```javascript
const ws = new WebSocket('ws://localhost:5000');
```

### Event Types
- `INITIAL_DATA` - Initial warehouse state on connection
- `UPDATE` - Real-time updates every 2 seconds

### Message Format
```json
{
  "type": "UPDATE",
  "data": {
    "inbound": [...],
    "warehouse": [...],
    "outbound": [...],
    "metrics": {...}
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## 📊 Dashboard Sections

### 1. Inbound Operations Card
- Total shipments count
- Stage breakdown (Truck Waiting → Warehouse Entry)
- Real-time updates

### 2. Warehouse Operations Card
- Total inventory items
- Storage heatmap (top 10 locations)
- Status breakdown
- Interactive location details

### 3. Outbound Logistics Card
- Total shipments count
- Total shipment value
- Destination type breakdown
- Processing pipeline status

### 4. Cycle Time Dashboard
- Average inbound cycle time
- Average outbound cycle time
- Total stored inventory
- Delivered shipments count
- Shipments in transit
- Total shipment value
- 12-step process flow visualization
- Key performance metrics

## 🔄 Synthetic Data Simulation

### How It Works
The data generator continuously creates realistic warehouse operations:

1. **New Shipments**: Generated every 5 seconds
   - Inbound shipments from suppliers
   - Outbound shipments to customers

2. **Stage Progression**: Each shipment moves through stages automatically
   - 2-5 seconds per stage
   - Realistic processing times

3. **Inventory Management**:
   - Items added to warehouse when inbound entry complete
   - Location assignment (Aisle-Shelf-Bin format)
   - Quantity tracking

### Adjusting Simulation Speed
In `server/dataGenerator.js`:
```javascript
// Change interval (default: 5000ms)
dataGenerator.startContinuousSimulation(5000); // milliseconds
```

## 📈 Data Models

### Inbound Shipment
```javascript
{
  id: string,
  stage: string, // TRUCK_WAITING, MATERIAL_INWARDING, etc.
  truckId: string,
  supplier: string,
  itemCount: number,
  weight: number,
  timeline: {
    truckWaiting: Date,
    materialInwarding: Date,
    qualityCheck: Date,
    warehouseEntry: Date
  }
}
```

### Warehouse Inventory Item
```javascript
{
  id: string,
  sku: string,
  quantity: number,
  location: string, // A-5-3 format
  status: string, // STORED, PICKING, PACKED
  receivedAt: Date,
  source: string // shipmentId
}
```

### Outbound Shipment
```javascript
{
  id: string,
  stage: string, // INVOICE_CREATION, PICKING, PACKING, etc.
  orderId: string,
  destination: {
    type: string, // SECONDARY_WAREHOUSE, END_CUSTOMER
    name: string,
    location: string
  },
  items: Array,
  totalValue: number,
  timeline: {
    invoiceCreation: Date,
    picking: Date,
    packing: Date,
    qualityCheck: Date,
    shipmentGeneration: Date,
    inTransit: Date,
    delivery: Date
  }
}
```

## 🎨 Dashboard Design

### Color Scheme
- **Inbound**: 🔵 Cyan (#00d4ff)
- **Warehouse**: 🟡 Gold (#ffd700)
- **Outbound**: 🔴 Red (#ff6b6b)
- **Accent**: 🟣 Purple (#9c27b0)

### Responsive Layout
- Desktop: Multi-column grid
- Tablet: 2-3 columns
- Mobile: Single column

## 🔧 Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:

**For Backend (port 5000):**
```bash
PORT=5001 npm run server
```

**For Frontend:**
```bash
PORT=3001 npm run client
```

### WebSocket Connection Failed
1. Ensure backend is running on port 5000
2. Check firewall settings
3. Verify WebSocket is not blocked by proxy

### No Data Appearing
1. Wait 5-10 seconds for initial data generation
2. Check browser console for errors
3. Verify server is running: `curl http://localhost:5000/api/health`

## 📚 Additional Documentation

- [Installation Guide](./INSTALLATION.md)
- [API Documentation](./API.md)

## 🤝 Architecture Overview

```
┌─────────────────────────────────────────┐
│        React Frontend (Port 3000)       │
│  ┌──────────────────────────────────┐   │
│  │  Dashboard Components            │   │
│  │  - Inbound Section               │   │
│  │  - Warehouse Section             │   │
│  │  - Outbound Section              │   │
│  │  - Cycle Metrics                 │   │
│  └──────────────────────────────────┘   │
└────────────────┬────────────────────────┘
                 │ WebSocket
                 │ (Real-time updates every 2s)
                 ▼
┌─────────────────────────────────────────┐
│    Express Server (Port 5000)           │
│  ┌──────────────────────────────────┐   │
│  │  API Routes                      │   │
│  │  - /api/inbound                  │   │
│  │  - /api/warehouse/inventory      │   │
│  │  - /api/outbound                 │   │
│  │  - /api/metrics                  │   │
│  └──────────────────────────────────┘   │
│  ┌──────────────────────────────────┐   │
│  │  WebSocket Server                │   │
│  │  - Broadcast updates             │   │
│  │  - Client management             │   │
│  └──────────────────────────────────┘   │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│    Data Generator                       │
│  ┌──────────────────────────────────┐   │
│  │  Inbound Simulation (5s interval)│   │
│  │  Outbound Simulation (5s interval)   │
│  │  Random Supplier Data            │   │
│  │  Location Assignment             │   │
│  │  Stage Progression               │   │
│  └──────────────────────────────────┘   │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│    In-Memory Data Store                 │
│  ┌──────────────────────────────────┐   │
│  │  Inbound Shipments Map           │   │
│  │  Warehouse Inventory Map         │   │
│  │  Outbound Shipments Map          │   │
│  └──────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## 📝 Example API Response

### GET /api/warehouse/overview
```json
{
  "success": true,
  "data": {
    "inbound": [
      {
        "id": "uuid-1",
        "stage": "WAREHOUSE_ENTRY",
        "truckId": "TRUCK-ABC123",
        "supplier": "Supplier ABC",
        "itemCount": 250,
        "timeline": {...}
      }
    ],
    "warehouse": [
      {
        "id": "uuid-2",
        "sku": "SKU-XYZ",
        "quantity": 50,
        "location": "A-5-3",
        "status": "STORED"
      }
    ],
    "outbound": [
      {
        "id": "uuid-3",
        "stage": "PICKING",
        "orderId": "ORD-DEF456",
        "destination": {
          "type": "END_CUSTOMER",
          "name": "Customer Location"
        }
      }
    ],
    "metrics": {...},
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
}
```

## 🎓 Learning Resources

### Understanding Warehouse Operations
- Inbound: Receiving → Quality Control → Storage
- Warehouse: Inventory Management → Picking → Packing
- Outbound: Order Processing → Shipping → Delivery

### Real-world Warehouse Metrics
- **Inbound Cycle Time**: 15-30 minutes average
- **Warehouse Dwell Time**: 1-7 days depending on product
- **Outbound Cycle Time**: 30-60 minutes average
- **Total Warehouse Throughput**: Hours to days

## 📞 Support

For issues, questions, or feature requests, please refer to the documentation or create an issue in the repository.

---

**Last Updated**: January 2024
**Version**: 1.0.0
