# Installation Guide

## System Requirements

- **Node.js**: v14.0 or higher
- **npm**: v6.0 or higher
- **OS**: Windows, macOS, or Linux
- **Browser**: Modern browser with WebSocket support (Chrome, Firefox, Safari, Edge)
- **RAM**: 512MB minimum
- **Disk Space**: 500MB for dependencies

## Step-by-Step Installation

### 1. Clone/Navigate to the Repository

```bash
# Navigate to your project directory
cd "3D Warehouse Annimation"
```

### 2. Install Root Dependencies

```bash
# Install main project dependencies
npm install
```

This installs:
- `express` - Web framework
- `ws` - WebSocket library
- `cors` - Cross-Origin Resource Sharing
- `uuid` - Unique identifier generation
- `dotenv` - Environment variable management
- `nodemon` - Auto-restart server (dev)
- `concurrently` - Run multiple processes (dev)

### 3. Install Server Dependencies

```bash
# Navigate to server directory
cd server

# Install server dependencies
npm install

# Return to root
cd ..
```

### 4. Install Client Dependencies

```bash
# Navigate to client directory
cd client

# Install React and dependencies
npm install

# Return to root
cd ..
```

## Configuration

### Environment Variables (Optional)

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Client Configuration (in client/.env)
REACT_APP_API_URL=http://localhost:5000
REACT_APP_WS_URL=ws://localhost:5000
```

### Server Configuration

The server automatically configures itself. Key settings:

- **Port**: 5000 (or process.env.PORT)
- **WebSocket**: Enabled on same port
- **CORS**: Enabled for all origins
- **Data Simulation**: Enabled on startup

### Client Configuration

The React client connects to:
- **API Base URL**: http://localhost:5000/api
- **WebSocket**: ws://localhost:5000

## Running the Application

### Option 1: Development Mode (Recommended)

Run both server and client with auto-reload:

```bash
# From root directory
npm run dev
```

This will:
- Start Express server on `http://localhost:5000`
- Start React dev server on `http://localhost:3000`
- Enable hot-reload for code changes
- Auto-restart server on file changes

Access the dashboard at: `http://localhost:3000`

### Option 2: Separate Terminals

**Terminal 1 - Backend Server:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

### Option 3: Production Mode

```bash
# Build React application
npm run build

# Start server (serves built React app)
npm start
```

Access the application at: `http://localhost:5000`

## Verification

### Verify Installation

1. **Check Node.js Version**
   ```bash
   node --version  # Should be v14.0+
   npm --version   # Should be v6.0+
   ```

2. **Test Server**
   ```bash
   curl http://localhost:5000/api/health
   ```
   
   Expected response:
   ```json
   {
     "success": true,
     "status": "Server is running",
     "timestamp": "2024-01-01T12:00:00.000Z"
   }
   ```

3. **Test Frontend**
   - Open `http://localhost:3000` in browser
   - Should see the warehouse dashboard
   - Connection status should show "Connected"

4. **Test WebSocket**
   In browser console:
   ```javascript
   ws = new WebSocket('ws://localhost:5000');
   ws.onopen = () => console.log('Connected');
   ws.onmessage = (e) => console.log(JSON.parse(e.data));
   ```

## Troubleshooting

### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Use different port
PORT=5001 npm run server
```

Or kill the process using the port:

**macOS/Linux**:
```bash
lsof -ti:5000 | xargs kill -9
```

**Windows**:
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### npm install Fails

**Error**: `npm ERR! code ERESOLVE`

**Solution**:
```bash
# Use legacy dependency resolution
npm install --legacy-peer-deps
```

### React App Not Building

**Error**: `Out of memory` or build timeout

**Solution**:
```bash
# Increase Node.js memory
NODE_OPTIONS=--max_old_space_size=4096 npm run build
```

### WebSocket Connection Fails

**Error**: WebSocket handshake fails in console

**Causes**:
- Server not running
- Port 5000 not accessible
- Firewall blocking connection

**Solution**:
1. Verify server is running: `curl http://localhost:5000/api/health`
2. Check firewall settings
3. Verify WebSocket URL: `ws://localhost:5000` (not http://)

### No Data Appearing

**Causes**:
- Initial data generation delay
- WebSocket not connected
- Server not simulating data

**Solution**:
1. Wait 5-10 seconds for data generation
2. Check browser console for errors
3. Check server console for startup messages
4. Refresh browser page

### Dependencies Not Installing

**Error**: `npm ERR! 404 Not Found`

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Update npm
npm install -g npm@latest

# Try install again
npm install
```

## Performance Optimization

### Server Performance

**Increase data generation frequency** (in `server/dataGenerator.js`):
```javascript
// More frequent updates (shorter interval = more shipments)
dataGenerator.startContinuousSimulation(3000); // 3 seconds
```

**Reduce broadcast frequency** (in `server/index.js`):
```javascript
// Less frequent updates to clients (reduce network load)
}, 3000); // Instead of 2000
```

### Client Performance

**Disable animations** for better performance:
- Remove `@keyframes pulse` animations in `client/src/App.css`

**Use production build**:
```bash
npm run build
npm start
```

## Deployment Considerations

### For Production

1. **Environment Variables**:
   ```env
   NODE_ENV=production
   PORT=8000
   ```

2. **Security**:
   - Use HTTPS/WSS
   - Implement authentication
   - Add rate limiting
   - Validate all inputs

3. **Scaling**:
   - Use database instead of in-memory storage
   - Implement Redis for real-time updates
   - Use load balancer for multiple server instances

4. **Monitoring**:
   - Log all requests and errors
   - Monitor CPU and memory usage
   - Set up alerts for failures

## Docker Deployment (Optional)

Create `Dockerfile` in root:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy server
COPY server ./server

# Copy client
COPY client ./client
WORKDIR /app/client
RUN npm install && npm run build

WORKDIR /app

# Expose port
EXPOSE 5000

# Start server
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t warehouse-ops .
docker run -p 5000:5000 warehouse-ops
```

## Uninstallation

To completely remove the application:

```bash
# Remove dependencies
rm -rf node_modules
rm -rf server/node_modules
rm -rf client/node_modules

# Remove lock files
rm -rf package-lock.json
rm -rf server/package-lock.json
rm -rf client/package-lock.json

# Remove build artifacts
rm -rf client/build

# Clean npm cache (optional)
npm cache clean --force
```

## Next Steps

1. Access the dashboard: `http://localhost:3000`
2. Explore real-time warehouse operations
3. Check API documentation: See `docs/API.md`
4. Review main README: See `docs/README.md`

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review error messages in console
3. Verify all prerequisites are installed
4. Try a fresh installation following this guide

---

**Last Updated**: January 2024
**Version**: 1.0.0
