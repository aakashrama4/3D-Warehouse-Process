const WarehouseOperation = require('./models');

class DataGenerator {
  constructor() {
    this.warehouse = new WarehouseOperation();
    this.simulations = new Map();
    this.inboundSimulationIds = [];
    this.outboundSimulationIds = [];
  }

  // Inbound simulation - moves shipments through stages
  startInboundSimulation() {
    const shipment = this.warehouse.createInboundShipment({
      supplier: this.getRandomSupplier(),
      itemCount: Math.floor(Math.random() * 500) + 100,
    });

    const simulationId = `inbound-${shipment.id}`;
    this.inboundSimulationIds.push(simulationId);

    const stages = ['TRUCK_WAITING', 'MATERIAL_INWARDING', 'QUALITY_CHECK', 'WAREHOUSE_ENTRY'];
    let currentStageIndex = 0;

    const moveToNextStage = () => {
      if (currentStageIndex < stages.length) {
        const stage = stages[currentStageIndex];
        this.warehouse.updateInboundStage(shipment.id, stage);

        if (stage === 'WAREHOUSE_ENTRY') {
          // Add items to inventory when entering warehouse
          const items = this.generateItems(shipment.itemCount);
          this.warehouse.addToInventory(shipment.id, items);
        }

        currentStageIndex++;
        const delay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds per stage
        setTimeout(moveToNextStage, delay);
      } else {
        this.inboundSimulationIds = this.inboundSimulationIds.filter((id) => id !== simulationId);
      }
    };

    moveToNextStage();
    return shipment;
  }

  // Outbound simulation - moves shipments through stages
  startOutboundSimulation() {
    const shipment = this.warehouse.createOutboundShipment({
      destination: this.warehouse.generateDestination(),
      items: this.generateItems(Math.floor(Math.random() * 20) + 1),
    });

    const simulationId = `outbound-${shipment.id}`;
    this.outboundSimulationIds.push(simulationId);

    const stages = ['INVOICE_CREATION', 'PICKING', 'PACKING', 'QUALITY_CHECK', 'SHIPMENT_GENERATION', 'IN_TRANSIT', 'DELIVERY'];
    let currentStageIndex = 0;

    const moveToNextStage = () => {
      if (currentStageIndex < stages.length) {
        const stage = stages[currentStageIndex];
        this.warehouse.updateOutboundStage(shipment.id, stage);
        currentStageIndex++;

        const delay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds per stage
        setTimeout(moveToNextStage, delay);
      } else {
        this.outboundSimulationIds = this.outboundSimulationIds.filter((id) => id !== simulationId);
      }
    };

    moveToNextStage();
    return shipment;
  }

  generateItems(count) {
    const items = [];
    for (let i = 0; i < count; i++) {
      items.push({
        sku: `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        quantity: Math.floor(Math.random() * 50) + 1,
        description: this.getRandomProduct(),
        unitPrice: Math.floor(Math.random() * 500) + 10,
      });
    }
    return items;
  }

  getRandomSupplier() {
    const suppliers = ['Supplier ABC', 'Global Logistics Inc', 'Prime Distribution', 'Express Imports', 'Tech Warehouse Co'];
    return suppliers[Math.floor(Math.random() * suppliers.length)];
  }

  getRandomProduct() {
    const products = [
      'Electronics', 'Clothing', 'Books', 'Home Appliances', 'Furniture',
      'Sports Equipment', 'Cosmetics', 'Tools', 'Toys', 'Kitchen Items',
    ];
    return products[Math.floor(Math.random() * products.length)];
  }

  // Start continuous simulation
  startContinuousSimulation(interval = 5000) {
    setInterval(() => {
      this.startInboundSimulation();
    }, interval);

    setInterval(() => {
      this.startOutboundSimulation();
    }, interval + 2000);
  }

  getWarehouse() {
    return this.warehouse;
  }

  getSimulationStats() {
    return {
      activeInboundSimulations: this.inboundSimulationIds.length,
      activeOutboundSimulations: this.outboundSimulationIds.length,
      totalInboundShipments: this.warehouse.inboundShipments.size,
      totalOutboundShipments: this.warehouse.outboundShipments.size,
      totalInventoryItems: this.warehouse.warehouseInventory.size,
    };
  }
}

// Initialize and start simulation
if (require.main === module) {
  const generator = new DataGenerator();
  generator.startContinuousSimulation(5000);

  // Log stats every 10 seconds
  setInterval(() => {
    console.log('=== Warehouse Simulation Stats ===');
    console.log(JSON.stringify(generator.getSimulationStats(), null, 2));
    console.log('=====================================');
  }, 10000);
}

module.exports = DataGenerator;
