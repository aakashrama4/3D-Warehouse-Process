import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function OutboundTruck({ data }) {
  const truckGroupRef = useRef();
  const wheelRefs = useRef({ frontLeft: null, frontRight: null, rearLeft: null, rearRight: null, trailer1: null, trailer2: null, trailer3: null, trailer4: null });
  const [dockedShipment, setDockedShipment] = useState(null);
  const [loadProgress, setLoadProgress] = useState(0);

  const outboundActive = useMemo(() => {
    if (!data?.outbound) return [];
    return data.outbound.filter((s) => s.stage !== 'DELIVERY');
  }, [data]);

  const readyToLoad = useMemo(() => {
    return outboundActive.filter(s => ['SHIPMENT_GENERATION', 'IN_TRANSIT'].includes(s.stage));
  }, [outboundActive]);

  const pickingPacking = useMemo(() => {
    return outboundActive.filter(s => ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(s.stage));
  }, [outboundActive]);

  const invoiceStage = useMemo(() => {
    return outboundActive.filter(s => s.stage === 'INVOICE_CREATION');
  }, [outboundActive]);

  useFrame((state) => {
    if (!truckGroupRef.current) return;
    const time = state.clock.getElapsedTime();

    const activeTruck = readyToLoad[0] || pickingPacking[0] || invoiceStage[0];
    
    if (activeTruck) {
      setDockedShipment(activeTruck);
      
      if (activeTruck.stage === 'INVOICE_CREATION') {
        // Truck approaching from yard
        const targetX = 105;
        truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.02;
        setLoadProgress(0);
      } else if (['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(activeTruck.stage)) {
        // Truck at loading dock being loaded
        const targetX = 92;
        truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.03;
        setLoadProgress(Math.min(1, loadProgress + 0.008));
      } else if (['SHIPMENT_GENERATION', 'IN_TRANSIT'].includes(activeTruck.stage)) {
        // Truck departing
        const targetX = 130;
        truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.04;
        setLoadProgress(1);
      }
    } else {
      // No active trucks - return to yard
      const targetX = 125;
      truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.01;
      setLoadProgress(Math.max(0, loadProgress - 0.003));
      if (Math.abs(truckGroupRef.current.position.x - targetX) < 1) {
        setDockedShipment(null);
      }
    }

    // Rotate wheels based on movement
    const wheelRotationSpeed = activeTruck ? 0.12 : 0;
    Object.values(wheelRefs.current).forEach(wheel => {
      if (wheel) wheel.rotation.x += wheelRotationSpeed;
    });

    // Animate loading conveyor
    if (loadingConveyorRef.current && activeTruck?.stage === 'PACKING') {
      loadingConveyorRef.current.children.forEach((item, idx) => {
        if (item.position) {
          item.position.x = 92 + Math.sin(time * 3 + idx) * 4;
          item.position.y = 4 + Math.abs(Math.sin(time * 2 + idx)) * 1.5;
        }
      });
    }

    // Animate dock lights
    if (dockLightsRef.current) {
      dockLightsRef.current.children.forEach((light, idx) => {
        if (light.material) {
          light.material.emissiveIntensity = activeTruck && ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(activeTruck.stage)
            ? 0.6 + Math.sin(time * 4 + idx) * 0.4 
            : 0.1;
        }
      });
    }

    // Animate pallet jack
    if (palletJackRef.current && activeTruck?.stage === 'PACKING') {
      const jackTime = time * 1.5;
      palletJackRef.current.position.x = 92 + Math.sin(jackTime) * 5;
      palletJackRef.current.position.z = 80 + Math.cos(jackTime * 0.5) * 3;
    }
  });

  const loadingConveyorRef = useRef();
  const dockLightsRef = useRef();
  const palletJackRef = useRef();

  const getTruckColor = (stage) => {
    switch (stage) {
      case 'INVOICE_CREATION': return '#888888';
      case 'PICKING': return '#ffd700';
      case 'PACKING': return '#00d4ff';
      case 'QUALITY_CHECK': return '#9c27b0';
      case 'SHIPMENT_GENERATION': return '#00ff00';
      case 'IN_TRANSIT': return '#00d4ff';
      default: return '#888888';
    }
  };

  const truckColor = dockedShipment ? getTruckColor(dockedShipment.stage) : '#4a90d9';

  return (
    <group ref={truckGroupRef} position={[125, 0, 78]}>
      {/* Loading Dock Area - Outbound */}
      <group position={[92, 0, 78]}>
        {/* Dock Platform */}
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 2.5, 15]} />
          <meshStandardMaterial color="#2a2a3a" roughness={0.7} metalness={0.2} />
        </mesh>

        {/* Dock Leveler */}
        <mesh position={[0, 0.1, -7.5]} castShadow receiveShadow>
          <boxGeometry args={[3, 0.2, 3]} />
          <meshStandardMaterial color="#4a4a5a" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Dock Bumpers */}
        {[-1, 1].map(side => (
          <mesh key={`outbound-bumper-${side}`} position={[side * 5.5, 1.5, -7.5]} castShadow receiveShadow>
            <cylinderGeometry args={[0.4, 0.4, 1.5, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#ffcc00" roughness={0.3} metalness={0.1} />
          </mesh>
        ))}

        {/* Dock Lights */}
        <group ref={dockLightsRef} position={[0, 5, -7.5]}>
          {[-1, 1].map(side => (
            <mesh key={`outbound-dock-light-${side}`} position={[side * 4, 0, 0]}>
              <coneGeometry args={[0.4, 1, 8]} rotation={[Math.PI, 0, 0]} />
              <meshStandardMaterial 
                color="#00ff88" 
                emissive="#00ff88" 
                emissiveIntensity={0.5}
                transparent 
                opacity={0.8}
              />
            </mesh>
          ))}
        </group>

        {/* Safety Striping */}
        <mesh position={[0, 0.05, -7.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 2]} />
          <meshBasicMaterial 
            color="#ffcc00" 
            transparent 
            opacity={0.5} 
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Loading Bay Door */}
        <mesh position={[0, 3.5, 7.5]} castShadow receiveShadow>
          <boxGeometry args={[6, 5, 0.3]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.5} metalness={0.3} />
        </mesh>

        {/* Loading Conveyor System */}
        <group ref={loadingConveyorRef} position={[0, 3.5, 0]}>
          {/* Conveyor Frame */}
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[10, 1, 1.5]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.7} />
          </mesh>

          {/* Roller Bars */}
          {[...Array(8)].map((_, i) => (
            <mesh key={`roller-${i}`} position={[-4 + i * 1.2, 1.2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.15, 0.15, 1.3, 12]} rotation={[0, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#4a4a5a" roughness={0.3} metalness={0.8} />
            </mesh>
          ))}

          {/* Moving Boxes on Conveyor */}
          {dockedShipment && ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(dockedShipment.stage) && (
            <group>
              {[...Array(Math.min(5, Math.ceil((dockedShipment.itemCount || 10) / 20)))].map((_, i) => (
                <mesh key={`conveyor-box-${i}`} position={[-4 + i * 1.5, 2.2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.8, 0.6, 0.8]} />
                  <meshStandardMaterial 
                    color={['#e86c4a', '#4ae88c', '#8c4ae8', '#e8c84a', '#4a6fe8'][i % 5]}
                    roughness={0.3}
                    metalness={0.1}
                    emissive={['#e86c4a', '#4ae88c', '#8c4ae8', '#e8c84a', '#4a6fe8'][i % 5]}
                    emissiveIntensity={0.2}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>

        {/* Pallet Jack */}
        <group ref={palletJackRef} position={[92, 0, 80]}>
          {/* Jack Frame */}
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.5, 2]} />
            <meshStandardMaterial color="#ff6b00" roughness={0.3} metalness={0.4} />
          </mesh>

          {/* Handle */}
          <mesh position={[-0.9, 1.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.08, 0.08, 1.5, 8]} rotation={[0, 0, Math.PI / 4]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.6} />
          </mesh>

          {/* Forks */}
          <group position={[0.5, 0.3, 0]}>
            <mesh position={[-0.3, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.1, 0.15, 1.8]} />
              <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.8} />
            </mesh>
            <mesh position={[0.3, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.1, 0.15, 1.8]} />
              <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.8} />
            </mesh>
          </group>

          {/* Wheels */}
          {[
            { x: -0.6, z: -0.7 }, { x: -0.6, z: 0.7 },
            { x: 0.6, z: -0.7 }, { x: 0.6, z: 0.7 }
          ].map((pos, idx) => (
            <mesh key={`jack-wheel-${idx}`} position={[pos.x, 0.2, pos.z]} castShadow receiveShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.15, 12]} rotation={[Math.PI / 2, 0, 0]} />
              <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
            </mesh>
          ))}
        </group>

        {/* Staging Area - Prepared Pallets */}
        <group position={[-6, 0, 5]}>
          {[...Array(3)].map((_, row) => (
            <group key={`staging-row-${row}`}>
              {[...Array(2)].map((_, col) => (
                <group key={`staging-pallet-${row}-${col}`} position={[col * 2.5, 0, row * 2.2]}>
                  {/* Pallet */}
                  <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
                    <boxGeometry args={[2, 0.3, 1.8]} />
                    <meshStandardMaterial color="#5d4e37" roughness={0.6} metalness={0.1} />
                  </mesh>
                  {/* Boxes on pallet */}
                  <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
                    <boxGeometry args={[1.8, 1.8, 1.6]} />
                    <meshStandardMaterial color="#e8c84a" roughness={0.4} metalness={0.1} />
                  </mesh>
                  {/* Shrink wrap */}
                  <mesh position={[0, 1.5, 0]} castShadow>
                    <boxGeometry args={[1.85, 1.85, 1.65]} />
                    <meshStandardMaterial color="#ffffff" transparent opacity={0.1} roughness={0.1} metalness={0.1} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      </group>

      {/* Main Truck - Box Trailer */}
      <group>
        {/* Trailer Body */}
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 3.8, 6.5]} />
          <meshStandardMaterial 
            color={truckColor} 
            roughness={0.3}
            metalness={0.15}
            emissive={truckColor}
            emissiveIntensity={0.08}
          />
        </mesh>

        {/* Trailer Roof - Curved */}
        <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.5, 0.4, 6]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* Trailer Corner Posts */}
        {[
          { x: -5.5, z: -3 }, { x: -5.5, z: 3 },
          { x: 5.5, z: -3 }, { x: 5.5, z: 3 }
        ].map((pos, idx) => (
          <mesh key={`corner-post-${idx}`} position={[pos.x, 4, pos.z]} castShadow receiveShadow>
            <cylinderGeometry args={[0.1, 0.1, 4.2, 8]} />
            <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.7} />
          </mesh>
        ))}

        {/* Trailer Side Panels (Roll-up doors) */}
        {[-1, 1].map(side => (
          <mesh key={`side-panel-${side}`} position={[0, 2.2, side * 3.3]} castShadow receiveShadow>
            <boxGeometry args={[11.8, 3.6, 0.2]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.4} metalness={0.5} />
          </mesh>
        ))}

        {/* Rear Roll-up Door */}
        <group position={[6.1, 2.2, 0]}>
          <mesh position={[0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.3, 3.6, 6.2]} />
            <meshStandardMaterial 
              color={dockedShipment && ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(dockedShipment.stage) ? '#4a4a5a' : '#3a3a4a'} 
              roughness={0.4} 
              metalness={0.5}
              opacity={dockedShipment && ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(dockedShipment.stage) ? 0.5 : 1}
              transparent={dockedShipment && ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(dockedShipment.stage)}
            />
          </mesh>
          {/* Door Tracks */}
          {[-1, 1].map(side => (
            <mesh key={`rear-track-${side}`} position={[0.15, 2.2, side * 3.1]} castShadow receiveShadow>
              <boxGeometry args={[0.1, 3.8, 0.1]} />
              <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.7} />
            </mesh>
          ))}
        </group>

        {/* Trailer Wheels - Dual Axle */}
        {[
          { x: -4.5, z: -2.8 }, { x: -4.5, z: 2.8 },
          { x: -1.5, z: -2.8 }, { x: -1.5, z: 2.8 },
          { x: 1.5, z: -2.8 }, { x: 1.5, z: 2.8 },
          { x: 4.5, z: -2.8 }, { x: 4.5, z: 2.8 }
        ].map((pos, idx) => (
          <mesh 
            key={`outbound-trailer-wheel-${idx}`} 
            ref={(el) => wheelRefs.current[`trailer${idx + 1}`] = el}
            position={[pos.x, 0.8, pos.z]} 
            castShadow receiveShadow
          >
            <cylinderGeometry args={[0.8, 0.8, 0.5, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}

        {/* Mudguards */}
        {[
          { x: -4.5, z: -2.8 }, { x: -4.5, z: 2.8 },
          { x: -1.5, z: -2.8 }, { x: -1.5, z: 2.8 },
          { x: 1.5, z: -2.8 }, { x: 1.5, z: 2.8 },
          { x: 4.5, z: -2.8 }, { x: 4.5, z: 2.8 }
        ].map((pos, idx) => (
          <mesh key={`outbound-mudguard-${idx}`} position={[pos.x, 1.2, pos.z]} castShadow receiveShadow>
            <torusGeometry args={[0.9, 0.15, 8, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}

        {/* Dock Plate Extended */}
        {dockedShipment && ['PICKING', 'PACKING', 'QUALITY_CHECK'].includes(dockedShipment.stage) && (
          <mesh position={[-6.5, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1, 0.1, 3]} />
            <meshStandardMaterial color="#4a4a5a" roughness={0.3} metalness={0.8} />
          </mesh>
        )}

        {/* Loaded Pallets Inside Trailer (visible when door open) */}
        {dockedShipment && ['PICKING', 'PACKING', 'QUALITY_CHECK', 'SHIPMENT_GENERATION'].includes(dockedShipment.stage) && (
          <group position={[-3, 1.5, 0]}>
            {[...Array(Math.min(4, Math.ceil((dockedShipment.itemCount || 15) / 40)))].map((_, i) => (
              <group key={`loaded-pallet-${i}`} position={[(i % 2) * 3 - 1.5, 0, Math.floor(i / 2) * 2.5 - 1.5]}>
                {/* Pallet Base */}
                <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
                  <boxGeometry args={[2, 0.3, 1.8]} />
                  <meshStandardMaterial color="#5d4e37" roughness={0.6} metalness={0.1} />
                </mesh>
                {/* Stacked Boxes */}
                <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
                  <boxGeometry args={[1.8, 2, 1.6]} />
                  <meshStandardMaterial color="#e8c84a" roughness={0.4} metalness={0.1} />
                </mesh>
                {/* Shrink Wrap */}
                <mesh position={[0, 1.6, 0]} castShadow>
                  <boxGeometry args={[1.85, 2.05, 1.65]} />
                  <meshStandardMaterial color="#ffffff" transparent opacity={0.08} roughness={0.1} metalness={0.1} />
                </mesh>
                {/* Straps */}
                <mesh position={[0, 1.6, 0]} castShadow>
                  <boxGeometry args={[1.9, 0.05, 1.7]} />
                  <meshStandardMaterial color="#0066cc" roughness={0.5} metalness={0.2} />
                </mesh>
                <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
                  <boxGeometry args={[1.9, 0.05, 1.7]} />
                  <meshStandardMaterial color="#0066cc" roughness={0.5} metalness={0.2} />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* Trailer Lights */}
        <group position={[-6.2, 3.5, 0]}>
          {[-1, 1].map(side => (
            <mesh key={`outbound-trailer-light-${side}`} position={[0, 0, side * 3]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial 
                color={side === -1 ? '#ff4444' : '#ffcc00'} 
                emissive={side === -1 ? '#ff4444' : '#ffcc00'} 
                emissiveIntensity={1}
              />
            </mesh>
          ))}
          {/* Center High Mount Stop Light */}
          <mesh position={[0, 4, 0]}>
            <boxGeometry args={[1.5, 0.3, 0.1]} />
            <meshStandardMaterial 
              color="#ff0000" 
              emissive="#ff0000" 
              emissiveIntensity={2}
            />
          </mesh>
        </group>

        {/* DOT Number / Company Logo */}
        <mesh position={[-5.8, 2.5, 3.3]} castShadow>
          <planeGeometry args={[2, 1]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Tractor Unit */}
      <group position={[-7.5, 0, 0]}>
        {/* Tractor Chassis */}
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4, 1.5, 2.5]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* Cab - Aerodynamic */}
        <mesh position={[-1.5, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 2.5, 2.5]} />
          <meshStandardMaterial color={truckColor} roughness={0.35} metalness={0.25} />
        </mesh>

        {/* Windshield - Curved */}
        <mesh position={[-3.2, 3, 0]} castShadow>
          <boxGeometry args={[0.2, 1.8, 2.2]} />
          <meshStandardMaterial color="#87ceeb" transparent opacity={0.35} roughness={0.05} metalness={0.95} />
        </mesh>

        {/* Side Windows */}
        {[-1, 1].map(side => (
          <mesh key={`outbound-side-window-${side}`} position={[-1.5, 3, side * 1.3]} castShadow>
            <boxGeometry args={[2.5, 1.2, 0.1]} />
            <meshStandardMaterial color="#87ceeb" transparent opacity={0.45} roughness={0.05} metalness={0.95} />
          </mesh>
        ))}

        {/* Roof Fairing / Air Deflector */}
        <mesh position={[-1.5, 4.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 0.8, 2.8]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* Exhaust Stacks */}
        {[-1, 1].map(side => (
          <mesh key={`outbound-exhaust-${side}`} position={[0.5, 4.5, side * 1]} castShadow receiveShadow>
            <cylinderGeometry args={[0.15, 0.15, 2.2, 12]} />
            <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.8} />
          </mesh>
        ))}

        {/* Tractor Wheels - Steer & Drive Axles */}
        {[
          { x: -2.5, z: -1.3 }, { x: -2.5, z: 1.3 },
          { x: 1, z: -1.3 }, { x: 1, z: 1.3 }
        ].map((pos, idx) => (
          <mesh 
            key={`outbound-tractor-wheel-${idx}`} 
            ref={(el) => wheelRefs.current[`${idx < 2 ? 'front' : 'rear'}${pos.z > 0 ? 'Right' : 'Left'}`] = el}
            position={[pos.x, 0.9, pos.z]} 
            castShadow receiveShadow
          >
            <cylinderGeometry args={[0.9, 0.9, 0.55, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}

        {/* Headlights - LED */}
        {[-1, 1].map(side => (
          <group key={`outbound-headlight-${side}`} position={[-3.7, 1.5, side * 1.2]}>
            <mesh>
              <sphereGeometry args={[0.25, 8, 8]} />
              <meshStandardMaterial 
                color="#ffffff" 
                emissive="#ffffff" 
                emissiveIntensity={3}
              />
            </mesh>
            <mesh position={[0.1, 0, 0]}>
              <sphereGeometry args={[0.15, 6, 6]} />
              <meshStandardMaterial 
                color="#ffffee" 
                emissive="#ffffee" 
                emissiveIntensity={2}
              />
            </mesh>
          </group>
        ))}

        {/* Fog Lights */}
        {[-1, 1].map(side => (
          <mesh key={`outbound-fog-${side}`} position={[-3.7, 0.8, side * 1.4]}>
            <sphereGeometry args={[0.15, 6, 6]} />
            <meshStandardMaterial 
              color="#ffffcc" 
              emissive="#ffffcc" 
              emissiveIntensity={1.5}
            />
          </mesh>
        ))}

        {/* Grille */}
        <mesh position={[-3.75, 1.2, 0]} castShadow>
          <boxGeometry args={[0.15, 1.1, 2.4]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.1} metalness={0.95} />
        </mesh>

        {/* Logo on Cab Side */}
        <mesh position={[-3.1, 3.5, 0]} castShadow>
          <planeGeometry args={[1.8, 1.2]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>

        {/* Fuel Tanks */}
        {[-1, 1].map(side => (
          <mesh key={`fuel-tank-${side}`} position={[0, 1.3, side * 1.8]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.3, 2.5, 12]} rotation={[0, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Yard Trucks Queue */}
      {readyToLoad.length > 1 && (
        <group position={[125, 0, 95]}>
          {readyToLoad.slice(1, 4).map((truck, idx) => (
            <group key={`yard-${truck.id}`} position={[idx * -10, 0, 0]}>
              <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[10, 3.5, 5.5]} />
                <meshStandardMaterial color="#4a90d9" roughness={0.4} metalness={0.2} opacity={0.6} transparent />
              </mesh>
              <mesh position={[-5, 2.8, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.5, 2.5, 2.5]} />
                <meshStandardMaterial color="#333333" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Stage Indicator Panel */}
      <group position={[-7.5, 8, 0]}>
        <mesh position={[0, 0, 3.5]} castShadow receiveShadow>
          <planeGeometry args={[4, 2]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.5, 3.6]} castShadow>
          <planeGeometry args={[3.5, 1]} />
          <meshBasicMaterial 
            color={truckColor} 
            transparent 
            opacity={1} 
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Loading Animation Particles */}
      {dockedShipment && ['PICKING', 'PACKING'].includes(dockedShipment.stage) && (
        <LoadingParticles loadProgress={loadProgress} />
      )}

      {/* Departure Particles */}
      {dockedShipment && dockedShipment.stage === 'IN_TRANSIT' && (
        <DepartureParticles />
      )}

      {/* Info Billboard */}
      <group position={[0, 9, 0]}>
        <mesh position={[0, 0, 3.5]} castShadow receiveShadow>
          <planeGeometry args={[6, 3]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.5, 3.6]}>
          <planeGeometry args={[5, 2.5]} />
          <meshBasicMaterial 
            color="#00ff88" 
            transparent 
            opacity={0.8} 
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

function LoadingParticles({ loadProgress }) {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 12; i++) {
      arr.push({
        id: i,
        offset: Math.random(),
        x: (Math.random() - 0.5) * 6,
        y: Math.random() * 2,
      });
    }
    return arr;
  }, []);

  return (
    <group position={[-6, 3, 0]}>
      {particles.map((p) => (
        <mesh 
          key={p.id}
          position={
            loadProgress > 0.1 ? [
              -6 + p.x + Math.sin(Date.now() / 400 + p.offset * 8) * 1.5,
              3 + p.y + Math.abs(Math.sin(Date.now() / 500 + p.offset * 6)) * 1,
              0
            ] : [p.x, 0.5, 0]
          }
          castShadow
        >
          <boxGeometry args={[0.35, 0.35, 0.35]} />
          <meshStandardMaterial 
            color="#00ff88" 
            emissive="#00ff88" 
            emissiveIntensity={0.9}
            transparent 
            opacity={loadProgress > 0.1 ? 1 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

function DepartureParticles() {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 8; i++) {
      arr.push({
        id: i,
        offset: Math.random(),
      });
    }
    return arr;
  }, []);

  return (
    <group position={[6, 2, 0]}>
      {particles.map((p) => (
        <mesh 
          key={p.id}
          position={[
            6 + (Date.now() / 1000) * 20 % 30,
            2 + Math.sin(Date.now() / 200 + p.offset * 5) * 1,
            (Math.sin(Date.now() / 300 + p.offset * 3) - 0.5) * 2
          ]}
          castShadow
        >
          <sphereGeometry args={[0.15, 6, 6]} />
          <meshStandardMaterial 
            color="#00d4ff" 
            emissive="#00d4ff" 
            emissiveIntensity={1}
            transparent 
            opacity={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

export default OutboundTruck;