import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import Warehouse3D from './components/Warehouse3D';

function App() {
  const [connected, setConnected] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or '3d'

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:5001');

    ws.onopen = () => {
      console.log('Connected to WebSocket');
      setConnected(true);
      setLoading(false);
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'INITIAL_DATA' || message.type === 'UPDATE') {
        setData(message.data);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnected(false);
    };

    ws.onclose = () => {
      console.log('Disconnected from WebSocket');
      setConnected(false);
    };

    return () => {
      ws.close();
    };
  }, []);

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <h1>🏭 Warehouse Operations Platform</h1>
          <p>Connecting to server...</p>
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
          <span className={`status-dot ${connected ? 'connected' : 'disconnected'}`}></span>
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </header>

      {data ? (
        <div className="content-container">
          {activeTab === 'dashboard' && <Dashboard data={data} />}
          {activeTab === '3d' && <Warehouse3D data={data} />}
        </div>
      ) : (
        <div className="loading">Loading data...</div>
      )}
    </div>
  );
}

export default App;
