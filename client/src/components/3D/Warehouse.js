import React, { useMemo, useState } from 'react';
import * as THREE from 'three';

function Warehouse({ data, onBinClick, selectedBin }) {
  const [highlightedAisle, setHighlightedAisle] = useState(null);

  const warehouseStructure = useMemo(() => {
    const aisles = [];
    const aisleLetters = ['A', 'B', 'C', 'D'];
    const shelfCount = 12;
    const binCount = 6;
    const levels = 4;

    for (let a = 0; a < aisleLetters.length; a++) {
      const aisleLetter = aisleLetters[a];
      const aisleX = 15 + a * 28;
      const aisleCenterX = aisleX;

      for (let s = 0; s < shelfCount; s++) {
        const shelfZ = 15 + s * 7;

        for (let l = 0; l < levels; l++) {
          const levelY = 3 + l * 4.5;

          for (let b = 0; b < binCount; b++) {
            const binX = aisleX - 5.5 + b * 2.2;

            aisles.push({
              aisle: aisleLetter,
              shelf: s + 1,
              level: l + 1,
              bin: b + 1,
              position: [binX, levelY, shelfZ],
              id: `${aisleLetter}-${s + 1}-${l + 1}-${b + 1}`,
              aisleIndex: a,
              shelfIndex: s,
              levelIndex: l,
              binIndex: b,
            });
          }
        }
      }
    }
    return aisles;
  }, []);

  const inventoryByLocation = useMemo(() => {
    if (!data?.warehouse) return {};
    const byLoc = {};
    data.warehouse.forEach((item) => {
      const key = item.location;
      byLoc[key] = (byLoc[key] || 0) + item.quantity;
    });
    return byLoc;
  }, [data]);

  const getBinColor = (binId) => {
    const count = inventoryByLocation[binId] || 0;
    if (count === 0) return { color: '#2d2d2d', emissive: '#1a1a1a', emissiveIntensity: 0.1 }; // Empty - dark gray
    if (count <= 10) return { color: '#4a6fa5', emissive: '#2a4a85', emissiveIntensity: 0.3 }; // Blue - low
    if (count <= 30) return { color: '#e8b84a', emissive: '#c8982a', emissiveIntensity: 0.4 }; // Gold - medium
    if (count <= 60) return { color: '#e88a4a', emissive: '#c86a2a', emissiveIntensity: 0.5 }; // Orange - high
    return { color: '#e84a4a', emissive: '#c82a2a', emissiveIntensity: 0.6 }; // Red - critical
  };

  const getBinMaterials = (binId) => {
    const count = inventoryByLocation[binId] || 0;
    const colors = getBinColor(binId);
    const isSelected = selectedBin === binId;
    const isHighlighted = highlightedAisle !== null && binId.startsWith(highlightedAisle);

    return {
      frame: colors,
      pallet: count > 0 ? { color: '#8b6f47', emissive: '#5a4a2e', emissiveIntensity: 0.2 } : null,
      label: isSelected || isHighlighted ? { color: '#00ffff', emissive: '#00ffff', emissiveIntensity: 0.8 } : { color: '#1a1a1a' },
    };
  };

  const aisleColors = ['#00d4ff', '#ffd700', '#ff6b6b', '#00ff00'];

  return (
    <group>
      {/* Warehouse Floor with grid */}
      <mesh position={[60, -0.1, 50]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 100, 24, 20]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* Floor grid lines */}
      <group>
        {[...Array(25)].map((_, i) => (
          <mesh key={`floor-line-x-${i}`} position={[0, 0.02, 15 + i * 3.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[120, 0.08]} />
            <meshBasicMaterial color="#333344" transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {[...Array(35)].map((_, i) => (
          <mesh key={`floor-line-z-${i}`} position={[15 + i * 3, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[100, 0.08]} />
            <meshBasicMaterial color="#333344" transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>

      {/* Aisle Labels on Floor */}
      {['A', 'B', 'C', 'D'].map((letter, idx) => (
        <group key={`aisle-label-${letter}`} position={[15 + idx * 28, 0.1, 5]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[8, 2]} />
            <meshBasicMaterial 
              color={aisleColors[idx]} 
              transparent 
              opacity={0.4} 
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Racking System - 4 Aisles */}
      {warehouseStructure.map((bin, idx) => {
        const itemCount = inventoryByLocation[bin.id] || 0;
        const materials = getBinMaterials(bin.id);
        const aisleColor = aisleColors[bin.aisleIndex % aisleColors.length];
        const isSelected = selectedBin === bin.id;
        const isHovered = highlightedAisle === bin.aisle;

        const binOpacity = isHovered || isSelected ? 1 : 0.9;
        const binScale = isSelected ? 1.05 : 1;

        return (
          <group 
            key={bin.id}
            onClick={(e) => {
              e.stopPropagation();
              onBinClick?.(bin);
            }}
            onPointerOver={() => setHighlightedAisle(bin.aisle)}
            onPointerOut={() => setHighlightedAisle(null)}
          >
            {/* Rack Frame - Vertical Uprights */}
            {bin.binIndex === 0 && bin.levelIndex === 0 && (
              <group>
                {/* Front upright */}
                <mesh 
                  position={[bin.position[0] - 1.1, bin.position[1] + 6.5, bin.position[2]]}
                  castShadow receiveShadow
                >
                  <cylinderGeometry args={[0.12, 0.12, 20, 8]} />
                  <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
                </mesh>
                {/* Back upright */}
                <mesh 
                  position={[bin.position[0] - 1.1, bin.position[1] + 6.5, bin.position[2] + 6]}
                  castShadow receiveShadow
                >
                  <cylinderGeometry args={[0.12, 0.12, 20, 8]} />
                  <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
                </mesh>
                {/* Cross beams */}
                {[0, 1, 2, 3].map((beamIdx) => (
                  <mesh key={`beam-${bin.id}-${beamIdx}`} 
                    position={[bin.position[0] - 1.1, 3 + beamIdx * 4.5 + 2.25, bin.position[2] + 3]}
                    castShadow receiveShadow
                  >
                    <boxGeometry args={[0.08, 0.15, 6.5]} />
                    <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.6} />
                  </mesh>
                ))}
              </group>
            )}

            {bin.binIndex === 5 && bin.levelIndex === 0 && (
              <group>
                {/* Front upright */}
                <mesh 
                  position={[bin.position[0] + 1.1, bin.position[1] + 6.5, bin.position[2]]}
                  castShadow receiveShadow
                >
                  <cylinderGeometry args={[0.12, 0.12, 20, 8]} />
                  <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
                </mesh>
                {/* Back upright */}
                <mesh 
                  position={[bin.position[0] + 1.1, bin.position[1] + 6.5, bin.position[2] + 6]}
                  castShadow receiveShadow
                >
                  <cylinderGeometry args={[0.12, 0.12, 20, 8]} />
                  <meshStandardMaterial color="#2a2a3a" roughness={0.3} metalness={0.6} />
                </mesh>
                {/* Cross beams */}
                {[0, 1, 2, 3].map((beamIdx) => (
                  <mesh key={`beam-right-${bin.id}-${beamIdx}`} 
                    position={[bin.position[0] + 1.1, 3 + beamIdx * 4.5 + 2.25, bin.position[2] + 3]}
                    castShadow receiveShadow
                  >
                    <boxGeometry args={[0.08, 0.15, 6.5]} />
                    <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.6} />
                  </mesh>
                ))}
              </group>
            )}

            {/* Horizontal Beams (Shelf Supports) */}
            {bin.binIndex === 0 && (
              <mesh 
                position={[bin.position[0], bin.position[1] - 0.2, bin.position[2] + 3]}
                castShadow receiveShadow
              >
                <boxGeometry args={[12.5, 0.15, 6.5]} />
                <meshStandardMaterial 
                  color={isSelected ? '#00ffff' : '#3a3a4a'} 
                  roughness={0.3} 
                  metalness={0.6}
                  emissive={isSelected ? '#00ffff' : '#000000'}
                  emissiveIntensity={isSelected ? 0.5 : 0}
                />
              </mesh>
            )}

            {/* Wire Mesh Decking */}
            <mesh 
              position={[bin.position[0], bin.position[1] - 1.3, bin.position[2] + 3]}
              castShadow receiveShadow
            >
              <boxGeometry args={[2.1, 0.05, 5.8]} />
              <meshStandardMaterial 
                color="#4a4a5a" 
                roughness={0.5} 
                metalness={0.7}
                transparent 
                opacity={0.7}
              />
            </mesh>

            {/* Pallet / Bin Container */}
            <mesh 
              position={bin.position}
              scale={[binScale, binScale, binScale]}
              castShadow receiveShadow
            >
              <boxGeometry args={[2, 2.4, 1.8]} />
              <meshStandardMaterial 
                color={materials.frame.color}
                emissive={materials.frame.emissive}
                emissiveIntensity={materials.frame.emissiveIntensity}
                roughness={0.4}
                metalness={0.2}
              />
            </mesh>

            {/* Pallet Base */}
            <mesh 
              position={[bin.position[0], bin.position[1] - 1.3, bin.position[2]]}
              castShadow receiveShadow
            >
              <boxGeometry args={[2, 0.3, 1.8]} />
              <meshStandardMaterial color="#5d4e37" roughness={0.6} metalness={0.1} />
            </mesh>

            {/* Pallet Top Slats */}
            {[0, 1].map((slatIdx) => (
              <mesh key={`pallet-slat-${bin.id}-${slatIdx}`} 
                position={[bin.position[0] - 0.5 + slatIdx * 1, bin.position[1] - 1.1, bin.position[2]]}
                castShadow receiveShadow
              >
                <boxGeometry args={[0.9, 0.1, 1.8]} />
                <meshStandardMaterial color="#6d5e47" roughness={0.6} metalness={0.1} />
              </mesh>
            ))}

            {/* Stored Items / Boxes on Pallet */}
            {itemCount > 0 && (
              <group>
                {[...Array(Math.min(4, Math.ceil(itemCount / 15)))].map((_, boxIdx) => {
                  const boxColors = ['#e86c4a', '#4ae88c', '#8c4ae8', '#e8c84a'];
                  return (
                    <mesh 
                      key={`box-${bin.id}-${boxIdx}`}
                      position={
                        boxIdx < 2 
                          ? [bin.position[0] - 0.5 + (boxIdx % 2) * 1, bin.position[1] + 1.2 + Math.floor(boxIdx / 2) * 0.7, bin.position[2]]
                          : [bin.position[0] - 0.3 + (boxIdx % 2) * 0.6, bin.position[1] + 1.9, bin.position[2] - 0.3 + Math.floor(boxIdx / 2) * 0.6]
                      }
                      castShadow receiveShadow
                    >
                      <boxGeometry args={[0.7, 0.6, 0.7]} />
                      <meshStandardMaterial 
                        color={boxColors[boxIdx % boxColors.length]}
                        roughness={0.3}
                        metalness={0.1}
                      />
                    </mesh>
                  );
                })}
              </group>
            )}

            {/* LED Indicator Strip */}
            <mesh 
              position={[bin.position[0], bin.position[1] + 1.4, bin.position[2] + 0.95]}
              castShadow
            >
              <boxGeometry args={[1.8, 0.15, 0.1]} />
              <meshStandardMaterial 
                color={itemCount === 0 ? '#333333' : materials.frame.emissive}
                emissive={itemCount === 0 ? '#000000' : materials.frame.emissive}
                emissiveIntensity={itemCount === 0 ? 0 : 1}
                transparent
                opacity={itemCount === 0 ? 0.3 : 1}
              />
            </mesh>

            {/* Bin Location Label */}
            <mesh 
              position={[bin.position[0], bin.position[1] - 1.8, bin.position[2] + 1]}
              castShadow
            >
              <planeGeometry args={[1.8, 0.4]} />
              <meshBasicMaterial 
                color={materials.label.color}
                transparent 
                opacity={materials.label.emissiveIntensity > 0 ? 1 : 0.6}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Quantity Indicator (for non-empty bins) */}
            {itemCount > 0 && (
              <mesh 
                position={[bin.position[0], bin.position[1] + 1.8, bin.position[2] + 0.96]}
                castShadow
              >
                <planeGeometry args={[0.8, 0.5]} />
                <meshBasicMaterial 
                  color="#ffffff"
                  transparent 
                  opacity={0.9}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Selection Highlight Ring */}
            {isSelected && (
              <mesh 
                position={bin.position}
                castShadow
              >
                <torusGeometry args={[1.5, 0.05, 8, 32]} rotation={[Math.PI / 2, 0, 0]} />
                <meshBasicMaterial 
                  color="#00ffff" 
                  transparent 
                  opacity={0.8}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Overhead Conveyor System */}
      <group>
        {/* Main conveyor track */}
        <mesh 
          position={[60, 25, 50]} 
          castShadow receiveShadow
        >
          <boxGeometry args={[110, 0.3, 2]} />
          <meshStandardMaterial color="#2a2a3a" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* Conveyor supports */}
        {[...Array(12)].map((_, i) => (
          <mesh key={`conveyor-support-${i}`} 
            position={[10 + i * 10, 12.5, 50]}
            castShadow receiveShadow
          >
            <cylinderGeometry args={[0.15, 0.15, 25, 8]} />
            <meshStandardMaterial color="#3a3a4a" roughness={0.3} metalness={0.6} />
          </mesh>
        ))}

        {/* Moving packages on conveyor */}
        {[...Array(8)].map((_, i) => (
          <ConveyorPackage key={`conveyor-pkg-${i}`} index={i} time={Date.now()} />
        ))}
      </group>

      {/* Safety Barriers */}
      <group>
        {['A', 'B', 'C', 'D'].map((letter, idx) => {
          const aisleX = 15 + idx * 28;
          return (
            <group key={`barrier-${letter}`}>
              {/* End of aisle barriers */}
              <mesh position={[aisleX - 6.5, 1, 12]} castShadow receiveShadow>
                <cylinderGeometry args={[0.2, 0.2, 2, 8]} />
                <meshStandardMaterial color="#ffcc00" roughness={0.3} metalness={0.2} />
              </mesh>
              <mesh position={[aisleX + 6.5, 1, 12]} castShadow receiveShadow>
                <cylinderGeometry args={[0.2, 0.2, 2, 8]} />
                <meshStandardMaterial color="#ffcc00" roughness={0.3} metalness={0.2} />
              </mesh>
              {/* Chain between barriers */}
              <mesh position={[aisleX, 1, 12]} castShadow>
                <torusGeometry args={[6.5, 0.03, 8, 32]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#ffcc00" roughness={0.3} metalness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function ConveyorPackage({ index, time }) {
  const packageColors = ['#e86c4a', '#4ae88c', '#8c4ae8', '#e8c84a', '#4a6fe8', '#e84a8c'];
  const color = packageColors[index % packageColors.length];
  const progress = ((time / 1000) * 0.5 + index * 0.125) % 1;
  const x = 10 + progress * 100;
  const y = 26;
  const z = 50;

  return (
    <mesh 
      position={[x, y, z]}
      castShadow receiveShadow
    >
      <boxGeometry args={[1.5, 1, 1.2]} />
      <meshStandardMaterial 
        color={color}
        roughness={0.3}
        metalness={0.1}
        emissive={color}
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

export default Warehouse;