import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function InboundTruck({ data }) {
  const truckGroupRef = useRef();
  const wheelRefs = useRef({ frontLeft: null, frontRight: null, rearLeft: null, rearRight: null, trailer1: null, trailer2: null, trailer3: null, trailer4: null });
  const [dockedShipment, setDockedShipment] = useState(null);
  const [dockProgress, setDockProgress] = useState(0);

  const inboundActive = useMemo(() => {
    if (!data?.inbound) return [];
    return data.inbound.filter((s) => s.stage !== 'WAREHOUSE_ENTRY');
  }, [data]);

  const waitingTrucks = useMemo(() => {
    return inboundActive.filter(s => s.stage === 'TRUCK_WAITING');
  }, [inboundActive]);

  const inwardingTrucks = useMemo(() => {
    return inboundActive.filter(s => s.stage === 'MATERIAL_INWARDING');
  }, [inboundActive]);

  const qualityCheckTrucks = useMemo(() => {
    return inboundActive.filter(s => s.stage === 'QUALITY_CHECK');
  }, [inboundActive]);

  useFrame((state) => {
    if (!truckGroupRef.current) return;
    const time = state.clock.getElapsedTime();

    // Determine which truck to animate based on stage
    const activeTruck = inwardingTrucks[0] || qualityCheckTrucks[0] || waitingTrucks[0];
    
    if (activeTruck) {
      setDockedShipment(activeTruck);
      
      // Animate truck approaching dock
      if (activeTruck.stage === 'TRUCK_WAITING') {
        // Truck waiting at entrance
        const targetX = -25;
        truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.02;
        setDockProgress(0);
      } else if (activeTruck.stage === 'MATERIAL_INWARDING') {
        // Truck at dock being unloaded
        const targetX = 8;
        truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.03;
        setDockProgress(Math.min(1, dockProgress + 0.005));
      } else if (activeTruck.stage === 'QUALITY_CHECK') {
        // Truck at quality check area
        const targetX = 15;
        truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.02;
        setDockProgress(1);
      }
    } else {
      // No active trucks - return to waiting position
      const targetX = -35;
      truckGroupRef.current.position.x += (targetX - truckGroupRef.current.position.x) * 0.01;
      setDockProgress(Math.max(0, dockProgress - 0.002));
      if (Math.abs(truckGroupRef.current.position.x - targetX) < 1) {
        setDockedShipment(null);
      }
    }

    // Rotate wheels based on movement
    const wheelRotationSpeed = activeTruck ? 0.1 : 0;
    Object.values(wheelRefs.current).forEach(wheel => {
      if (wheel) wheel.rotation.x += wheelRotationSpeed;
    });

    // Animate forklift
    if (forkliftRef.current && activeTruck?.stage === 'MATERIAL_INWARDING') {
      const forkliftTime = time * 2;
      forkliftRef.current.position.x = 8 + Math.sin(forkliftTime) * 6;
      forkliftRef.current.position.z = 20 + Math.cos(forkliftTime * 0.7) * 4;
      if (forkliftRef.current.children[0]) {
        forkliftRef.current.children[0].rotation.y = Math.sin(forkliftTime) * 0.5;
      }
    }

    // Animate loading dock lights
    if (dockLightsRef.current) {
      dockLightsRef.current.children.forEach((light, idx) => {
        if (light.material) {
          light.material.emissiveIntensity = activeTruck?.stage === 'MATERIAL_INWARDING' 
            ? 0.5 + Math.sin(time * 5 + idx) * 0.3 
            : 0.1;
        }
      });
    }
  });

  const forkliftRef = useRef();
  const dockLightsRef = useRef();

  const getTruckColor = (stage) => {
    switch (stage) {
      case 'TRUCK_WAITING': return '#ff6b6b';
      case 'MATERIAL_INWARDING': return '#ffd700';
      case 'QUALITY_CHECK': return '#00d4ff';
      default: return '#888888';
    }
  };

  const truckColor = dockedShipment ? getTruckColor(dockedShipment.stage) : '#888888';

  return (
    <group ref={truckGroupRef} position={[-35, 0, 22]}>
      {/* Loading Dock Area */}
      <group position={[8, 0, 20]}>
        {/* Dock Platform */}
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 2.5, 15]} />
          <meshStandardMaterial color="#2a2a3a" roughness={0.7} metalness={0.2} />
        </mesh>

        {/* Dock Leveler */}
        <mesh position={[0, 0.1, 7.5]} castShadow receiveShadow>
          <boxGeometry args={[3, 0.2, 3]} />
          <meshStandardMaterial color="#4a4a5a" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Dock Bumpers */}
        {[-1, 1].map(side => (
          <mesh key={`bumper-${side}`} position={[side * 5.5, 1.5, 7.5]} castShadow receiveShadow>
            <cylinderGeometry args={[0.4, 0.4, 1.5, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#ffcc00" roughness={0.3} metalness={0.1} />
          </mesh>
        ))}

        {/* Dock Lights */}
        <group ref={dockLightsRef} position={[0, 5, 7.5]}>
          {[-1, 1].map(side => (
            <mesh key={`dock-light-${side}`} position={[side * 4, 0, 0]}>
              <coneGeometry args={[0.4, 1, 8]} rotation={[Math.PI, 0, 0]} />
              <meshStandardMaterial 
                color="#ffdd00" 
                emissive="#ffdd00" 
                emissiveIntensity={0.5}
                transparent 
                opacity={0.8}
              />
            </mesh>
          ))}
        </group>

        {/* Safety Striping */}
        <mesh position={[0, 0.05, 7.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 2]} />
          <meshBasicMaterial 
            color="#ffcc00" 
            transparent 
            opacity={0.5} 
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Loading Bay Door */}
        <mesh position={[0, 3.5, -7.5]} castShadow receiveShadow>
          <boxGeometry args={[6, 5, 0.3]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.5} metalness={0.3} />
        </mesh>

        {/* Door Tracks */}
        {[-1, 1].map(side => (
          <mesh key={`door-track-${side}`} position={[side * 3.15, 3.5, -7.3]} castShadow receiveShadow>
            <boxGeometry args={[0.15, 5, 0.2]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Forklift */}
      <group ref={forkliftRef} position={[2, 0, 22]}>
        {/* Forklift Body */}
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 2, 2]} />
          <meshStandardMaterial color="#ff6b00" roughness={0.3} metalness={0.4} />
        </mesh>

        {/* Counterweight */}
        <mesh position={[0, 1, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[2, 1.5, 0.8]} />
          <meshStandardMaterial color="#8b0000" roughness={0.3} metalness={0.4} />
        </mesh>

        {/* Mast */}
        <mesh position={[-1, 3.5, 0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 5, 0.3]} />
          <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* Forks */}
        <group position={[-1, 1.5, 1.2]}>
          <mesh position={[-0.4, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.1, 0.1, 1.5]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0.4, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.1, 0.1, 1.5]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>

        {/* Forklift Wheels */}
        {[
          { x: -1, z: -0.8 }, { x: 1, z: -0.8 },
          { x: -1, z: 0.8 }, { x: 1, z: 0.8 }
        ].map((pos, idx) => (
          <mesh key={`forklift-wheel-${idx}`} position={[pos.x, 0.4, pos.z]} castShadow receiveShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Main Truck */}
      <group>
        {/* Trailer */}
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 3.5, 6]} />
          <meshStandardMaterial 
            color={truckColor} 
            roughness={0.4}
            metalness={0.2}
            emissive={truckColor}
            emissiveIntensity={0.1}
          />
        </mesh>

        {/* Trailer Roof Rails */}
        <mesh position={[0, 4.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.5, 0.2, 5.5]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.7} />
        </mesh>

        {/* Trailer Side Doors */}
        {[-1, 1].map(side => (
          <mesh key={`trailer-door-${side}`} position={[side * 5.8, 2.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.2, 3.3, 5.8]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.5} />
          </mesh>
        ))}

        {/* Trailer Rear Doors (Open when docked) */}
        <group position={[6.1, 2.2, 0]}>
          {[-1, 1].map(side => (
            <mesh key={`rear-door-${side}`} 
              position={[0, 0, side * 2.8]} 
              rotation={[0, dockedShipment?.stage === 'MATERIAL_INWARDING' ? side * Math.PI / 2 : 0, 0]}
              castShadow receiveShadow
            >
              <boxGeometry args={[0.2, 3.3, 2.7]} />
              <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.5} />
            </mesh>
          ))}
        </group>

        {/* Trailer Wheels */}
        {[
          { x: -4.5, z: -2.5 }, { x: -4.5, z: 2.5 },
          { x: 1, z: -2.5 }, { x: 1, z: 2.5 },
          { x: 4.5, z: -2.5 }, { x: 4.5, z: 2.5 }
        ].map((pos, idx) => (
          <mesh 
            key={`trailer-wheel-${idx}`} 
            ref={(el) => wheelRefs.current[`trailer${idx + 1}`] = el}
            position={[pos.x, 0.8, pos.z]} 
            castShadow receiveShadow
          >
            <cylinderGeometry args={[0.8, 0.8, 0.6, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}

        {/* Trailer Mudguards */}
        {[
          { x: -4.5, z: -2.5 }, { x: -4.5, z: 2.5 },
          { x: 1, z: -2.5 }, { x: 1, z: 2.5 },
          { x: 4.5, z: -2.5 }, { x: 4.5, z: 2.5 }
        ].map((pos, idx) => (
          <mesh key={`mudguard-${idx}`} position={[pos.x, 1.2, pos.z]} castShadow receiveShadow>
            <torusGeometry args={[0.9, 0.15, 8, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}

        {/* Dock Leveler Plate (extends when truck docked) */}
        {dockedShipment?.stage === 'MATERIAL_INWARDING' && (
          <mesh position={[6.5, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1, 0.1, 3]} />
            <meshStandardMaterial color="#4a4a5a" roughness={0.3} metalness={0.8} />
          </mesh>
        )}

        {/* Cargo Indicator - Pallets visible in trailer */}
        {dockedShipment && dockedShipment.stage !== 'TRUCK_WAITING' && (
          <group position={[0, 1.5, 0]}>
            {[...Array(Math.min(4, Math.ceil((dockedShipment.itemCount || 20) / 50)))].map((_, i) => (
              <mesh key={`cargo-${i}`} position={[-3 + (i % 2) * 3, 0, -1.5 + Math.floor(i / 2) * 2]} castShadow receiveShadow>
                <boxGeometry args={[1.2, 1, 1]} />
                <meshStandardMaterial color="#8b6f47" roughness={0.6} metalness={0.1} />
              </mesh>
            ))}
          </group>
        )}

        {/* Trailer Lights */}
        <group position={[-6.2, 3.5, 0]}>
          {[-1, 1].map(side => (
            <mesh key={`trailer-light-${side}`} position={[0, 0, side * 2.5]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial 
                color={side === -1 ? '#ff4444' : '#ffcc00'} 
                emissive={side === -1 ? '#ff4444' : '#ffcc00'} 
                emissiveIntensity={1}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Tractor Unit */}
      <group position={[-7.5, 0, 0]}>
        {/* Tractor Chassis */}
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4, 1.5, 2.5]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* Cab */}
        <mesh position={[-1.5, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[3, 2.5, 2.5]} />
          <meshStandardMaterial color={truckColor} roughness={0.4} metalness={0.2} />
        </mesh>

        {/* Windshield */}
        <mesh position={[-3.1, 3, 0]} castShadow>
          <boxGeometry args={[0.2, 1.8, 2]} />
          <meshStandardMaterial color="#87ceeb" transparent opacity={0.4} roughness={0.1} metalness={0.9} />
        </mesh>

        {/* Side Windows */}
        {[-1, 1].map(side => (
          <mesh key={`side-window-${side}`} position={[-1.5, 3, side * 1.3]} castShadow>
            <boxGeometry args={[2.5, 1.2, 0.1]} />
            <meshStandardMaterial color="#87ceeb" transparent opacity={0.5} roughness={0.1} metalness={0.9} />
          </mesh>
        ))}

        {/* Roof Fairing */}
        <mesh position={[-1.5, 4.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 0.5, 2.8]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.6} />
        </mesh>

        {/* Exhaust Stacks */}
        {[-1, 1].map(side => (
          <mesh key={`exhaust-${side}`} position={[0.5, 4.5, side * 1]} castShadow receiveShadow>
            <cylinderGeometry args={[0.15, 0.15, 2, 12]} />
            <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.8} />
          </mesh>
        ))}

        {/* Tractor Wheels */}
        {[
          { x: -2.5, z: -1.2 }, { x: -2.5, z: 1.2 },
          { x: 1, z: -1.2 }, { x: 1, z: 1.2 }
        ].map((pos, idx) => (
          <mesh 
            key={`tractor-wheel-${idx}`} 
            ref={(el) => wheelRefs.current[`${idx < 2 ? 'front' : 'rear'}${pos.z > 0 ? 'Right' : 'Left'}`] = el}
            position={[pos.x, 0.8, pos.z]} 
            castShadow receiveShadow
          >
            <cylinderGeometry args={[0.8, 0.8, 0.5, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}

        {/* Headlights */}
        {[-1, 1].map(side => (
          <mesh key={`headlight-${side}`} position={[-3.5, 1.5, side * 1.2]}>
            <sphereGeometry args={[0.25, 8, 8]} />
            <meshStandardMaterial 
              color="#ffffee" 
              emissive="#ffffee" 
              emissiveIntensity={2}
            />
          </mesh>
        ))}

        {/* Grille */}
        <mesh position={[-3.6, 1.2, 0]} castShadow>
          <boxGeometry args={[0.1, 1, 2.3]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Logo on Cab */}
        <mesh position={[-3.1, 3.5, 0]} castShadow>
          <planeGeometry args={[1.5, 1]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Waiting Trucks Queue Visualization */}
      {waitingTrucks.length > 1 && (
        <group position={[-35, 0, 35]}>
          {waitingTrucks.slice(1, 4).map((truck, idx) => (
            <group key={`waiting-${truck.id}`} position={[idx * -8, 0, 0]}>
              <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[10, 3.5, 5.5]} />
                <meshStandardMaterial color="#ff6b6b" roughness={0.4} metalness={0.2} opacity={0.7} transparent />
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
        <mesh position={[0, 0, 3.5]} castShadow>
          <planeGeometry args={[4, 2]} />
          <meshBasicMaterial 
            color="#1a1a2e" 
            transparent 
            opacity={0.9} 
            side={THREE.DoubleSide}
          />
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

      {/* Animated Particles for Unloading */}
      {dockedShipment?.stage === 'MATERIAL_INWARDING' && (
        <UnloadingParticles dockProgress={dockProgress} />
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
            color="#00d4ff" 
            transparent 
            opacity={0.8} 
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

function UnloadingParticles({ dockProgress }) {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 15; i++) {
      arr.push({
        id: i,
        offset: Math.random(),
        x: (Math.random() - 0.5) * 8,
        z: (Math.random() - 0.5) * 4,
      });
    }
    return arr;
  }, []);

  return (
    <group position={[6, 3, 0]}>
      {particles.map((p) => (
        <mesh 
          key={p.id}
          position={
            dockProgress > 0.2 ? [
              6 + p.x + Math.sin(Date.now() / 500 + p.offset * 10) * 2,
              3 + Math.abs(Math.sin(Date.now() / 300 + p.offset * 5)) * 2,
              p.z
            ] : [p.x, 0.5, p.z]
          }
          castShadow
        >
          <boxGeometry args={[0.4, 0.4, 0.4]} />
          <meshStandardMaterial 
            color="#ffd700" 
            emissive="#ffd700" 
            emissiveIntensity={0.8}
            transparent 
            opacity={dockProgress > 0.2 ? 1 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

export default InboundTruck;