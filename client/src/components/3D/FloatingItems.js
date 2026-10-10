import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Helper function to convert location string to 3D position
const getLocationPosition = (location) => {
  if (!location) return [50, 5, 50];

  try {
    const parts = location.split('-');
    const aisleChar = parts[0];
    const shelf = parseInt(parts[1]);
    const level = parseInt(parts[2]) || 1;
    const bin = parseInt(parts[3]) || 1;

    const aisleMap = { A: 15, B: 43, C: 71, D: 99 };
    const aisleX = aisleMap[aisleChar] || 50;
    const binX = aisleX - 5.5 + (bin - 1) * 2.2;
    const y = 3 + (level - 1) * 4.5;
    const z = 15 + (shelf - 1) * 7;

    return [binX, y, z];
  } catch (e) {
    return [50, 5, 50];
  }
};

function FloatingItems({ data }) {
  const itemsRef = useRef([]);

  // Initialize matrix on mount to prevent "undefined is not an object" errors
  useEffect(() => {
    const timer = setTimeout(() => {
      itemsRef.current.forEach((mesh) => {
        if (mesh && mesh.updateMatrix) {
          mesh.updateMatrix();
          mesh.matrixWorld = new THREE.Matrix4();
        }
      });
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const movingItems = useMemo(() => {
    if (!data?.warehouse) return [];
    if (!data?.inbound || !data?.outbound) return [];

    const warehouseItems = data.warehouse || [];
    if (warehouseItems.length === 0) return [];

    // Create realistic workflow paths based on actual operations
    const items = [];
    const inboundActive = data.inbound.filter(s => s.stage !== 'WAREHOUSE_ENTRY');
    const outboundActive = data.outbound.filter(s => s.stage !== 'DELIVERY');
    
    // Inbound flow: Truck -> Dock -> Quality -> Storage
    if (inboundActive.length > 0) {
      const shipment = inboundActive[Math.floor(Math.random() * inboundActive.length)];
      const dockPos = [6, 3, 20];
      const qualityPos = [15, 3, 25];
      const storageLocs = [...new Set(warehouseItems.map(i => i.location))];
      const targetLoc = storageLocs[Math.floor(Math.random() * storageLocs.length)] || 'A-1-1-1';
      const targetPos = getLocationPosition(targetLoc);
      
      items.push({
        id: `inbound-flow-${Date.now()}`,
        type: 'inbound',
        path: [dockPos, qualityPos, targetPos],
        progress: 0,
        color: '#00d4ff',
        itemType: 'pallet',
        count: Math.ceil((shipment.itemCount || 100) / 20),
      });
    }

    // Outbound flow: Storage -> Picking -> Packing -> Dock -> Truck
    if (outboundActive.length > 0) {
      const shipment = outboundActive[Math.floor(Math.random() * outboundActive.length)];
      const storageLocs = [...new Set(warehouseItems.map(i => i.location))];
      const sourceLoc = storageLocs[Math.floor(Math.random() * storageLocs.length)] || 'A-1-1-1';
      const sourcePos = getLocationPosition(sourceLoc);
      const pickingPos = [50, 5, 50];
      const packingPos = [85, 3, 78];
      const dockPos = [92, 3, 78];
      
      items.push({
        id: `outbound-flow-${Date.now()}`,
        type: 'outbound',
        path: [sourcePos, pickingPos, packingPos, dockPos],
        progress: 0,
        color: '#00ff88',
        itemType: 'box',
        count: Math.ceil((shipment.itemCount || 50) / 10),
      });
    }

    // Internal replenishment/movement
    if (warehouseItems.length > 20) {
      const loc1 = warehouseItems[Math.floor(Math.random() * warehouseItems.length)].location;
      const loc2 = warehouseItems[Math.floor(Math.random() * warehouseItems.length)].location;
      if (loc1 !== loc2) {
        items.push({
          id: `internal-flow-${Date.now()}`,
          type: 'internal',
          path: [getLocationPosition(loc1), getLocationPosition(loc2)],
          progress: 0,
          color: '#ffd700',
          itemType: 'tote',
          count: 1,
        });
      }
    }

    // Conveyor system items
    for (let i = 0; i < 6; i++) {
      items.push({
        id: `conveyor-${i}`,
        type: 'conveyor',
        path: [
          [10 + i * 18, 26, 50],
          [15 + i * 18, 26, 50],
        ],
        progress: (i * 0.15) % 1,
        color: ['#e86c4a', '#4ae88c', '#8c4ae8', '#e8c84a', '#4a6fe8', '#e84a8c'][i % 6],
        itemType: 'package',
        count: 1,
        loop: true,
      });
    }

    return items;
  }, [data?.warehouse?.length, data?.inbound?.length, data?.outbound?.length]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    movingItems.forEach((item, idx) => {
      const mesh = itemsRef.current[idx];
      if (!mesh) return;

      // Ensure matrix is initialized before accessing
      if (!mesh.matrix || !mesh.matrix.elements || mesh.matrix.elements.length !== 16) {
        try {
          mesh.updateMatrix();
        } catch (e) {
          return;
        }
      }

      if (item.loop) {
        // Conveyor loop
        const path = item.path;
        const segProgress = (time * 0.3 + item.progress) % 1;
        const x = path[0][0] + (path[1][0] - path[0][0]) * segProgress;
        mesh.position.x = x;
        mesh.position.y = path[0][1] + Math.sin(time * 4 + idx) * 0.1;
        mesh.position.z = path[0][2];
        mesh.rotation.y += 0.02;
      } else {
        // Multi-segment path
        const path = item.path;
        const totalSegments = path.length - 1;
        const totalProgress = (time * 0.125 + item.progress) % 1;
        const segmentProgress = (totalProgress * totalSegments) % 1;
        const currentSegment = Math.floor(totalProgress * totalSegments);
        
        if (currentSegment < totalSegments) {
          const start = path[currentSegment];
          const end = path[currentSegment + 1];
          const t = segmentProgress;
          
          // Smooth interpolation with arc
          mesh.position.x = start[0] + (end[0] - start[0]) * t;
          mesh.position.y = start[1] + (end[1] - start[1]) * t + Math.sin(t * Math.PI) * 1.5;
          mesh.position.z = start[2] + (end[2] - start[2]) * t;
          
          // Face direction of travel
          const dx = end[0] - start[0];
          const dz = end[2] - start[2];
          if (dx !== 0 || dz !== 0) {
            mesh.rotation.y = Math.atan2(dx, dz);
          }
          
          mesh.rotation.x += 0.01;
          mesh.rotation.z += 0.015;
        }
      }
    });
  });

  const ItemModels = {
    pallet: ({ color }) => (
      <group>
        {/* Pallet Base */}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.4, 1.6]} />
          <meshStandardMaterial color="#5d4e37" roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Top Deck Boards */}
        {[0, 1, 2].map(i => (
          <mesh key={`deck-${i}`} position={[-0.6 + i * 0.6, 0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.1, 1.6]} />
            <meshStandardMaterial color="#6d5e47" roughness={0.6} metalness={0.1} />
          </mesh>
        ))}
        {/* Stringers */}
        {[-1, 1].map(side => (
          <mesh key={`stringer-${side}`} position={[side * 0.75, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.15, 0.3, 1.4]} />
            <meshStandardMaterial color="#5d4e37" roughness={0.6} metalness={0.1} />
          </mesh>
        ))}
        {/* Stacked Load */}
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 1.8, 1.4]} />
          <meshStandardMaterial 
            color={color} 
            roughness={0.3} 
            metalness={0.1}
            emissive={color}
            emissiveIntensity={0.2}
          />
        </mesh>
        {/* Shrink Wrap */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <boxGeometry args={[1.65, 1.85, 1.45]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.08} roughness={0.1} metalness={0.1} />
        </mesh>
        {/* Straps */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <boxGeometry args={[1.7, 0.05, 1.5]} />
          <meshStandardMaterial color="#0066cc" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[1.7, 0.05, 1.5]} />
          <meshStandardMaterial color="#0066cc" roughness={0.5} metalness={0.2} />
        </mesh>
      </group>
    ),
    box: ({ color }) => (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.6, 0.7]} />
          <meshStandardMaterial 
            color={color} 
            roughness={0.3} 
            metalness={0.1}
            emissive={color}
            emissiveIntensity={0.15}
          />
        </mesh>
        {/* Box flaps */}
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.72, 0.02, 0.72]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.2} roughness={0.1} metalness={0.1} />
        </mesh>
        {/* Shipping Label */}
        <mesh position={[0, 0, 0.36]} castShadow>
          <planeGeometry args={[0.4, 0.3]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>
    ),
    tote: ({ color }) => (
      <group>
        {/* Tote Body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.5, 0.45]} />
          <meshStandardMaterial 
            color={color} 
            roughness={0.4} 
            metalness={0.1}
            transparent 
            opacity={0.9}
          />
        </mesh>
        {/* Tote Handles */}
        {[-1, 1].map(side => (
          <mesh key={`handle-${side}`} position={[side * 0.35, 0.35, 0]} castShadow>
            <torusGeometry args={[0.12, 0.03, 8, 16]} rotation={[0, 0, Math.PI / 2]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
          </mesh>
        ))}
        {/* Tote Lip */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.62, 0.04, 0.47]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.2} roughness={0.2} metalness={0.1} />
        </mesh>
      </group>
    ),
    package: ({ color }) => (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.8, 1]} />
          <meshStandardMaterial 
            color={color} 
            roughness={0.3} 
            metalness={0.1}
            emissive={color}
            emissiveIntensity={0.2}
          />
        </mesh>
        {/* Shipping Label */}
        <mesh position={[0, 0, 0.52]} castShadow>
          <planeGeometry args={[0.7, 0.5]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
        {/* Barcode Lines */}
        {[...Array(5)].map((_, i) => (
          <mesh key={`barcode-${i}`} position={[-0.2 + i * 0.1, 0, 0.53]} castShadow>
            <boxGeometry args={[0.04, 0.3, 0.02]} />
            <meshBasicMaterial color="#000000" side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    ),
  };

  return (
    <group>
      {/* Flow Path Visualization - Arrows showing direction */}
      {movingItems.filter(i => !i.loop).map((item, idx) => (
        <FlowPath 
          key={`path-${item.id}`}
          path={item.path}
          color={item.color}
          progress={item.progress}
          time={Date.now()}
        />
      ))}

      {/* Moving Items */}
      {movingItems.map((item, idx) => {
        const startPos = item.path[0];
        const ModelComponent = ItemModels[item.itemType] || ItemModels.box;
        
        return (
          <group 
            key={item.id}
            ref={(el) => itemsRef.current[idx] = el}
            position={startPos}
          >
            <ModelComponent color={item.color} />
            
            {/* Item Count Badge */}
            {item.count > 1 && (
              <mesh position={[0, 2.5, 0]} castShadow>
                <planeGeometry args={[1, 0.6]} />
                <meshBasicMaterial 
                  color={item.color} 
                  transparent 
                  opacity={0.9} 
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Trail Effect */}
            {item.type !== 'conveyor' && (
              <TrailEffect color={item.color} />
            )}
          </group>
        );
      })}
    </group>
  );
}

function FlowPath({ path, color, progress, time }) {
  return (
    <group>
      {path.slice(0, -1).map((start, segIdx) => {
        const end = path[segIdx + 1];
        const midX = (start[0] + end[0]) / 2;
        const midZ = (start[2] + end[2]) / 2;
        const dx = end[0] - start[0];
        const dz = end[2] - start[2];
        const distance = Math.sqrt(dx * dx + dz * dz);
        const angle = Math.atan2(dx, dz);
        
        return (
          <group key={`segment-${segIdx}`}>
            {/* Path Line */}
            <mesh 
              position={[midX, 0.2, midZ]} 
              rotation={[0, angle, 0]}
            >
              <boxGeometry args={[distance + 0.5, 0.05, 0.15]} />
              <meshBasicMaterial 
                color={color} 
                transparent 
                opacity={0.3}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Animated Direction Arrows */}
            {[...Array(3)].map((_, arrowIdx) => {
              const arrowProgress = ((time / 1000) * 0.5 + progress + arrowIdx * 0.33) % 1;
              const arrowX = start[0] + dx * arrowProgress;
              const arrowZ = start[2] + dz * arrowProgress;
              const arrowY = start[1] + (end[1] - start[1]) * arrowProgress + Math.sin(arrowProgress * Math.PI) * 1.5;
              
              return (
                <mesh 
                  key={`arrow-${arrowIdx}`}
                  position={[arrowX, arrowY, arrowZ]}
                  rotation={[0, angle + Math.PI / 2, 0]}
                >
                  <coneGeometry args={[0.3, 0.8, 8]} />
                  <meshBasicMaterial 
                    color={color} 
                    transparent 
                    opacity={0.7}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              );
            })}

            {/* Glow at waypoints */}
            {segIdx < path.length - 2 && (
              <mesh position={[end[0], end[1] + 0.5, end[2]]}>
                <sphereGeometry args={[0.5, 8, 8]} />
                <meshBasicMaterial 
                  color={color} 
                  transparent 
                  opacity={0.4}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function TrailEffect({ color }) {
  const trailPoints = useMemo(() => {
    const points = [];
    for (let i = 0; i < 8; i++) {
      points.push({
        id: i,
        offset: Math.random() * Math.PI * 2,
      });
    }
    return points;
  }, []);

  return (
    <group>
      {trailPoints.map((p, i) => (
        <mesh 
          key={p.id}
          position={[
            Math.sin(Date.now() / 200 + p.offset) * (0.3 + i * 0.1),
            -0.5 - i * 0.15,
            Math.cos(Date.now() / 200 + p.offset) * (0.3 + i * 0.1)
          ]}
        >
          <sphereGeometry args={[0.15 - i * 0.015, 6, 6]} />
          <meshBasicMaterial 
            color={color} 
            transparent 
            opacity={0.4 - i * 0.04}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export default FloatingItems;