import React, { useState } from 'react';
import { Html } from '@react-three/drei';
import { HotspotData } from '../types';

interface HotspotsProps {
  data: HotspotData[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  visible: boolean;
}

export const Hotspots: React.FC<HotspotsProps> = ({ data, onSelect, selectedId, visible }) => {
  if (!visible) return null;

  return (
    <>
      {data.map((hotspot) => (
        <group key={hotspot.id} position={hotspot.position}>
          <Html center distanceFactor={10} zIndexRange={[100, 0]}>
            <div className="relative group">
              {/* Hotspot Dot */}
              <button
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect(hotspot.id);
                }}
                className={`
                  w-6 h-6 rounded-full border-2 border-white shadow-[0_0_10px_rgba(56,189,248,0.8)]
                  flex items-center justify-center transition-all duration-300
                  ${selectedId === hotspot.id ? 'bg-cyan-500 scale-125' : 'bg-black/50 hover:bg-cyan-400 hover:scale-110'}
                `}
              >
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
              </button>

              {/* Tooltip Card */}
              {selectedId === hotspot.id && (
                <div className="absolute left-8 top-0 w-64 p-4 bg-slate-900/95 backdrop-blur-md border border-cyan-500/30 rounded-lg shadow-2xl text-left pointer-events-none transform transition-all duration-300 origin-left">
                  <h3 className="text-cyan-400 font-bold text-sm uppercase tracking-wider mb-1">
                    {hotspot.title}
                  </h3>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {hotspot.description}
                  </p>
                  <div className="mt-2 h-0.5 w-full bg-gradient-to-r from-cyan-500/50 to-transparent" />
                </div>
              )}
            </div>
          </Html>
        </group>
      ))}
    </>
  );
};
