import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { Hotspots } from './Hotspots';
import { HotspotData } from '../types';

interface FoldeBoxModelProps {
  exploded: boolean;
  onHotspotSelect: (id: string) => void;
  selectedHotspot: string | null;
}

const HOTSPOTS: HotspotData[] = [
  { id: 'gpu', position: [0.5, 0.2, 0], title: 'Neural Core', description: 'NVIDIA RTX 5080 Enterprise Edition for maximum inference throughput.' },
  { id: 'storage', position: [-0.5, 0.2, 0.5], title: 'Secure Storage', description: '4x NVMe Gen5 Slots. Up to 8TB of encrypted local storage.' },
  { id: 'cooling', position: [0, 1.1, -0.8], title: 'Silent Airflow', description: 'Precision engineered negative-pressure cooling system.' },
  { id: 'io', position: [0, -0.4, 1.55], title: 'Connectivity', description: 'Dual 10GbE SFP+ and Dedicated Management LAN.' },
];

export const FoldeBoxModel: React.FC<FoldeBoxModelProps> = ({ exploded, onHotspotSelect, selectedHotspot }) => {
  const topCaseRef = useRef<THREE.Group>(null);
  const internalsRef = useRef<THREE.Group>(null);
  const textRef = useRef<THREE.Group>(null);

  // Materials
  const chassisMaterial = new THREE.MeshStandardMaterial({
    color: '#1a1a1a', // Matte Black
    roughness: 0.3,
    metalness: 0.8,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.2,
    metalness: 0.9,
  });

  const pcbMaterial = new THREE.MeshStandardMaterial({
    color: '#064e3b', // Dark Green
    roughness: 0.6,
    metalness: 0.4,
  });

  const lightMaterial = new THREE.MeshStandardMaterial({
    color: '#06b6d4',
    emissive: '#06b6d4',
    emissiveIntensity: 2,
    toneMapped: false,
  });

  useFrame((state, delta) => {
    if (topCaseRef.current && internalsRef.current && textRef.current) {
      // Smooth animation for exploded view
      const targetY = exploded ? 2.5 : 0;
      const targetScale = exploded ? 0.95 : 1;
      
      topCaseRef.current.position.y = THREE.MathUtils.lerp(topCaseRef.current.position.y, targetY, delta * 4);
      internalsRef.current.position.y = THREE.MathUtils.lerp(internalsRef.current.position.y, exploded ? 0.5 : 0, delta * 4);
      
      // Floating animation when exploded
      if (exploded) {
         internalsRef.current.rotation.y += delta * 0.1;
      } else {
         internalsRef.current.rotation.y = THREE.MathUtils.lerp(internalsRef.current.rotation.y, 0, delta * 4);
      }
    }
  });

  return (
    <group dispose={null}>
      
      {/* --- BOTTOM CHASSIS --- */}
      <group position={[0, -0.5, 0]}>
        {/* Main Base */}
        <RoundedBox args={[3, 1, 3]} radius={0.05} smoothness={4} material={chassisMaterial} castShadow receiveShadow />
        
        {/* Front Panel Ports Area */}
        <group position={[0, 0, 1.51]}>
            <mesh position={[0.5, 0, 0]} material={accentMaterial}>
                <planeGeometry args={[2.8, 0.8]} />
            </mesh>
            {/* IO Ports visual representation */}
            <mesh position={[-0.8, 0.2, 0.02]} rotation={[0,0,0]} material={new THREE.MeshStandardMaterial({ color: '#333' })}>
                <boxGeometry args={[0.6, 0.2, 0.1]} />
            </mesh>
            <mesh position={[-0.8, -0.2, 0.02]} rotation={[0,0,0]} material={new THREE.MeshStandardMaterial({ color: '#333' })}>
                <boxGeometry args={[0.6, 0.2, 0.1]} />
            </mesh>
        </group>

        {/* Branding on side */}
        <group position={[1.51, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
             <Text 
                font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
                fontSize={0.25} 
                letterSpacing={0.05}
                color="white"
                anchorX="center" 
                anchorY="middle"
             >
                FoldeBox
            </Text>
        </group>
      </group>

      {/* --- INTERNAL COMPONENTS (Visible on explode) --- */}
      <group ref={internalsRef}>
        {/* Motherboard */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} material={pcbMaterial}>
          <planeGeometry args={[2.8, 2.8]} />
        </mesh>

        {/* GPU Block */}
        <group position={[0.5, 0.3, 0]}>
            <RoundedBox args={[1, 0.4, 2.5]} radius={0.02} smoothness={4} material={accentMaterial} castShadow />
            <Text 
                position={[0, 0.21, 0]} 
                rotation={[-Math.PI/2, 0, Math.PI/2]} 
                fontSize={0.15} 
                color="#888"
            >
                NVIDIA RTX
            </Text>
            {/* Light Strip on GPU */}
            <mesh position={[0.51, 0, 0]} material={lightMaterial}>
                <boxGeometry args={[0.02, 0.1, 2.0]} />
            </mesh>
        </group>

        {/* RAM Modules */}
        <group position={[-0.5, 0.2, -0.5]}>
             {[0, 1, 2, 3].map(i => (
                 <mesh key={i} position={[i * 0.15, 0, 0]} material={new THREE.MeshStandardMaterial({ color: '#333', roughness: 0.2 })}>
                     <boxGeometry args={[0.05, 0.3, 1]} />
                 </mesh>
             ))}
        </group>
        
        {/* CPU/Cooler Block */}
        <group position={[-0.5, 0.15, 0.5]}>
            <RoundedBox args={[0.8, 0.3, 0.8]} radius={0.05} material={new THREE.MeshStandardMaterial({ color: '#222' })} />
            <mesh position={[0, 0.16, 0]} rotation={[-Math.PI/2, 0, 0]} material={lightMaterial}>
                 <ringGeometry args={[0.2, 0.25, 32]} />
            </mesh>
        </group>

        {/* Hotspots attached to internals */}
        <Hotspots 
            data={HOTSPOTS} 
            visible={exploded} 
            onSelect={onHotspotSelect} 
            selectedId={selectedHotspot} 
        />
      </group>

      {/* --- TOP CHASSIS (LID) --- */}
      <group ref={topCaseRef} position={[0, 0.5, 0]}>
        <RoundedBox args={[3, 1, 3]} radius={0.05} smoothness={4} material={chassisMaterial} castShadow receiveShadow />
        
        {/* Top Vent Pattern */}
        <group position={[0, 0.51, 0]}>
            <mesh rotation={[-Math.PI/2, 0, 0]} material={new THREE.MeshStandardMaterial({ color: '#000' })}>
                <planeGeometry args={[2.5, 2.5]} />
            </mesh>
             {/* Subtle Glow under vent */}
             <pointLight position={[0, -0.2, 0]} intensity={1} color="#06b6d4" distance={2} />
        </group>

        {/* Front Panel Stripe/Status Light */}
        <mesh position={[0, 0, 1.51]} material={lightMaterial}>
            <boxGeometry args={[2.8, 0.05, 0.02]} />
        </mesh>
        
         {/* Hotspots attached to exterior */}
         <Hotspots 
            data={HOTSPOTS.filter(h => h.id === 'io' || h.id === 'cooling')} 
            visible={!exploded} 
            onSelect={onHotspotSelect} 
            selectedId={selectedHotspot} 
        />
      </group>

    </group>
  );
};
