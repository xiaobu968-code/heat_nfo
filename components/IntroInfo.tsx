import React from 'react';
import { GraduationCap, BookOpen, Sigma } from 'lucide-react';

export const IntroInfo: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
      {/* Profile Card */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-xl font-bold text-white">李</span>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">李小布 (Li Xiaobu)</h3>
            <p className="text-blue-400 text-sm font-medium">Master of Mathematics</p>
          </div>
        </div>
        <div className="space-y-3 text-slate-300 text-sm">
          <div className="flex items-center gap-2">
            <GraduationCap size={16} className="text-slate-400" />
            <span>Nanjing University of Posts and Telecommunications (NJUPT)</span>
          </div>
          <p className="text-slate-400 text-xs mt-4 leading-relaxed border-t border-slate-700 pt-3">
            Specializing in Partial Differential Equations (PDEs) and Scientific Machine Learning (SciML). 
            This project demonstrates the application of Fourier Neural Operators to accelerate heat transfer simulations.
          </p>
        </div>
      </div>

      {/* Physics Equation Card */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm flex flex-col justify-center">
        <div className="flex items-center gap-2 mb-3 text-emerald-400">
            <BookOpen size={18} />
            <h3 className="font-semibold">Governing Equation</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
            The 2D Heat Diffusion Equation models how temperature distribution evolves over time.
        </p>
        <div className="bg-slate-900/80 rounded-lg p-4 text-center border border-slate-700/50">
            <div className="font-serif text-2xl text-slate-200 tracking-wider">
                ∂u/∂t = α∇²u
            </div>
            <div className="text-xs text-slate-500 mt-2 font-mono">
                u(x, y, 0) = u₀(x, y)
            </div>
        </div>
      </div>

      {/* FNO Architecture Card */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm flex flex-col justify-center">
        <div className="flex items-center gap-2 mb-3 text-purple-400">
            <Sigma size={18} />
            <h3 className="font-semibold">Fourier Neural Operator</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
            Unlike standard CNNs, FNO learns the operator in the frequency domain, making it resolution-invariant.
        </p>
         <div className="bg-slate-900/80 rounded-lg p-3 text-center border border-slate-700/50">
            <div className="font-serif text-lg text-slate-300">
                 (K(ϕ)v)(x) = F⁻¹(R · F(v))(x)
            </div>
            <p className="text-[10px] text-slate-500 mt-2">
                Spectral Convolution Layer
            </p>
        </div>
      </div>
    </div>
  );
};
