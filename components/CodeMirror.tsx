
import React, { useState } from 'react';
import { Code, Play, CheckCircle, Terminal, Eye, EyeOff, FileCode, CheckCircle2, AlertCircle, Circle, Book, Box, Settings2, Repeat, Braces, ScanSearch, XCircle } from 'lucide-react';
import { SimulationState, CodeAnalysis, SectionStatus } from '../types';
import { compileSketch } from '../services/geminiService';

interface CodeMirrorProps {
  code: string;
  onChange: (val: string) => void;
  // Example Props
  showExample: boolean;
  onToggleExample: () => void;
  exampleCode: string;
  // Checklist Props
  codeAnalysis?: CodeAnalysis;
  // Action Props
  onValidate: () => void;
  isValidating: boolean;
}

const CodeMirror: React.FC<CodeMirrorProps> = ({ 
  code, 
  onChange,
  showExample,
  onToggleExample,
  exampleCode,
  codeAnalysis,
  onValidate,
  isValidating
}) => {
  const [simulation, setSimulation] = useState<SimulationState>({
    isRunning: false,
    logs: [],
    success: null
  });

  const handleSimulate = async () => {
    if (!code || code.trim().length === 0) return;

    // Reset and Start
    setSimulation({ isRunning: true, logs: ['Iniciando compilador...'], success: null });

    try {
        const result = await compileSketch(code);
        setSimulation({
            isRunning: false,
            logs: result.logs,
            success: result.success
        });
    } catch (e) {
        setSimulation({
            isRunning: false,
            logs: ['Error de comunicación con el compilador.'],
            success: false
        });
    }
  };

  const getStatusIcon = (status: SectionStatus) => {
      switch(status) {
          case 'complete': return <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />;
          case 'partial': return <AlertCircle className="w-3.5 h-3.5 text-yellow-500" />;
          default: return <Circle className="w-3.5 h-3.5 text-gray-600" />;
      }
  };

  const getStatusClass = (status: SectionStatus) => {
      switch(status) {
        case 'complete': return 'text-green-400 bg-green-500/10 border-green-500/20';
        case 'partial': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
        default: return 'text-gray-500 bg-white/5 border-white/5';
      }
  };

  return (
    <div className="flex flex-col h-full bg-code-bg rounded-xl shadow-lg border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="bg-white/5 p-4 border-b border-white/10 flex flex-col gap-3 flex-shrink-0">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
            <div className="p-2 bg-code-accent/20 rounded-full">
                <Code className="w-6 h-6 text-code-accent" />
            </div>
            <div>
                <h2 className="font-bold text-white text-lg">2. Código (C++)</h2>
                <p className="text-xs text-gray-400">Escribe tu solución aquí</p>
            </div>
            </div>
            
            <div className="flex items-center gap-2">
                {/* Validation Button */}
                <button 
                    onClick={onValidate}
                    disabled={isValidating}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 border
                        ${isValidating 
                            ? 'bg-white/5 border-white/10 text-gray-500 cursor-wait' 
                            : 'bg-mentor-accent/10 border-mentor-accent/30 text-mentor-accent hover:bg-mentor-accent hover:text-slate-900'}`}
                >
                    <ScanSearch className={`w-3.5 h-3.5 ${isValidating ? 'animate-pulse' : ''}`} />
                    <span className="hidden sm:inline">{isValidating ? '...' : 'Validar'}</span>
                </button>

                {/* Simulate Button */}
                <button
                    onClick={handleSimulate}
                    disabled={simulation.isRunning || !code}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        simulation.isRunning 
                        ? 'bg-yellow-500/20 text-yellow-500' 
                        : 'bg-code-accent/20 text-code-accent hover:bg-code-accent hover:text-slate-900'
                    }`}
                >
                    <Play className="w-3.5 h-3.5" fill="currentColor" />
                    <span className="hidden sm:inline">{simulation.isRunning ? 'Compilando...' : 'Probar'}</span>
                    <span className="sm:hidden">{simulation.isRunning ? '...' : 'Probar'}</span>
                </button>
            </div>
        </div>

        {/* Live Checklist (Code Structure) */}
        {codeAnalysis && (
            <div className="flex flex-wrap gap-2 mt-1">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(codeAnalysis.libraries)}`}>
                    {getStatusIcon(codeAnalysis.libraries)}
                    <Book className="w-3 h-3" />
                    <span>Librerías</span>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(codeAnalysis.definitions)}`}>
                    {getStatusIcon(codeAnalysis.definitions)}
                    <Box className="w-3 h-3" />
                    <span>Definiciones</span>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(codeAnalysis.setup)}`}>
                    {getStatusIcon(codeAnalysis.setup)}
                    <Settings2 className="w-3 h-3" />
                    <span>Setup</span>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(codeAnalysis.loop)}`}>
                    {getStatusIcon(codeAnalysis.loop)}
                    <Repeat className="w-3 h-3" />
                    <span>Loop</span>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(codeAnalysis.functions)}`}>
                    {getStatusIcon(codeAnalysis.functions)}
                    <Braces className="w-3 h-3" />
                    <span>Funciones</span>
                </div>
            </div>
        )}
      </div>

      {/* Editable Code Area */}
      <div className="flex-1 bg-[#1e1e2e] relative group flex overflow-hidden min-h-0">
         {/* Line Numbers */}
         <div className="w-12 bg-white/5 border-r border-white/5 text-right py-4 pr-3 pl-1 text-gray-600 font-mono text-sm select-none overflow-hidden">
            {code.split('\n').map((_, i) => (
              <div key={i} className="leading-6">{i + 1}</div>
            ))}
         </div>
         
         {/* Textarea */}
         <textarea
            value={code}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 bg-transparent p-4 font-mono text-sm text-gray-300 whitespace-pre leading-6 resize-none focus:outline-none custom-scrollbar"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
         />
      </div>

      {/* Simulation Console (Always visible but small) */}
      <div className="h-24 bg-black/40 border-t border-white/10 p-3 font-mono text-xs overflow-y-auto flex-shrink-0">
        <div className="flex items-center gap-2 text-gray-400 mb-2 uppercase tracking-wider text-[10px] font-bold">
            <Terminal className="w-3 h-3" />
            Consola de Simulación
        </div>
        {simulation.logs.length === 0 && <span className="text-gray-600 italic">Listo para compilar.</span>}
        {simulation.logs.map((log, i) => (
            <div key={i} className={`mb-1 ${log.includes('error') || log.includes('Error') ? 'text-red-400 font-bold' : 'text-gray-300'}`}>
                <span className="text-blue-400 mr-2 opacity-50">[{new Date().toLocaleTimeString()}]</span>
                {log}
            </div>
        ))}
        {simulation.success === true && (
            <div className="text-code-accent mt-2 flex items-center gap-2 font-bold animate-pulse">
                <CheckCircle className="w-3 h-3" />
                <span>Simulación activa. Robot operando.</span>
            </div>
        )}
        {simulation.success === false && (
            <div className="text-red-500 mt-2 flex items-center gap-2 font-bold">
                <XCircle className="w-3 h-3" />
                <span>Falló la compilación. Revisa la sintaxis.</span>
            </div>
        )}
      </div>

      {/* Example Code Section (Synced with IntentEditor) */}
      <div className={`border-t border-white/10 bg-black/20 flex flex-col flex-shrink-0 transition-all duration-300 ${showExample ? 'h-[30%]' : 'h-10'}`}>
        <div className="flex items-center justify-between px-4 py-2 bg-white/5">
            <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-code-accent" />
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Código de Ejemplo</span>
            </div>
            <button 
                onClick={onToggleExample}
                title={showExample ? "Ocultar ejemplo" : "Mostrar ejemplo"}
                className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
            >
                {showExample ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
        </div>
        
        {showExample && (
            <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
               <pre className="font-mono text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">
                   {exampleCode}
               </pre>
            </div>
        )}
      </div>

    </div>
  );
};

export default CodeMirror;
