"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { 
  OrbitControls, 
  useGLTF, 
  Center, 
  Resize, 
  Environment,
  PerspectiveCamera 
} from "@react-three/drei";
import { useMemo, Suspense, useRef, useState, useEffect } from "react";
import * as THREE from "three";

// mapping: 0: Healthy, 1: Schizophrenia, 2: Bipolar, 3: ADHD
interface BrainProps {
  prediction: number; 
}

function BrainModel({ prediction, onSelect }: { prediction: number; onSelect: (pos: THREE.Vector3, name: string) => void }) {
  const { scene } = useGLTF("/models/human_brain.glb");
  
  const hotspot = useMemo(() => {
    const pos = new THREE.Vector3();
    switch(prediction) {
      case 1: pos.set(0, 45, 25); break;   // Schizophrenia: Frontal
      case 2: pos.set(15, 15, 5); break;  // Bipolar: Limbic/Amygdala Area
      case 3: pos.set(0, 25, 10); break;  // ADHD: Subcortical/Striatum
      default: pos.set(0, -10, -30); break; // Healthy: Occipital
    }
    return pos;
  }, [prediction]);

  useEffect(() => {
    // 0: Blue, 1: Cobalt, 2: Violet, 3: Cyan
    const colors = ["#4169E1", "#0047ab", "#8a2be2", "#00ffff"];
    const colorHighlight = new THREE.Color(colors[prediction] || colors[0]);
    const colorBase = new THREE.Color("#ffffff"); 

    scene.traverse((child: any) => {
      if (child.isMesh) {
        const geometry = child.geometry;
        const positions = geometry.attributes.position;
        const vertexColors = new Float32Array(positions.count * 3);

        for (let i = 0; i < positions.count; i++) {
          const vertex = new THREE.Vector3(positions.getX(i), positions.getY(i), positions.getZ(i));
          const dist = vertex.distanceTo(hotspot);
          const intensity = Math.pow(Math.max(0, 1 - dist / 75), 1.5); 
          const finalColor = new THREE.Color().lerpColors(colorBase, colorHighlight, intensity);
          vertexColors[i * 3] = finalColor.r;
          vertexColors[i * 3 + 1] = finalColor.g;
          vertexColors[i * 3 + 2] = finalColor.b;
        }

        geometry.setAttribute('color', new THREE.BufferAttribute(vertexColors, 3));
        child.material = new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          transmission: (prediction === 2 || prediction === 3) ? 0.6 : 0.3, // Higher for inner regions
          thickness: 1.2,
          roughness: 0.3,
          side: THREE.DoubleSide,
        });
      }
    });
  }, [scene, prediction, hotspot]);

  return (
    <Center top>
      <Resize>
        <primitive 
          object={scene} 
          rotation={[-Math.PI / 2, 0, 0]} 
          onClick={(e: any) => {
            e.stopPropagation();
            const names = ["Primary Occipital", "Frontal Cortex", "Limbic Circuit", "Subcortical Nuclei"];
            onSelect(hotspot, names[prediction] || "Neural Node");
          }}
        />
      </Resize>
    </Center>
  );
}

export default function BrainVisualizer({ prediction }: BrainProps) {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const diagnosticData = useMemo(() => {
    switch(prediction) {
      case 1: return { title: "Schizophrenia", label: "Frontal Dysconnectivity", color: "text-blue-500", desc: "Attention weights indicate structural variance in the prefrontal cortex." };
      case 2: return { title: "Bipolar Disorder", label: "Limbic Modulation", color: "text-purple-500", desc: "Clustering detected in internal circuits associated with emotional regulation." };
      case 3: return { title: "ADHD", label: "Subcortical Drive", color: "text-cyan-400", desc: "Metabolic variance identified in deep nodes linked to executive function." };
      default: return { title: "Healthy Control", label: "Baseline Stability", color: "text-green-400", desc: "No diagnostic anomalies detected. Neural connectivity remains within standard range." };
    }
  }, [prediction]);

  return (
    <div className="relative w-full max-w-5xl aspect-video mx-auto bg-[#020617] rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl">
      <div className="absolute inset-0 z-0">
        <Canvas dpr={[1, 2]}>
          <Suspense fallback={null}>
            <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={35} />
            <Environment preset="city" />
            <ambientLight intensity={1.5} />
            <group scale={2.4}>
              <BrainModel key={prediction} prediction={prediction} onSelect={(_, name) => setSelectedRegion(name)} />
            </group>
            <OrbitControls enablePan={false} minDistance={2} maxDistance={8} />
          </Suspense>
        </Canvas>
      </div>

      <div className="absolute top-8 left-10 z-10 pointer-events-none">
        <h2 className="text-white font-black italic tracking-tighter text-2xl uppercase">Neuro-Scan Alpha</h2>
        <p className={`text-[10px] font-bold tracking-[0.3em] uppercase ${diagnosticData.color}`}>
          {diagnosticData.title} Mapping
        </p>
      </div>

      {selectedRegion && (
        <div className="absolute right-8 top-8 bottom-8 w-80 z-20 bg-slate-950/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="flex justify-between items-center mb-6">
            <span className={`text-[9px] font-black uppercase tracking-widest ${diagnosticData.color}`}>{diagnosticData.label}</span>
            <button onClick={() => setSelectedRegion(null)} className="text-slate-500 hover:text-white text-xs font-bold">CLOSE ✕</button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <h3 className="text-2xl font-black italic text-white tracking-tighter uppercase mb-4 leading-none">{selectedRegion}</h3>
            <div className="space-y-6 text-slate-300 text-sm leading-relaxed">
              <p>{diagnosticData.desc}</p>
              <div className={`p-4 rounded-2xl border ${prediction === 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-blue-500/10 border-blue-500/20'}`}>
                <p className={`text-[10px] font-bold uppercase mb-2 ${prediction === 0 ? 'text-green-400' : 'text-blue-400'}`}>Clinical Insight</p>
                <p className="text-xs leading-normal italic">
                  {prediction === 0 
                    ? "Connectivity analysis shows optimal balance across primary cortical nodes." 
                    : `X-Ray visualization reveals ${diagnosticData.title} biomarkers localized in the ${selectedRegion}.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
}

useGLTF.preload("/models/human_brain.glb");