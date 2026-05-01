
import React from 'react';
import { Activity, AlertCircle, CheckCircle, ListTodo, ArrowRight, ScanSearch, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { MentorFeedback } from '../types';

interface LiveFeedbackProps {
  feedback: MentorFeedback;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  // History Props
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  currentIndex: number;
  totalCount: number;
  // Action Props
  onExpandItem: (item: string) => void;
}

const LiveFeedback: React.FC<LiveFeedbackProps> = ({ 
  feedback, 
  isAnalyzing, 
  onAnalyze,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  currentIndex,
  totalCount,
  onExpandItem
}) => {
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'success': return 'border-green-500 bg-green-500/5';
      case 'warning': return 'border-yellow-500 bg-yellow-500/5';
      case 'error': return 'border-red-500 bg-red-500/5';
      default: return 'border-mentor-accent bg-mentor-accent/5';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />;
      case 'warning': return <ListTodo className="w-5 h-5 text-yellow-500 flex-shrink-0" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />;
      default: return <Activity className="w-5 h-5 text-mentor-accent flex-shrink-0" />;
    }
  };

  // Safe guard: Only show snippet if status is NOT success, or if message implies an action.
  const showSnippet = feedback.suggestionSnippet && feedback.status !== 'success';

  return (
    <div className="flex flex-col h-full bg-mentor-panel rounded-xl shadow-lg border border-white/10 overflow-hidden">
      <div className="bg-[#1e1e2e] p-3 border-b border-white/10 flex items-center justify-between gap-2">
         {/* Left: Title */}
         <div className="flex items-center gap-2 flex-shrink-0">
             <div className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-yellow-400 animate-pulse' : 'bg-mentor-accent'}`}></div>
             <span className="hidden md:inline text-xs font-bold text-gray-300 tracking-wider uppercase">
                Monitor
             </span>
         </div>
         
         {/* Right: Controls (History + Analyze) */}
         <div className="flex items-center gap-3">
             {/* History Controls */}
             <div className="flex items-center bg-black/20 rounded-lg p-0.5 border border-white/5">
                <button 
                    onClick={onPrev}
                    disabled={!hasPrev || isAnalyzing}
                    className="p-1 text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[10px] font-mono font-medium text-gray-500 min-w-[30px] text-center select-none">
                    {currentIndex}/{totalCount}
                </span>
                <button 
                    onClick={onNext}
                    disabled={!hasNext || isAnalyzing}
                    className="p-1 text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
             </div>

             {/* Analyze Button */}
             <button 
                onClick={onAnalyze}
                disabled={isAnalyzing}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all duration-200
                    ${isAnalyzing 
                        ? 'bg-white/5 border-white/10 text-gray-500 cursor-wait' 
                        : 'bg-mentor-accent/10 border-mentor-accent/30 text-mentor-accent hover:bg-mentor-accent hover:text-slate-900'}`}
             >
                <ScanSearch className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline">{isAnalyzing ? '...' : 'Validar'}</span>
             </button>
         </div>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
        {isAnalyzing ? (
             <div className="h-full flex flex-col items-center justify-center text-gray-400 text-xs gap-3">
                <Activity className="w-6 h-6 animate-spin text-mentor-accent" />
                <p>Auditando Plan &rarr; Hardware...</p>
            </div>
        ) : (
            <div className={`w-full p-4 rounded-lg border-l-4 transition-all duration-500 ${getStatusColor(feedback.status)}`}>
                
                {/* Header Summary */}
                <div className="flex items-center gap-3 mb-3">
                    {getStatusIcon(feedback.status)}
                    <h3 className="font-bold text-white text-sm md:text-base">{feedback.summary}</h3>
                </div>

                {/* Checklist of Issues/Suggestions */}
                <div className="space-y-2 mb-3">
                    {feedback.checklist && feedback.checklist.length > 0 ? (
                        feedback.checklist.map((item, idx) => (
                            <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs md:text-sm bg-black/20 p-2 rounded border border-white/5 group hover:border-white/10 transition-colors">
                                <div className="flex items-start gap-2 text-gray-300">
                                    <ArrowRight className="w-3.5 h-3.5 mt-0.5 text-gray-500 flex-shrink-0" />
                                    <span>{item}</span>
                                </div>
                                <button 
                                    onClick={() => onExpandItem(item)}
                                    className="flex items-center gap-1.5 px-2 py-1 ml-5 sm:ml-0 rounded bg-mentor-accent/5 text-mentor-accent hover:bg-mentor-accent hover:text-slate-900 border border-mentor-accent/20 transition-all text-[10px] font-bold uppercase tracking-wider whitespace-nowrap opacity-100 sm:opacity-60 sm:group-hover:opacity-100"
                                >
                                    <Sparkles className="w-3 h-3" />
                                    Desarrollar
                                </button>
                            </div>
                        ))
                    ) : (
                        <p className="text-xs text-gray-500 italic">Historial de análisis. Usa las flechas para navegar.</p>
                    )}
                </div>

                {/* Code Snippet (Conditional) */}
                {showSnippet && (
                    <div className="mt-4 pt-3 border-t border-white/10">
                        <p className="text-[10px] text-code-accent mb-1 font-bold uppercase tracking-wider">Sugerencia de Hardware:</p>
                        <code className="block bg-black/40 p-2.5 rounded text-xs font-mono text-code-accent border border-white/10 whitespace-pre-wrap">
                            {feedback.suggestionSnippet}
                        </code>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default LiveFeedback;
