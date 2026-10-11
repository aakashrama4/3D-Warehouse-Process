import React, { useMemo } from 'react';
import * as THREE from 'three';

// THREE.SpotLight.target must be a THREE.Object3D. R3F assigns the `target`
// prop as-is, so passing an array leaves light.target as a plain JS array and
// every three.js reader of light.target.matrixWorld (WebGLLights uniform setup
// for spot/directional lights, plus LightShadow.updateMatrices for shadow
// casters) throws "undefined is not an object (evaluating 'm.elements')",
// which takes down the whole 3D view. This helper renders a spotlight with a
// real target object attached to the scene so its matrixWorld is computed.
function TargetedSpotLight({ target: targetPosition = [0, 0, 0], ...props }) {
  const [x, y, z] = targetPosition;
  const targetObject = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(x, y, z);
    return obj;
  }, [x, y, z]);

  return (
    <>
      <spotLight target={targetObject} {...props} />
      <primitive object={targetObject} />
    </>
  );
}

function Lights() {
  return (
    <>
      {/* Ambient Light - Base illumination */}
      <ambientLight intensity={0.4} color="#ffffff" />

      {/* Hemisphere Light - Sky/Ground bounce */}
      <hemisphereLight 
        groundColor="#1a1a2e" 
        skyColor="#87ceeb" 
        intensity={0.6} 
      />

      {/* Main Sun Light - Primary directional */}
      <directionalLight
        position={[120, 150, 80]}
        intensity={1.5}
        castShadow
        color="#fff8e7"
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-far={400}
        shadow-camera-left={-150}
        shadow-camera-right={150}
        shadow-camera-top={150}
        shadow-camera-bottom={-150}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Secondary Fill Light - Softer, opposite side */}
      <directionalLight
        position={[-80, 80, -60]}
        intensity={0.5}
        color="#e8f4ff"
      />

      {/* Tertiary Rim Light - Edge definition */}
      <directionalLight
        position={[0, 60, -100]}
        intensity={0.3}
        color="#fff0e0"
      />

      {/* Warehouse Interior Lights - High Bay LEDs */}
      <group>
        {[-1, 1].map((side, rowIdx) => (
          <group key={`highbay-row-${rowIdx}`}>
            {[...Array(6)].map((_, colIdx) => (
              <group key={`highbay-${rowIdx}-${colIdx}`} position={[-60 + colIdx * 24, 35, side * 30]}>
                {/* Light Fixture Housing */}
                <mesh position={[0, -0.5, 0]} castShadow receiveShadow>
                  <boxGeometry args={[1.2, 0.3, 0.8]} />
                  <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
                </mesh>
                
                {/* LED Panel */}
                <mesh position={[0, -0.7, 0]} castShadow>
                  <planeGeometry args={[1.1, 0.7]} />
                  <meshStandardMaterial 
                    color="#ffffff" 
                    emissive="#ffffff" 
                    emissiveIntensity={3}
                    transparent 
                    opacity={0.9}
                    side={THREE.DoubleSide}
                  />
                </mesh>

                {/* Light Cone - Volumetric */}
                <mesh position={[0, -2, 0]}>
                  <coneGeometry args={[3, 8, 16]} rotation={[Math.PI, 0, 0]} />
                  <meshStandardMaterial 
                    color="#fff8e7" 
                    transparent 
                    opacity={0.03}
                    side={THREE.BackSide}
                    depthWrite={false}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Cross-aisle lights */}
        {[...Array(4)].map((_, idx) => (
          <group key={`cross-aisle-light-${idx}`} position={[15 + idx * 28, 35, 50]}>
            <mesh position={[0, -0.5, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.4, 0.4, 0.3, 12]} />
              <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.7, 0]} castShadow>
              <sphereGeometry args={[0.35, 16, 16]} />
              <meshStandardMaterial 
                color="#ffffff" 
                emissive="#ffffff" 
                emissiveIntensity={2.5}
                transparent 
                opacity={0.9}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Loading Dock Lights - Inbound */}
      <group position={[8, 6, 20]}>
        {[-1, 1].map(side => (
          <group key={`inbound-dock-light-${side}`} position={[side * 4, 0, 0]}>
            {/* Fixture Arm */}
            <mesh position={[0, -1.5, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.08, 0.08, 3, 8]} />
              <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.6} />
            </mesh>
            {/* Light Head */}
            <mesh position={[0, -3, 0]} rotation={[Math.PI / 4, side * Math.PI / 6, 0]}>
              <coneGeometry args={[0.5, 1.2, 8]} rotation={[Math.PI, 0, 0]} />
              <meshStandardMaterial 
                color="#fff8e7" 
                emissive="#fff8e7" 
                emissiveIntensity={4}
                transparent 
                opacity={0.9}
              />
            </mesh>
            {/* Light Cone */}
            <mesh position={[0, -4, 0]} rotation={[Math.PI / 4, side * Math.PI / 6, 0]}>
              <coneGeometry args={[2, 6, 16]} rotation={[Math.PI, 0, 0]} />
              <meshStandardMaterial 
                color="#fff8e7" 
                transparent 
                opacity={0.04}
                side={THREE.BackSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Loading Dock Lights - Outbound */}
      <group position={[92, 6, 78]}>
        {[-1, 1].map(side => (
          <group key={`outbound-dock-light-${side}`} position={[side * 4, 0, 0]}>
            <mesh position={[0, -1.5, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.08, 0.08, 3, 8]} />
              <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.6} />
            </mesh>
            <mesh position={[0, -3, 0]} rotation={[Math.PI / 4, side * Math.PI / 6, 0]}>
              <coneGeometry args={[0.5, 1.2, 8]} rotation={[Math.PI, 0, 0]} />
              <meshStandardMaterial 
                color="#e8f4ff" 
                emissive="#e8f4ff" 
                emissiveIntensity={4}
                transparent 
                opacity={0.9}
              />
            </mesh>
            <mesh position={[0, -4, 0]} rotation={[Math.PI / 4, side * Math.PI / 6, 0]}>
              <coneGeometry args={[2, 6, 16]} rotation={[Math.PI, 0, 0]} />
              <meshStandardMaterial 
                color="#e8f4ff" 
                transparent 
                opacity={0.04}
                side={THREE.BackSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Emergency/Exit Lights */}
      <group>
        {[
          { x: -5, z: 0, label: 'Exit' },
          { x: 125, z: 0, label: 'Exit' },
          { x: 60, z: -5, label: 'Exit' },
          { x: 60, z: 105, label: 'Exit' },
        ].map((pos, idx) => (
          <group key={`exit-light-${idx}`} position={[pos.x, 3, pos.z]}>
            <mesh position={[0, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[1, 0.4, 0.15]} />
              <meshStandardMaterial color="#cc0000" emissive="#cc0000" emissiveIntensity={2} />
            </mesh>
            <mesh position={[0, -0.5, 0.1]}>
              <planeGeometry args={[0.8, 0.3]} />
              <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Safety Zone Lights - Floor Projected */}
      <group>
        {['A', 'B', 'C', 'D'].map((letter, idx) => {
          const aisleX = 15 + idx * 28;
          return (
            <group key={`safety-light-${letter}`}>
              {/* Aisle End Projectors */}
              {[-1, 1].map(end => (
                <group key={`safety-${letter}-${end}`} position={[aisleX, 35, 10 + end * 40]}>
                  <mesh position={[0, -10, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <coneGeometry args={[4, 12, 16]} rotation={[Math.PI, 0, 0]} />
                    <meshStandardMaterial 
                      color="#ffcc00" 
                      transparent 
                      opacity={0.02}
                      side={THREE.BackSide}
                      depthWrite={false}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          );
        })}
      </group>

      {/* Spotlights for Drama - Key Areas */}
      <TargetedSpotLight
        position={[6, 20, 20]}
        target={[6, 0, 20]}
        intensity={1.2}
        angle={Math.PI / 6}
        penumbra={0.5}
        decay={1.5}
        distance={40}
        castShadow
        color="#fff8e7"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={40}
      />

      <TargetedSpotLight
        position={[92, 20, 78]}
        target={[92, 0, 78]}
        intensity={1.2}
        angle={Math.PI / 6}
        penumbra={0.5}
        decay={1.5}
        distance={40}
        castShadow
        color="#e8f4ff"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={40}
      />

      <TargetedSpotLight
        position={[60, 30, 50]}
        target={[60, 5, 50]}
        intensity={0.8}
        angle={Math.PI / 4}
        penumbra={0.8}
        decay={2}
        distance={60}
        castShadow
        color="#ffffff"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={60}
      />

      {/* Conveyor Area Lighting */}
      <group>
        {[...Array(10)].map((_, i) => (
          <TargetedSpotLight
            key={`conveyor-spot-${i}`}
            position={[10 + i * 10, 22, 50]}
            target={[10 + i * 10, 26, 50]}
            intensity={0.6}
            angle={Math.PI / 8}
            penumbra={0.5}
            decay={1.5}
            distance={15}
            color="#fff0e0"
          />
        ))}
      </group>

      {/* Point Lights - Pallet Positions (Subtle) */}
      {['A', 'B', 'C', 'D'].map((letter, aIdx) => (
        <group key={`pallet-points-${letter}`}>
          {[...Array(4)].map((_, sIdx) => (
            <pointLight
              key={`pallet-point-${letter}-${sIdx}`}
              position={[15 + aIdx * 28, 8, 15 + sIdx * 20]}
              intensity={0.15}
              distance={15}
              decay={2}
              color={['#00d4ff', '#ffd700', '#ff6b6b', '#00ff00'][aIdx]}
            />
          ))}
        </group>
      ))}

      {/* Rect Area Lights - Large Soft Illumination */}
      <rectAreaLight
        position={[60, 35, 50]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={80}
        height={60}
        intensity={0.3}
        color="#fff8e7"
      />

      <rectAreaLight
        position={[60, 5, 50]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={100}
        height={80}
        intensity={0.1}
        color="#ffffff"
      />
    </>
  );
}

export default Lights;