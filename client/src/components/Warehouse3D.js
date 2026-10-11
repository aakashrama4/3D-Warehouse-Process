import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, Environment } from '@react-three/drei';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import Warehouse from './3D/Warehouse';
import InboundTruck from './3D/InboundTruck';
import OutboundTruck from './3D/OutboundTruck';
import FloatingItems from './3D/FloatingItems';
import Lights from './3D/Lights';

// Required once for RectAreaLight to have valid LTC textures in WebGLLights
// (UniformsLib.LTC_FLOAT_1/2 are undefined until initialized).
RectAreaLightUniformsLib.init();

function Warehouse3D({ data }) {
  const [cameraPosition, setCameraPosition] = useState([80, 60, 80]);
  const [selectedView, setSelectedView] = useState('overview'); // overview, inbound, warehouse, outbound

  // Update camera position based on selected view
  useEffect(() => {
    switch (selectedView) {
      case 'inbound':
        setCameraPosition([0, 30, 80]);
        break;
      case 'warehouse':
        setCameraPosition([50, 50, 50]);
        break;
      case 'outbound':
        setCameraPosition([120, 30, 80]);
        break;
      default:
        setCameraPosition([80, 60, 80]);
    }
  }, [selectedView]);

  return (
    <div className="warehouse-3d-container">
      <Canvas className="warehouse-canvas" shadows dpr={[1, 2]}>
        <PerspectiveCamera
          makeDefault
          position={cameraPosition}
          fov={75}
          near={0.1}
          far={1000}
        />
        <OrbitControls />
        <Lights />
        <Environment preset="dawn" />

        {/* Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[50, 0, 50]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color="#cccccc" />
        </mesh>

        {/* Warehouse Structure */}
        <Warehouse data={data} />

        {/* Inbound Operations - Truck entering */}
        <InboundTruck data={data} />

        {/* Outbound Operations - Truck leaving */}
        <OutboundTruck data={data} />

        {/* Floating items being moved */}
        <FloatingItems data={data} />

        {/* Ambient + directional lights already in Lights component */}
      </Canvas>

      {/* Camera View Controls */}
      <div className="view-controls">
        <button
          className={`view-btn ${selectedView === 'overview' ? 'active' : ''}`}
          onClick={() => setSelectedView('overview')}
        >
          📍 Overview
        </button>
        <button
          className={`view-btn ${selectedView === 'inbound' ? 'active' : ''}`}
          onClick={() => setSelectedView('inbound')}
        >
          📥 Inbound
        </button>
        <button
          className={`view-btn ${selectedView === 'warehouse' ? 'active' : ''}`}
          onClick={() => setSelectedView('warehouse')}
        >
          🏢 Warehouse
        </button>
        <button
          className={`view-btn ${selectedView === 'outbound' ? 'active' : ''}`}
          onClick={() => setSelectedView('outbound')}
        >
          🚚 Outbound
        </button>
      </div>

      {/* 3D Info Panel */}
      <div className="warehouse-info-panel">
        <h3>🎮 3D Warehouse Visualization</h3>
        <p className="info-hint">💡 Use mouse to rotate | Scroll to zoom | Right-click to pan</p>
        {data && (
          <div className="info-content">
            <div className="info-stat">
              <span className="label">Inbound:</span>
              <span className="value">{data.inbound?.length || 0} shipments</span>
            </div>
            <div className="info-stat">
              <span className="label">Warehouse:</span>
              <span className="value">{data.warehouse?.length || 0} items</span>
            </div>
            <div className="info-stat">
              <span className="label">Outbound:</span>
              <span className="value">{data.outbound?.length || 0} orders</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Warehouse3D;
