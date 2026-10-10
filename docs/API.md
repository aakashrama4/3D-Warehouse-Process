# API Documentation

## Base URL

```
http://localhost:5000/api
ws://localhost:5000 (WebSocket)
```

## Authentication

Currently, no authentication is required. In production, implement JWT or OAuth2.

## Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "data": {},
  "message": "Optional error message",
  "timestamp": "ISO 8601 timestamp"
}
```

## HTTP Status Codes

- `200 OK` - Successful request
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Endpoints

### 1. Health Check

Check if the server is running and operational.

**Request:**
```
GET /api/health
```

**Response:**
```json
{
  "success": true,
  "status": "Server is running",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**Use Case**: Verify server availability, monitoring/alerting

---

### 2. Warehouse Overview

Get complete end-to-end view of all warehouse operations.

**Request:**
```
GET /api/warehouse/overview
```

**Response:**
```json
{
  "success": true,
  "data": {
    "inbound": [...],
    "warehouse": [...],
    "outbound": [...],
    "metrics": {...}
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**Response Fields:**
- `inbound`: Array of inbound shipments
- `warehouse`: Array of warehouse inventory items
- `outbound`: Array of outbound shipments
- `metrics`: Aggregated metrics across all operations

**Use Case**: Dashboard initialization, complete overview

---

### 3. Inbound Operations

#### 3.1 Get All Inbound Shipments

**Request:**
```
GET /api/inbound
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "stage": "WAREHOUSE_ENTRY",
      "truckId": "TRUCK-ABC123",
      "supplier": "Supplier ABC",
      "itemCount": 250,
      "weight": 3500,
      "items": [],
      "timeline": {
        "truckWaiting": "2024-01-01T12:00:00.000Z",
        "materialInwarding": "2024-01-01T12:05:00.000Z",
        "qualityCheck": "2024-01-01T12:10:00.000Z",
        "warehouseEntry": "2024-01-01T12:15:00.000Z"
      },
      "status": "active",
      "createdAt": "2024-01-01T12:00:00.000Z"
    }
  ],
  "total": 45,
  "byStage": {
    "TRUCK_WAITING": 12,
    "MATERIAL_INWARDING": 8,
    "QUALITY_CHECK": 15,
    "WAREHOUSE_ENTRY": 10
  }
}
```

**Query Parameters:** None

**Use Case**: List all active inbound shipments, monitor inbound status

#### 3.2 Get Specific Inbound Shipment

**Request:**
```
GET /api/inbound/:shipmentId
```

**Parameters:**
- `:shipmentId` (string) - UUID of the inbound shipment

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "stage": "WAREHOUSE_ENTRY",
    "truckId": "TRUCK-ABC123",
    "supplier": "Supplier ABC",
    "itemCount": 250,
    "weight": 3500,
    ...
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Shipment not found"
}
```

**Use Case**: Get detailed information for a specific shipment

---

### 4. Warehouse Inventory

#### 4.1 Get All Inventory Items

**Request:**
```
GET /api/warehouse/inventory
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "item-uuid",
      "sku": "SKU-XYZ123",
      "quantity": 50,
      "location": "A-5-3",
      "status": "STORED",
      "receivedAt": "2024-01-01T12:00:00.000Z",
      "lastUpdated": "2024-01-01T12:00:00.000Z",
      "source": "shipment-uuid"
    }
  ],
  "total": 1250,
  "byLocation": {
    "A-1-1": 25,
    "A-1-2": 18,
    "A-2-1": 32,
    ...
  },
  "byStatus": {
    "STORED": 1150,
    "PICKING": 75,
    "PACKED": 25
  }
}
```

**Response Fields:**
- `total`: Total number of inventory items
- `byLocation`: Breakdown by warehouse location
- `byStatus`: Breakdown by item status

**Use Case**: Monitor warehouse inventory levels, location heatmap

#### 4.2 Get Specific Inventory Item

**Request:**
```
GET /api/warehouse/inventory/:itemId
```

**Parameters:**
- `:itemId` (string) - UUID of the inventory item

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "item-uuid",
    "sku": "SKU-XYZ123",
    "quantity": 50,
    "location": "A-5-3",
    "status": "STORED",
    ...
  }
}
```

**Use Case**: Track specific item location and status

---

### 5. Outbound Operations

#### 5.1 Get All Outbound Shipments

**Request:**
```
GET /api/outbound
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "outbound-uuid",
      "stage": "PACKING",
      "orderId": "ORD-ABC123",
      "destination": {
        "type": "END_CUSTOMER",
        "name": "Customer Location",
        "location": "CA"
      },
      "items": [
        {
          "sku": "SKU-XYZ",
          "quantity": 10,
          "description": "Electronics",
          "unitPrice": 250
        }
      ],
      "totalValue": 2500,
      "timeline": {
        "invoiceCreation": "2024-01-01T12:00:00.000Z",
        "picking": "2024-01-01T12:05:00.000Z",
        "packing": "2024-01-01T12:10:00.000Z",
        "qualityCheck": null,
        "shipmentGeneration": null,
        "inTransit": null,
        "delivery": null
      },
      "status": "active",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "packingDetails": {
        "packingTime": 45,
        "weight": 250,
        "dimensions": {
          "length": 50,
          "width": 40,
          "height": 30
        }
      },
      "shippingLabel": null,
      "estimatedDelivery": null
    }
  ],
  "total": 32,
  "byStage": {
    "INVOICE_CREATION": 5,
    "PICKING": 8,
    "PACKING": 12,
    "QUALITY_CHECK": 4,
    "SHIPMENT_GENERATION": 2,
    "IN_TRANSIT": 1,
    "DELIVERY": 0
  }
}
```

**Response Fields:**
- `total`: Total number of outbound shipments
- `byStage`: Breakdown by processing stage
- `packingDetails`: Physical dimensions and weight
- `shippingLabel`: Generated shipping label ID
- `estimatedDelivery`: Projected delivery date

**Use Case**: Monitor outbound shipments, track processing stages

#### 5.2 Get Specific Outbound Shipment

**Request:**
```
GET /api/outbound/:shipmentId
```

**Parameters:**
- `:shipmentId` (string) - UUID of the outbound shipment

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "outbound-uuid",
    "stage": "PACKING",
    ...
  }
}
```

**Use Case**: Get detailed tracking information for a specific order

---

### 6. Metrics & Analytics

#### 6.1 Get Cycle Metrics

Get comprehensive metrics including cycle times and throughput.

**Request:**
```
GET /api/metrics
```

**Response:**
```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-01T12:00:00.000Z",
    "inbound": {
      "totalShipments": 45,
      "byStage": {
        "TRUCK_WAITING": 12,
        "MATERIAL_INWARDING": 8,
        "QUALITY_CHECK": 15,
        "WAREHOUSE_ENTRY": 10
      },
      "averageCycleTime": 0
    },
    "warehouse": {
      "totalInventory": 1250,
      "byLocation": {
        "A-1-1": 25,
        "A-1-2": 18,
        ...
      }
    },
    "outbound": {
      "totalShipments": 32,
      "byStage": {
        "INVOICE_CREATION": 5,
        "PICKING": 8,
        ...
      },
      "averageCycleTime": 0
    }
  }
}
```

**Use Case**: KPI tracking, performance dashboards, business analytics

#### 6.2 Get Simulation Statistics

Get real-time simulation performance metrics.

**Request:**
```
GET /api/simulation/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "activeInboundSimulations": 5,
    "activeOutboundSimulations": 8,
    "totalInboundShipments": 45,
    "totalOutboundShipments": 32,
    "totalInventoryItems": 1250
  }
}
```

**Response Fields:**
- `activeInboundSimulations`: Currently processing inbound shipments
- `activeOutboundSimulations`: Currently processing outbound shipments
- `totalInboundShipments`: All-time inbound count
- `totalOutboundShipments`: All-time outbound count
- `totalInventoryItems`: Items in warehouse

**Use Case**: Monitor simulation health, capacity planning

---

## WebSocket API

### Connection

```javascript
const ws = new WebSocket('ws://localhost:5000');
```

### Message Types

#### INITIAL_DATA

Sent immediately upon connection with warehouse state.

```json
{
  "type": "INITIAL_DATA",
  "data": {
    "inbound": [...],
    "warehouse": [...],
    "outbound": [...],
    "metrics": {...}
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### UPDATE

Sent every 2 seconds with current warehouse state.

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

### Client Implementation

```javascript
const ws = new WebSocket('ws://localhost:5000');

ws.onopen = () => {
  console.log('Connected to warehouse server');
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  
  if (message.type === 'INITIAL_DATA') {
    console.log('Initial warehouse state:', message.data);
  } else if (message.type === 'UPDATE') {
    console.log('Updated warehouse state:', message.data);
  }
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected from warehouse server');
};
```

---

## Data Models

### Inbound Shipment Model

```javascript
{
  id: string (UUID),
  stage: string (TRUCK_WAITING|MATERIAL_INWARDING|QUALITY_CHECK|WAREHOUSE_ENTRY),
  truckId: string,
  supplier: string,
  itemCount: number,
  weight: number,
  items: Array,
  timeline: {
    truckWaiting: Date,
    materialInwarding: Date|null,
    qualityCheck: Date|null,
    warehouseEntry: Date|null
  },
  status: string (active|completed),
  createdAt: Date
}
```

### Warehouse Item Model

```javascript
{
  id: string (UUID),
  sku: string,
  quantity: number,
  location: string (format: A-5-3),
  status: string (STORED|PICKING|PACKED),
  receivedAt: Date,
  lastUpdated: Date,
  source: string (inbound shipmentId)
}
```

### Outbound Shipment Model

```javascript
{
  id: string (UUID),
  stage: string (INVOICE_CREATION|PICKING|PACKING|QUALITY_CHECK|SHIPMENT_GENERATION|IN_TRANSIT|DELIVERY),
  orderId: string,
  destination: {
    type: string (SECONDARY_WAREHOUSE|END_CUSTOMER),
    name: string,
    location: string
  },
  items: Array,
  totalValue: number,
  timeline: {
    invoiceCreation: Date,
    picking: Date|null,
    packing: Date|null,
    qualityCheck: Date|null,
    shipmentGeneration: Date|null,
    inTransit: Date|null,
    delivery: Date|null
  },
  status: string (active|completed),
  createdAt: Date,
  packingDetails: {
    packingTime: number,
    weight: number,
    dimensions: { length, width, height }
  }|null,
  shippingLabel: string|null,
  estimatedDelivery: Date|null
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. For production, implement rate limiting:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

---

## Error Handling

All errors return appropriate HTTP status codes with error details:

```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

Common Errors:
- `404 Not Found` - Resource doesn't exist
- `400 Bad Request` - Invalid parameters
- `500 Internal Server Error` - Server error

---

## Example Use Cases

### 1. Dashboard Real-time Updates

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:5000');

ws.onmessage = (event) => {
  const { data } = JSON.parse(event.data);
  
  // Update dashboard with new data
  updateInboundMetrics(data.inbound);
  updateWarehouseInventory(data.warehouse);
  updateOutboundMetrics(data.outbound);
};
```

### 2. Monitor Specific Shipment

```javascript
// Fetch specific inbound shipment
fetch('/api/inbound/shipment-id-123')
  .then(res => res.json())
  .then(data => {
    console.log('Shipment Status:', data.data.stage);
    console.log('Timeline:', data.data.timeline);
  });
```

### 3. Inventory Location Query

```javascript
// Get inventory and filter by location
fetch('/api/warehouse/inventory')
  .then(res => res.json())
  .then(data => {
    const locationA5 = data.data.filter(item => item.location.startsWith('A-5'));
    console.log('Items in Aisle A, Shelf 5:', locationA5);
  });
```

### 4. Order Tracking

```javascript
// Track outbound order progress
fetch('/api/outbound/order-id-456')
  .then(res => res.json())
  .then(data => {
    const shipment = data.data;
    console.log(`Order ${shipment.orderId} is in ${shipment.stage}`);
    console.log(`Estimated Delivery: ${shipment.estimatedDelivery}`);
  });
```

---

## Pagination (Future Enhancement)

For large datasets, implement pagination:

```
GET /api/inbound?page=1&limit=20
```

Response:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 450,
    "pages": 23
  }
}
```

---

## Filtering & Sorting (Future Enhancement)

```
GET /api/outbound?stage=PICKING&sort=createdAt&order=desc
```

---

**Last Updated**: January 2024
**Version**: 1.0.0
**API Version**: v1
