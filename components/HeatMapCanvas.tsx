import React, { useEffect, useRef } from 'react';

interface HeatMapCanvasProps {
  data: Float32Array;
  resolution: number;
  title: string;
}

// Simple Jet-like colormap interpolation
const getJetColor = (val: number) => {
  // val is 0 to 1
  let r, g, b;
  const v = Math.max(0, Math.min(1, val));

  if (v < 0.25) {
    // Blue to Cyan
    r = 0;
    g = Math.floor(255 * (v / 0.25));
    b = 255;
  } else if (v < 0.5) {
    // Cyan to Green
    r = 0;
    g = 255;
    b = Math.floor(255 * (1 - (v - 0.25) / 0.25));
  } else if (v < 0.75) {
    // Green to Yellow
    r = Math.floor(255 * ((v - 0.5) / 0.25));
    g = 255;
    b = 0;
  } else {
    // Yellow to Red
    r = 255;
    g = Math.floor(255 * (1 - (v - 0.75) / 0.25));
    b = 0;
  }
  return [r, g, b];
};

export const HeatMapCanvas: React.FC<HeatMapCanvasProps> = ({ data, resolution, title }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(resolution, resolution);
    
    // Normalize data for display (0 to 1) roughly
    let min = Infinity;
    let max = -Infinity;
    for(let i=0; i<data.length; i++) {
        if(data[i] < min) min = data[i];
        if(data[i] > max) max = data[i];
    }
    const range = max - min || 1;

    for (let i = 0; i < data.length; i++) {
      const normalized = (data[i] - min) / range;
      const [r, g, b] = getJetColor(normalized);
      const idx = i * 4;
      imgData.data[idx] = r;
      imgData.data[idx + 1] = g;
      imgData.data[idx + 2] = b;
      imgData.data[idx + 3] = 255; // Alpha
    }

    // Use a temporary canvas to scale up without blurring too much (pixelated look)
    // or draw direct. Since resolution is 64x64, let's draw it small then let CSS scale it, 
    // but ensure image-rendering is pixelated or clean.
    ctx.putImageData(imgData, 0, 0);

  }, [data, resolution]);

  return (
    <div className="flex flex-col items-center gap-2">
      <h3 className="text-slate-400 text-sm font-mono tracking-wider">{title}</h3>
      <div className="relative p-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl">
        <canvas
          ref={canvasRef}
          width={resolution}
          height={resolution}
          className="w-full h-auto aspect-square rendering-pixelated rounded"
          style={{ imageRendering: 'pixelated', width: '200px', height: '200px' }}
        />
      </div>
    </div>
  );
};
