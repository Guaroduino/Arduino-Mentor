
import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import LiveFeedback from './components/LiveFeedback';
import IntentEditor from './components/IntentEditor';
import CodeMirror from './components/CodeMirror';
import { Message, MentorFeedback, ExampleData } from './types';
import { DEFAULT_CODE_PLACEHOLDER, DEFAULT_INTENT_PLACEHOLDER } from './constants';
import { sendMessageToMentor, analyzeStudentWork, generateExamplePlan } from './services/geminiService';
import { MessageSquare, Activity } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      content: '¡Hola! 🤖 Soy tu Mentor. \n\nSi tienes dudas específicas sobre componentes o conexiones, escríbeme aquí. Para validaciones generales, mira el Monitor.', 
      timestamp: Date.now() 
    }
  ]);
  const [intentText, setIntentText] = useState<string>('');
  const [codeText, setCodeText] = useState<string>(DEFAULT_CODE_PLACEHOLDER);
  
  // Example State
  const [showExamples, setShowExamples] = useState<boolean>(true);
  const [exampleData, setExampleData] = useState<ExampleData>({
    plan: DEFAULT_INTENT_PLACEHOLDER,
    code: `// Ejemplo: Robot Esquiva-Objetos
// Validado: 2 Motores + Driver + Fuente

const int trigPin = 2;
const int echoPin = 3;

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  // Pines de motores...
}

void loop() {
  // Lógica simple
}`
  });
  const [isLoadingExample, setIsLoadingExample] = useState(false);

  // Feedback State with History
  const initialFeedback: MentorFeedback = {
    status: 'neutral',
    summary: 'Esperando validación...',
    checklist: [],
    planAnalysis: {
        objective: 'missing',
        materials: 'missing',
        connections: 'missing',
        logic: 'missing',
        libraries: 'missing'
    },
    codeAnalysis: {
        libraries: 'missing',
        definitions: 'missing',
        setup: 'missing',
        loop: 'missing',
        functions: 'missing'
    }
  };
  
  const [feedbackHistory, setFeedbackHistory] = useState<MentorFeedback[]>([initialFeedback]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Derived current feedback
  const currentFeedback = feedbackHistory[historyIndex] || initialFeedback;
  
  // Mobile Tab State
  const [activeTab, setActiveTab] = useState<'chat' | 'monitor'>('chat');
  
  // Loading states
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleRefreshExample = async () => {
    setIsLoadingExample(true);
    const data = await generateExamplePlan();
    setExampleData(data);
    setIsLoadingExample(false);
  };

  // Manual Analysis Handler
  const handleManualAnalysis = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    // Switch to monitor tab on mobile when validating
    setActiveTab('monitor'); 
    
    try {
        const result = await analyzeStudentWork(intentText, codeText);
        setFeedbackHistory(prev => {
            const newHistory = [...prev, result];
            setHistoryIndex(newHistory.length - 1); // Auto-jump to latest
            return newHistory;
        });
    } catch (e) {
        console.error("Analysis failed", e);
    } finally {
        setIsAnalyzing(false);
    }
  };

  // History Navigation Handlers
  const handlePrevFeedback = () => {
    if (historyIndex > 0) setHistoryIndex(historyIndex - 1);
  };

  const handleNextFeedback = () => {
    if (historyIndex < feedbackHistory.length - 1) setHistoryIndex(historyIndex + 1);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = { role: 'user', content: text, timestamp: Date.now() };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setIsChatLoading(true);

    try {
      const response = await sendMessageToMentor(updatedHistory, intentText, codeText);
      const aiMsg: Message = { role: 'model', content: response, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Handler for "Desarrollar" button
  const handleExpandFeedbackItem = (item: string) => {
    // 1. Switch to Chat tab to see the interaction
    setActiveTab('chat');
    
    // 2. Formulate a specific prompt
    const prompt = `Ayúdame a solucionar este punto del monitor: "${item}". Muestrame el código o la corrección específica necesaria.`;
    
    // 3. Send message
    handleSendMessage(prompt);
  };

  const handleResetChat = () => {
    setMessages([
      { 
        role: 'model', 
        content: '¡Hola! 🤖 Soy tu Mentor. \n\n¿En qué te puedo ayudar ahora?', 
        timestamp: Date.now() 
      }
    ]);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-mentor-bg text-white p-2 md:p-4 gap-4 overflow-hidden">
      
      {/* ROW 1: WORKSPACE (Plan & Code) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
          
          {/* Panel: Intent / Plan */}
          <div className="w-full lg:w-1/2 h-full min-h-[300px]">
            <IntentEditor 
              value={intentText} 
              onChange={setIntentText}
              showExample={showExamples}
              onToggleExample={() => setShowExamples(!showExamples)}
              exampleText={exampleData.plan}
              onRefreshExample={handleRefreshExample}
              isLoadingExample={isLoadingExample}
              planAnalysis={currentFeedback.planAnalysis}
              onValidate={handleManualAnalysis}
              isValidating={isAnalyzing}
            />
          </div>

          {/* Panel: Code */}
          <div className="w-full lg:w-1/2 h-full min-h-[300px]">
            <CodeMirror 
                code={codeText} 
                onChange={setCodeText}
                showExample={showExamples}
                onToggleExample={() => setShowExamples(!showExamples)}
                exampleCode={exampleData.code}
                codeAnalysis={currentFeedback.codeAnalysis}
                onValidate={handleManualAnalysis}
                isValidating={isAnalyzing}
            />
          </div>
      </div>

      {/* ROW 2: ASSISTANCE (Chat & Feedback) - Mobile Tabs Logic */}
      <div className="h-[40%] lg:h-[35%] flex flex-col flex-shrink-0">
          
          {/* Mobile Tabs Switcher */}
          <div className="lg:hidden flex mb-2 bg-mentor-panel rounded-lg p-1">
             <button 
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'chat' ? 'bg-mentor-accent text-slate-900' : 'text-gray-400'}`}
             >
                <MessageSquare className="w-3 h-3" />
                CHAT
             </button>
             <button 
                onClick={() => setActiveTab('monitor')}
                className={`flex-1 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'monitor' ? 'bg-mentor-accent text-slate-900' : 'text-gray-400'}`}
             >
                <Activity className="w-3 h-3" />
                MONITOR
                {currentFeedback.status === 'error' && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse ml-1" />}
             </button>
          </div>

          <div className="flex flex-row gap-4 h-full relative">
            {/* Panel: Chat */}
            <div className={`w-full lg:w-1/2 h-full absolute lg:relative transition-opacity duration-300 ${activeTab === 'chat' ? 'opacity-100 z-10' : 'opacity-0 lg:opacity-100 z-0'}`}>
                <ChatInterface 
                messages={messages} 
                onSendMessage={handleSendMessage}
                onResetChat={handleResetChat}
                isLoading={isChatLoading}
                />
            </div>

            {/* Panel: Live Feedback */}
            <div className={`w-full lg:w-1/2 h-full absolute lg:relative transition-opacity duration-300 ${activeTab === 'monitor' ? 'opacity-100 z-10' : 'opacity-0 lg:opacity-100 z-0'}`}>
                <LiveFeedback 
                    feedback={currentFeedback}
                    isAnalyzing={isAnalyzing}
                    onAnalyze={handleManualAnalysis}
                    onPrev={handlePrevFeedback}
                    onNext={handleNextFeedback}
                    hasPrev={historyIndex > 0}
                    hasNext={historyIndex < feedbackHistory.length - 1}
                    currentIndex={historyIndex + 1}
                    totalCount={feedbackHistory.length}
                    onExpandItem={handleExpandFeedbackItem}
                />
            </div>
          </div>

      </div>

    </div>
  );
};

export default App;
