
import React from 'react';
import { PenTool, Lightbulb, RotateCcw, Copy, Eye, EyeOff, CheckCircle2, Circle, AlertCircle, Book, ScanSearch } from 'lucide-react';
import { DEFAULT_INTENT_PLACEHOLDER } from '../constants';
import { PlanAnalysis, SectionStatus } from '../types';

interface IntentEditorProps {
  value: string;
  onChange: (val: string) => void;
  // Example Props
  showExample: boolean;
  onToggleExample: () => void;
  exampleText: string;
  onRefreshExample: () => void;
  isLoadingExample: boolean;
  // Checklist Props
  planAnalysis: PlanAnalysis;
  // Action Props
  onValidate: () => void;
  isValidating: boolean;
}

const IntentEditor: React.FC<IntentEditorProps> = ({ 
  value, 
  onChange,
  showExample,
  onToggleExample,
  exampleText,
  onRefreshExample,
  isLoadingExample,
  planAnalysis,
  onValidate,
  isValidating
}) => {

  const handleCopyExample = () => {
      onChange(exampleText);
  };

  const getStatusIcon = (status: SectionStatus) => {
      switch(status) {
          case 'complete': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
          case 'partial': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
          default: return <Circle className="w-4 h-4 text-gray-600" />;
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
    <div className="flex flex-col h-full bg-intent-bg rounded-xl shadow-lg border border-white/10 overflow-hidden relative">
      {/* Header */}
      <div className="bg-white/5 p-4 border-b border-white/10 flex flex-col gap-3 flex-shrink-0">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
            <div className="p-2 bg-intent-accent/20 rounded-full">
                <PenTool className="w-6 h-6 text-intent-accent" />
            </div>
            <div>
                <h2 className="font-bold text-white text-lg">1. Plan de Ingeniería</h2>
                <p className="text-xs text-gray-400">Objetivo &rarr; Materiales &rarr; Conexiones &rarr; Lógica &rarr; Librerías</p>
            </div>
            </div>

            {/* Validation Button (Consistent with Monitor) */}
            <button 
                onClick={onValidate}
                disabled={isValidating}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all duration-200
                    ${isValidating 
                        ? 'bg-white/5 border-white/10 text-gray-500 cursor-wait' 
                        : 'bg-mentor-accent/10 border-mentor-accent/30 text-mentor-accent hover:bg-mentor-accent hover:text-slate-900'}`}
            >
                <ScanSearch className={`w-3.5 h-3.5 ${isValidating ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline">{isValidating ? '...' : 'Validar'}</span>
            </button>
        </div>

        {/* Live Checklist */}
        <div className="flex flex-wrap gap-2 mt-1">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(planAnalysis.objective)}`}>
                {getStatusIcon(planAnalysis.objective)}
                <span>Objetivo</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(planAnalysis.materials)}`}>
                {getStatusIcon(planAnalysis.materials)}
                <span>Materiales</span>
            </div>
             <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(planAnalysis.connections)}`}>
                {getStatusIcon(planAnalysis.connections)}
                <span>Conexiones</span>
            </div>
             <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(planAnalysis.logic)}`}>
                {getStatusIcon(planAnalysis.logic)}
                <span>Lógica</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors duration-300 ${getStatusClass(planAnalysis.libraries)}`}>
                {getStatusIcon(planAnalysis.libraries)}
                <Book className="w-3 h-3" />
                <span>Librerías</span>
            </div>
        </div>
      </div>

      {/* Main Text Area */}
      <div className="flex-1 p-4 relative min-h-0">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={DEFAULT_INTENT_PLACEHOLDER}
          className="w-full h-full bg-transparent text-lg text-white resize-none focus:outline-none font-sans leading-relaxed placeholder-white/20 custom-scrollbar"
          spellCheck={false}
        />
      </div>

      {/* Example Section (Collapsible) */}
      <div className={`border-t border-white/10 bg-black/20 flex flex-col flex-shrink-0 transition-all duration-300 ${showExample ? 'h-[35%]' : 'h-10'}`}>
        <div className="flex items-center justify-between px-4 py-2 bg-white/5">
            <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-yellow-400" />
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Ejemplo de Inspiración</span>
            </div>
            <div className="flex gap-2 items-center">
                {showExample && (
                  <>
                    <button 
                        onClick={handleCopyExample}
                        title="Copiar al editor"
                        className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
                    >
                        <Copy className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={onRefreshExample}
                        disabled={isLoadingExample}
                        title="Generar nuevo ejemplo"
                        className={`p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors ${isLoadingExample ? 'animate-spin' : ''}`}
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>
                    <div className="w-px h-4 bg-white/10 mx-1"></div>
                  </>
                )}
                <button 
                    onClick={onToggleExample}
                    title={showExample ? "Ocultar ejemplo" : "Mostrar ejemplo"}
                    className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
                >
                    {showExample ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
            </div>
        </div>
        
        {showExample && (
            <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
                {isLoadingExample ? (
                    <div className="flex items-center justify-center h-full text-gray-500 text-xs">
                        Generando idea creativa...
                    </div>
                ) : (
                    <pre className="whitespace-pre-wrap font-sans text-xs text-gray-400 leading-relaxed">
                        {exampleText}
                    </pre>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default IntentEditor;
