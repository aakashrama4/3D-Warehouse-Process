import React, { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import Warehouse3D from './components/Warehouse3D';

// WebSocket URL is configurable via REACT_APP_WS_URL; defaults to the server's default port (5000)
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';
const CONNECT_TIMEOUT_MS = 8000;
const MAX_RECONNECT_DELAY_MS = 10000;
const FAST_RETRY_ATTEMPTS = 5;

function App() {
  // status: 'connecting' (first attempt) | 'reconnecting' (retrying) | 'connected'
  const [status, setStatus] = useState('connecting');
  const [attempts, setAttempts] = useState(0);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or '3d'
  const [retryKey, setRetryKey] = useState(0);
  const hasDataRef = useRef(false);

  useEffect(() => {
    let ws = null;
    let connectTimer = null;
    let reconnectTimer = null;
    let attemptCount = 0;
    let unmounted = false;

    const scheduleReconnect = () => {
      if (unmounted) return;
      attemptCount += 1;
      setAttempts(attemptCount);
      setStatus('reconnecting');
      // Exponential backoff for the first few attempts, then a steady retry
      // so a server started later is picked up automatically.
      const delay =
        attemptCount <= FAST_RETRY_ATTEMPTS
          ? Math.min(1000 * 2 ** (attemptCount - 1), MAX_RECONNECT_DELAY_MS)
          : MAX_RECONNECT_DELAY_MS;
      reconnectTimer = setTimeout(connect, delay);
    };

    const connect = () => {
      if (unmounted) return;
      setStatus(attemptCount === 0 ? 'connecting' : 'reconnecting');

      ws = new WebSocket(WS_URL);

      // If the socket cannot open in time, abort so a retry can happen
      connectTimer = setTimeout(() => {
        if (ws && ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      }, CONNECT_TIMEOUT_MS);

      ws.onopen = () => {
        clearTimeout(connectTimer);
        attemptCount = 0;
        setAttempts(0);
        setStatus('connected');
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'INITIAL_DATA' || message.type === 'UPDATE') {
            hasDataRef.current = true;
            setData(message.data);
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = () => {
        // onclose always follows an error; reconnection is handled there
      };

      ws.onclose = () => {
        clearTimeout(connectTimer);
        if (unmounted) return;
        scheduleReconnect();
      };
    };

    connect();

    return () => {
      unmounted = true;
      clearTimeout(connectTimer);
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [retryKey]);

  const handleRetry = useCallback(() => {
    hasDataRef.current = false;
    setData(null);
    setAttempts(0);
    setRetryKey((k) => k + 1);
  }, []);

  const isConnected = status === 'connected';
  const hasData = hasDataRef.current && data !== null;
  // After several failed attempts, surface actionable error messaging
  const showError = !isConnected && attempts >= FAST_RETRY_ATTEMPTS;

  // Until we have ever received data, block on the connecting screen.
  // Once data exists, keep rendering the UI and just flag reconnects in the header.
  if (!isConnected && !hasData) {
    return (
      <div className="app-container">
        <div className="loading">
          <h1>🏭 Warehouse Operations Platform</h1>
          <div className="loading-spinner" aria-hidden="true" />
          {!showError && status === 'connecting' && <p>Connecting to server...</p>}
          {!showError && status === 'reconnecting' && (
            <>
              <p>Connection lost. Reconnecting to server...</p>
              <p className="loading-hint">Retry attempt {attempts}</p>
            </>
          )}
          {showError && (
            <>
              <p className="loading-error">Unable to reach the warehouse server.</p>
              <p className="loading-hint">
                Make sure the backend is running (<code>npm start</code>) and listening at{' '}
                <code>{WS_URL}</code>. If the server picked a different port, set{' '}
                <code>REACT_APP_WS_URL</code> to match it.
              </p>
              <p className="loading-hint">Retrying in the background...</p>
            </>
          )}
          <button type="button" className="retry-button" onClick={handleRetry}>
            {showError ? 'Retry Now' : 'Reconnect'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🏭 Warehouse Operations Platform</h1>
        <div className="tab-buttons">
          <button
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 2D Dashboard
          </button>
          <button
            className={`tab-btn ${activeTab === '3d' ? 'active' : ''}`}
            onClick={() => setActiveTab('3d')}
          >
            🎮 3D Warehouse
          </button>
        </div>
        <div className="connection-status">
          <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
          {isConnected ? 'Connected' : 'Reconnecting...'}
        </div>
      </header>

      {data ? (
        <div className="content-container">
          {activeTab === 'dashboard' && <Dashboard data={data} />}
          {activeTab === '3d' && <Warehouse3D data={data} />}
        </div>
      ) : (
        <div className="loading">
          <div className="loading-spinner" aria-hidden="true" />
          <p>Loading data...</p>
        </div>
      )}
    </div>
  );
}

export default App;
