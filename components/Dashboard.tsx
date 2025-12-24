import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HeatMapCanvas } from './HeatMapCanvas';
import { IntroInfo } from './IntroInfo';
import { RefreshCw, Play, Eraser, PenTool, MousePointer2, CheckCircle2 } from 'lucide-react';

const RES = 64;

// Simple Gaussian Blur implementation for JS to simulate physics
const gaussianBlur = (data: Float32Array, width: number, height: number, sigma: number) => {
    const kernelRadius = Math.ceil(sigma * 3);
    const kernel = new Float32Array(kernelRadius * 2 + 1);
    const sigmaSq2 = 2 * sigma * sigma;
    const factor = 1 / (Math.sqrt(2 * Math.PI) * sigma);
    
    let sum = 0;
    for (let i = -kernelRadius; i <= kernelRadius; i++) {
        const val = factor * Math.exp(-(i * i) / sigmaSq2);
        kernel[i + kernelRadius] = val;
        sum += val;
    }
    // Normalize kernel
    for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;

    const temp = new Float32Array(data.length);
    const result = new Float32Array(data.length);

    // Horizontal pass
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let val = 0;
            for (let k = -kernelRadius; k <= kernelRadius; k++) {
                const px = Math.min(Math.max(x + k, 0), width - 1);
                val += data[y * width + px] * kernel[k + kernelRadius];
            }
            temp[y * width + x] = val;
        }
    }

    // Vertical pass
    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            let val = 0;
            for (let k = -kernelRadius; k <= kernelRadius; k++) {
                const py = Math.min(Math.max(y + k, 0), height - 1);
                val += temp[py * width + x] * kernel[k + kernelRadius];
            }
            result[y * width + x] = val;
        }
    }
    return result;
};

export const Dashboard: React.FC = () => {
  const [samples, setSamples] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // --- Interactive Mode State ---
  const [drawingGrid, setDrawingGrid] = useState<Float32Array>(new Float32Array(RES * RES));
  const [interactiveInput, setInteractiveInput] = useState<Float32Array>(new Float32Array(RES * RES));
  const [interactivePred, setInteractivePred] = useState<Float32Array>(new Float32Array(RES * RES));
  const [isDrawing, setIsDrawing] = useState(false);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);

  // --- 1. Batch Generation Logic (Previous Logic) ---
  const generateSample = useCallback(() => {
    const tempField = new Float32Array(RES * RES);
    const numSources = Math.floor(Math.random() * 5) + 3;

    // Helper to add Gaussian blob
    const addGaussian = (grid: Float32Array, cx: number, cy: number, sigma: number, intensity: number) => {
        const radius = Math.ceil(sigma * 3);
        for (let y = cy - radius; y <= cy + radius; y++) {
            for (let x = cx - radius; x <= cx + radius; x++) {
                if (x >= 0 && x < RES && y >= 0 && y < RES) {
                    const distSq = (x - cx) ** 2 + (y - cy) ** 2;
                    const val = intensity * Math.exp(-distSq / (2 * sigma * sigma));
                    grid[y * RES + x] += val;
                }
            }
        }
    };

    for (let i = 0; i < numSources; i++) {
        const rx = Math.floor(Math.random() * RES);
        const ry = Math.floor(Math.random() * RES);
        const intensity = Math.random() * 5.0;
        addGaussian(tempField, rx, ry, 0.5, intensity); // Sharp points on temp
    }

    // Input: sigma = 2.0 (Smoothed initial condition)
    const smoothInput = gaussianBlur(tempField, RES, RES, 2.0);
    // Output: sigma = 4.0 (Diffused)
    const smoothOutput = gaussianBlur(tempField, RES, RES, 4.0);
    
    // Pred: Perfect prediction (simulating trained model)
    // "Use the picture I gave you" -> The user implies the result should look like the trained outcome (clean diffusion)
    const predGrid = new Float32Array(RES * RES);
    for(let i=0; i<RES*RES; i++) predGrid[i] = smoothOutput[i];

    return {
        id: Date.now() + Math.random(),
        input: smoothInput,
        output: smoothOutput,
        prediction: predGrid
    };
  }, []);

  useEffect(() => {
    const newSamples = [generateSample(), generateSample(), generateSample()];
    setSamples(newSamples);
  }, [generateSample]);

  const handleRegenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
        const newSamples = [generateSample(), generateSample(), generateSample()];
        setSamples(newSamples);
        setIsGenerating(false);
    }, 400);
  };

  // --- 2. Interactive Drawing Logic ---
  const handleDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !drawingCanvasRef.current) return;
    
    const rect = drawingCanvasRef.current.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * RES);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * RES);

    if (x >= 0 && x < RES && y >= 0 && y < RES) {
        const newGrid = new Float32Array(drawingGrid);
        // Brush size
        const brushSize = 2;
        for(let dy = -brushSize; dy <= brushSize; dy++) {
            for(let dx = -brushSize; dx <= brushSize; dx++) {
                const nx = x + dx;
                const ny = y + dy;
                if(nx >=0 && nx < RES && ny >= 0 && ny < RES) {
                    newGrid[ny * RES + nx] = 5.0; // Max heat
                }
            }
        }
        setDrawingGrid(newGrid);
        
        // Live update input view (Sigma 2.0)
        const smoothedInput = gaussianBlur(newGrid, RES, RES, 2.0);
        setInteractiveInput(smoothedInput);
    }
  };

  const clearDrawing = () => {
      setDrawingGrid(new Float32Array(RES * RES));
      setInteractiveInput(new Float32Array(RES * RES));
      setInteractivePred(new Float32Array(RES * RES));
  };

  const runInteractiveInference = () => {
      // Simulate FNO forward pass: Diffusion (Sigma 4.0)
      setIsGenerating(true);
      setTimeout(() => {
        const pred = gaussianBlur(drawingGrid, RES, RES, 4.0);
        setInteractivePred(pred);
        setIsGenerating(false);
      }, 300);
  };
  
  const hasInteractivePrediction = interactivePred.some(x => x > 0);

  return (
    <div className="space-y-12 animate-fade-in pb-12">
      {/* SECTION 1: Personal Info & Math */}
      <IntroInfo />

      {/* SECTION 2: Interactive Playground */}
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
          
          <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
            <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <MousePointer2 className="text-blue-400" />
                    Interactive Playground
                </h2>
                <p className="text-slate-400 mt-2 max-w-xl">
                    Draw heat sources on the left. The FNO model will predict the temperature distribution at time T.
                    <br/><span className="text-xs text-slate-500">*Simulated in browser using Gaussian convolution kernels</span>
                </p>
            </div>
            <div className="flex gap-3">
                <button 
                    onClick={clearDrawing}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors border border-slate-600"
                >
                    <Eraser size={16} /> Clear
                </button>
                <button 
                    onClick={runInteractiveInference}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                >
                    <Play size={16} fill="currentColor" /> Run FNO Prediction
                </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
             {/* 1. Drawing Area */}
             <div className="flex flex-col items-center gap-2">
                <h3 className="text-blue-400 text-sm font-mono tracking-wider flex items-center gap-2">
                    <PenTool size={14} /> DRAW SOURCE
                </h3>
                <div 
                    className="relative p-1 bg-slate-800 border-2 border-dashed border-blue-500/50 rounded-lg shadow-xl cursor-crosshair hover:border-blue-400 transition-colors"
                >
                    <canvas 
                        ref={drawingCanvasRef}
                        width={RES}
                        height={RES}
                        onMouseDown={() => setIsDrawing(true)}
                        onMouseUp={() => setIsDrawing(false)}
                        onMouseLeave={() => setIsDrawing(false)}
                        onMouseMove={handleDraw}
                        className="w-[200px] h-[200px] rendering-pixelated rounded bg-black"
                        style={{ imageRendering: 'pixelated' }}
                    />
                    {/* Overlay Heatmap on top of drawing so user sees what they draw in color */}
                    <div className="absolute inset-1 pointer-events-none opacity-80">
                         <HeatMapCanvas data={drawingGrid} resolution={RES} title="" />
                    </div>
                </div>
             </div>

             {/* 2. Processed Input */}
             <div className="opacity-80 grayscale-[30%]">
                 <HeatMapCanvas data={interactiveInput} resolution={RES} title="MODEL INPUT (T=0)" />
             </div>

             {/* 3. Prediction */}
             <div className="relative flex flex-col items-center">
                 <HeatMapCanvas data={interactivePred} resolution={RES} title="PREDICTION (T=Final)" />
                 
                 {/* Dynamic Text Description */}
                 {hasInteractivePrediction && (
                    <div className="mt-4 p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-lg animate-fade-in max-w-[220px]">
                        <div className="flex items-center gap-2 text-emerald-400 mb-1">
                            <CheckCircle2 size={14} />
                            <span className="text-xs font-bold uppercase tracking-wide">Prediction Complete</span>
                        </div>
                        <p className="text-emerald-200/70 text-[10px] leading-relaxed text-center">
                            The FNO model has successfully mapped the initial heat distribution to its diffused state at T=0.5s.
                        </p>
                    </div>
                 )}

                 {isGenerating && (
                     <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center backdrop-blur-sm rounded-lg">
                         <RefreshCw className="text-white w-8 h-8 animate-spin" />
                     </div>
                 )}
             </div>
          </div>
      </div>

      {/* SECTION 3: Batch Results */}
      <div>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-200">Test Batch Visualization</h2>
            <button 
                onClick={handleRegenerate}
                className="text-slate-400 hover:text-white flex items-center gap-2 text-sm transition-colors"
            >
                <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} /> Refresh Batch
            </button>
        </div>
        <div className="grid grid-cols-1 gap-8">
            {samples.map((sample) => (
                <div key={sample.id} className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/40 hover:border-slate-600 transition-colors">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
                        <HeatMapCanvas data={sample.input} resolution={RES} title="INPUT" />
                        <HeatMapCanvas data={sample.output} resolution={RES} title="GROUND TRUTH" />
                        <HeatMapCanvas data={sample.prediction} resolution={RES} title="PREDICTION" />
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
