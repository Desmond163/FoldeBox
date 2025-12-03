import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Stars } from '@react-three/drei';
import { FoldeBoxModel } from './components/FoldeBoxModel';
import { Overlay } from './components/Overlay';

const App: React.FC = () => {
  const [exploded, setExploded] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);

  return (
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0">
        <Canvas shadows camera={{ position: [4, 3, 5], fov: 35 }}>
          <fog attach="fog" args={['#0f172a', 5, 20]} />
          
          <Suspense fallback={null}>
            <Environment preset="city" />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            
            <group position={[0, -0.5, 0]}>
                <FoldeBoxModel 
                    exploded={exploded} 
                    selectedHotspot={selectedHotspot} 
                    onHotspotSelect={setSelectedHotspot} 
                />
            </group>
            
            <ContactShadows position={[0, -1, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
          </Suspense>

          <OrbitControls 
            enablePan={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2}
            minDistance={3}
            maxDistance={12}
            autoRotate={!exploded && !selectedHotspot}
            autoRotateSpeed={0.5}
            onStart={() => setSelectedHotspot(null)} // Clear selection on interaction
          />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <Overlay 
        exploded={exploded} 
        setExploded={setExploded} 
        selectedHotspot={selectedHotspot}
      />
    </div>
  );
};

export default App;
