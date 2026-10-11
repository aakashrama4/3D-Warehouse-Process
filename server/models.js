const { v4: uuidv4 } = require('uuid');

// Caps so the simulation cannot grow unbounded; the full dataset is
// broadcast over WebSocket every 2s, so keeping it small keeps the UI responsive.
const MAX_INBOUND_SHIPMENTS = 200;
const MAX_OUTBOUND_SHIPMENTS = 200;
const MAX_INVENTORY_ITEMS = 2000;

// Evict oldest entries (Maps preserve insertion order) when over capacity
function capMap(map, max) {
  while (map.size > max) {
    const oldestKey = map.keys().next().value;
    map.delete(oldestKey);
  }
}

class WarehouseOperation {
  constructor() {
    this.inboundShipments = new Map();
    this.warehouseInventory = new Map();
    this.outboundShipments = new Map();
    this.cycleMetrics = new Map();
  }

  // ===== INBOUND OPERATIONS =====
  
  createInboundShipment(data) {
    const shipmentId = uuidv4();
    const shipment = {
      id: shipmentId,
      stage: 'TRUCK_WAITING',
      truckId: `TRUCK-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      supplier: data.supplier || 'Supplier ABC',
      itemCount: data.itemCount || Math.floor(Math.random() * 500) + 100,
      weight: data.weight || Math.floor(Math.random() * 5000) + 1000,
      items: data.items || [],
      timeline: {
        truckWaiting: new Date(),
        materialInwarding: null,
        qualityCheck: null,
        warehouseEntry: null,
      },
      status: 'active',
      createdAt: new Date(),
    };
    this.inboundShipments.set(shipmentId, shipment);
    capMap(this.inboundShipments, MAX_INBOUND_SHIPMENTS);
    return shipment;
  }

  updateInboundStage(shipmentId, newStage) {
    const shipment = this.inboundShipments.get(shipmentId);
    if (!shipment) return null;

    shipment.stage = newStage;
    const stageKey = this.getTimelineKey(newStage);
    if (stageKey) {
      shipment.timeline[stageKey] = new Date();
    }
    return shipment;
  }

  getTimelineKey(stage) {
    const mapping = {
      'MATERIAL_INWARDING': 'materialInwarding',
      'QUALITY_CHECK': 'qualityCheck',
      'WAREHOUSE_ENTRY': 'warehouseEntry',
    };
    return mapping[stage];
  }

  // ===== WAREHOUSE OPERATIONS =====

  addToInventory(shipmentId, items) {
    const shipment = this.inboundShipments.get(shipmentId);
    if (!shipment) return null;

    items.forEach((item) => {
      const inventoryId = uuidv4();
      const inventoryItem = {
        id: inventoryId,
        sku: item.sku || `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        quantity: item.quantity || Math.floor(Math.random() * 100) + 1,
        location: item.location || this.assignLocation(),
        status: 'STORED',
        receivedAt: new Date(),
        lastUpdated: new Date(),
        source: shipmentId,
      };
      this.warehouseInventory.set(inventoryId, inventoryItem);
    });

    capMap(this.warehouseInventory, MAX_INVENTORY_ITEMS);

    return Array.from(this.warehouseInventory.values()).slice(-items.length);
  }

  assignLocation() {
    const aisles = ['A', 'B', 'C', 'D'];
    const aisle = aisles[Math.floor(Math.random() * aisles.length)];
    const shelf = Math.floor(Math.random() * 10) + 1;
    const bin = Math.floor(Math.random() * 5) + 1;
    return `${aisle}-${shelf}-${bin}`;
  }

  createPickList(orderId, items) {
    const pickListId = uuidv4();
    const pickList = {
      id: pickListId,
      orderId,
      items: items.map((item) => ({
        ...item,
        picked: false,
        pickedAt: null,
        location: this.findInventoryLocation(item.sku),
      })),
      status: 'PENDING',
      assignedTo: `Picker-${Math.floor(Math.random() * 20) + 1}`,
      createdAt: new Date(),
      completedAt: null,
    };
    return pickList;
  }

  findInventoryLocation(sku) {
    for (const item of this.warehouseInventory.values()) {
      if (item.sku === sku && item.status === 'STORED') {
        return item.location;
      }
    }
    return 'UNKNOWN';
  }

  updatePickListItem(pickListId, itemIndex, pickList) {
    if (!pickList.items[itemIndex]) return null;
    pickList.items[itemIndex].picked = true;
    pickList.items[itemIndex].pickedAt = new Date();

    if (pickList.items.every((item) => item.picked)) {
      pickList.status = 'COMPLETED';
      pickList.completedAt = new Date();
    }
    return pickList;
  }

  // ===== OUTBOUND OPERATIONS =====

  createOutboundShipment(data) {
    const shipmentId = uuidv4();
    const shipment = {
      id: shipmentId,
      stage: 'INVOICE_CREATION',
      orderId: data.orderId || `ORD-${uuidv4().substr(0, 8).toUpperCase()}`,
      destination: data.destination || this.generateDestination(),
      items: data.items || [],
      totalValue: data.totalValue || Math.floor(Math.random() * 50000) + 5000,
      timeline: {
        invoiceCreation: new Date(),
        picking: null,
        packing: null,
        qualityCheck: null,
        shipmentGeneration: null,
        inTransit: null,
        delivery: null,
      },
      status: 'active',
      createdAt: new Date(),
      packingDetails: null,
      shippingLabel: null,
      estimatedDelivery: null,
    };
    this.outboundShipments.set(shipmentId, shipment);
    capMap(this.outboundShipments, MAX_OUTBOUND_SHIPMENTS);
    return shipment;
  }

  generateDestination() {
    const destinations = [
      { type: 'SECONDARY_WAREHOUSE', name: 'Warehouse Seattle', location: 'WA' },
      { type: 'SECONDARY_WAREHOUSE', name: 'Warehouse Chicago', location: 'IL' },
      { type: 'END_CUSTOMER', name: 'Customer Location', location: 'Various' },
      { type: 'SECONDARY_WAREHOUSE', name: 'Warehouse Miami', location: 'FL' },
    ];
    return destinations[Math.floor(Math.random() * destinations.length)];
  }

  updateOutboundStage(shipmentId, newStage) {
    const shipment = this.outboundShipments.get(shipmentId);
    if (!shipment) return null;

    shipment.stage = newStage;
    const stageKey = this.getOutboundTimelineKey(newStage);
    if (stageKey) {
      shipment.timeline[stageKey] = new Date();
    }

    if (newStage === 'PACKING') {
      shipment.packingDetails = {
        packingTime: Math.floor(Math.random() * 60) + 10,
        weight: Math.floor(Math.random() * 500) + 50,
        dimensions: { length: Math.random() * 100, width: Math.random() * 100, height: Math.random() * 100 },
      };
    }

    if (newStage === 'SHIPMENT_GENERATION') {
      shipment.shippingLabel = `LABEL-${uuidv4().substr(0, 12).toUpperCase()}`;
      const daysToDeliver = shipment.destination.type === 'SECONDARY_WAREHOUSE' ? 3 : 5;
      shipment.estimatedDelivery = new Date(Date.now() + daysToDeliver * 24 * 60 * 60 * 1000);
    }

    return shipment;
  }

  getOutboundTimelineKey(stage) {
    const mapping = {
      'PICKING': 'picking',
      'PACKING': 'packing',
      'QUALITY_CHECK': 'qualityCheck',
      'SHIPMENT_GENERATION': 'shipmentGeneration',
      'IN_TRANSIT': 'inTransit',
      'DELIVERY': 'delivery',
    };
    return mapping[stage];
  }

  // ===== METRICS & REPORTING =====

  calculateCycleMetrics() {
    const metrics = {
      timestamp: new Date(),
      inbound: {
        totalShipments: this.inboundShipments.size,
        byStage: {},
        averageCycleTime: 0,
      },
      warehouse: {
        totalInventory: this.warehouseInventory.size,
        byLocation: {},
      },
      outbound: {
        totalShipments: this.outboundShipments.size,
        byStage: {},
        averageCycleTime: 0,
      },
    };

    // Inbound metrics
    for (const shipment of this.inboundShipments.values()) {
      metrics.inbound.byStage[shipment.stage] = (metrics.inbound.byStage[shipment.stage] || 0) + 1;
    }

    // Warehouse metrics
    for (const item of this.warehouseInventory.values()) {
      metrics.warehouse.byLocation[item.location] = (metrics.warehouse.byLocation[item.location] || 0) + 1;
    }

    // Outbound metrics
    for (const shipment of this.outboundShipments.values()) {
      metrics.outbound.byStage[shipment.stage] = (metrics.outbound.byStage[shipment.stage] || 0) + 1;
    }

    return metrics;
  }

  getEndToEndView() {
    return {
      inbound: Array.from(this.inboundShipments.values()),
      warehouse: Array.from(this.warehouseInventory.values()),
      outbound: Array.from(this.outboundShipments.values()),
      metrics: this.calculateCycleMetrics(),
      timestamp: new Date(),
    };
  }
}

module.exports = WarehouseOperation;
