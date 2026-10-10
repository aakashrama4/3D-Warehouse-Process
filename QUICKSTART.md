# 🚀 Quick Start Guide

Get your warehouse operations platform running in 5 minutes!

## Prerequisites

- Node.js 14+ installed
- npm installed
- Terminal/Command Prompt

## 5-Minute Setup

### Step 1: Install Dependencies (2 minutes)

```bash
# Install all dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### Step 2: Start the Platform (1 minute)

```bash
# Start both server and client
npm run dev
```

You'll see:
```
🚀 Warehouse Operations Server running on port 5000
📊 WebSocket available at ws://localhost:5000
🔗 API available at http://localhost:5000/api
```

And in another terminal:
```
webpack compiled successfully
On Your Network: http://192.168.x.x:3000
```

### Step 3: Open Dashboard (1 minute)

1. Open browser to `http://localhost:3000`
2. Wait 5-10 seconds for data to load
3. You should see a live warehouse dashboard!

### Step 4: Explore (1 minute)

- 📥 **Inbound Section**: See trucks and materials entering
- 🏢 **Warehouse Section**: View storage locations and inventory
- 🚚 **Outbound Section**: Track orders being processed and shipped
- 📊 **Cycle Metrics**: See complete end-to-end timeline

---

## What You'll See

### Real-Time Data
- New shipments arrive every 5 seconds
- Items move through warehouse stages
- Live inventory updates
- End-to-end cycle times

### Dashboard Displays
- Inbound shipment stages (Truck → Warehouse Entry)
- Warehouse inventory heatmap
- Outbound processing pipeline
- Total shipment values and metrics

---

## Common Commands

```bash
# Start everything (recommended)
npm run dev

# Start just backend
npm run server

# Start just frontend
npm run client

# Build for production
npm run build

# Generate test data
npm run generate-data

# Run entire app
npm start
```

---

## Troubleshooting

### Port Already in Use?
```bash
# Use different port
PORT=5001 npm run server
```

### Dependencies Won't Install?
```bash
npm cache clean --force
npm install --legacy-peer-deps
```

### No Data Appearing?
1. Wait 10 seconds (first data generation takes time)
2. Check browser console (F12) for errors
3. Verify server running: `curl http://localhost:5000/api/health`

---

## Next Steps

1. **Explore the API**
   - Check [API Documentation](./docs/API.md)
   - Test endpoints with curl or Postman

2. **Understand the Data Model**
   - Review [Complete README](./docs/README.md)
   - Check warehouse operation stages

3. **Customize the Platform**
   - Modify simulation speed in `server/dataGenerator.js`
   - Customize dashboard in `client/src/components/`
   - Add your own suppliers and destinations

4. **Production Deployment**
   - See installation guide for docker setup
   - Set up database instead of in-memory storage
   - Implement authentication and authorization

---

## Directory Structure

```
warehouse-operations-platform/
├── server/              # Backend API & WebSocket
├── client/              # React frontend
├── docs/                # Documentation
└── package.json         # Main configuration
```

---

## Key Features

✅ Real-time synthetic data  
✅ Live WebSocket updates  
✅ Comprehensive dashboard  
✅ 12-step process visualization  
✅ Cycle time tracking  
✅ Inventory heatmap  
✅ RESTful API  
✅ Responsive design  

---

## Performance

- ⚡ Lightweight (~50MB with dependencies)
- 🚀 Real-time updates every 2 seconds
- 📊 Handles 100+ shipments simultaneously
- 💾 In-memory data (easily upgradeable to database)

---

## Documentation

- [Full README](./docs/README.md) - Complete platform documentation
- [Installation Guide](./docs/INSTALLATION.md) - Detailed setup instructions
- [API Documentation](./docs/API.md) - Complete API reference

---

## Need Help?

1. Check the troubleshooting section above
2. Review the full documentation in `/docs` folder
3. Check server and client console logs for errors
4. Verify all prerequisites are installed

---

**Happy warehouse managing! 🏭**
