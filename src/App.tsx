import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calculator as CalcIcon,
  Activity,
  BookOpen,
  Info,
  Layers,
  Sparkles,
  RefreshCw,
  HelpCircle,
} from 'lucide-react';

import { FunctionItem, HistoryItem, GraphSettings, AngleMode } from './types';
import { evaluateScientific } from './utils/mathTranspiler';

import GraphCanvas from './components/GraphCanvas';
import FunctionList from './components/FunctionList';
import ScientificKeypad from './components/ScientificKeypad';
import TemplateLibrary from './components/TemplateLibrary';
import HistoryList from './components/HistoryList';

const INITIAL_FUNCTIONS: FunctionItem[] = [
  {
    id: 'f1',
    expression: 'x^2 - 3',
    color: '#22c55e', // Emerald
    visible: true,
    name: 'f1(x)',
  },
  {
    id: 'f2',
    expression: '3 * sin(x)',
    color: '#3b82f6', // Indigo blue
    visible: true,
    name: 'f2(x)',
  },
];

const INITIAL_SETTINGS: GraphSettings = {
  minX: -10,
  maxX: 10,
  minY: -10,
  maxY: 10,
};

export default function App() {
  // Mobile active viewing block view tab ('workspace' vs 'canvas' vs 'library')
  const [mobileTab, setMobileTab] = useState<'workspace' | 'canvas' | 'library'>('canvas');

  // Sidebar Workspace Tab inside the controller panel ('equations' | 'scientific')
  const [sidebarTab, setSidebarTab] = useState<'equations' | 'scientific'>('equations');

  // List of algebraic equations to graph
  const [functions, setFunctions] = useState<FunctionItem[]>(INITIAL_FUNCTIONS);
  // Active focused equation ID
  const [focusedFnId, setFocusedFnId] = useState<string | null>('f1');

  // Interactive 2D viewport coordinates
  const [graphSettings, setGraphSettings] = useState<GraphSettings>(INITIAL_SETTINGS);

  // Standalone scientific calculator input/output states
  const [calcDisplay, setCalcDisplay] = useState<string>('');
  const [calcResult, setCalcResult] = useState<string>('');
  const [angleMode, setAngleMode] = useState<AngleMode>('rad');
  const [calcHistory, setCalcHistory] = useState<HistoryItem[]>([]);

  // Automatically focus the correct/first available function on load
  useEffect(() => {
    if (functions.length > 0 && !focusedFnId) {
      setFocusedFnId(functions[0].id);
    }
  }, [functions, focusedFnId]);

  // Load calculation history from localStorage if possible (safe fallback)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('calc_graf_history');
      if (saved) {
        setCalcHistory(JSON.parse(saved));
      }
    } catch {
      // safe fallback on sandboxed containers
    }
  }, []);

  const saveHistory = (newHist: HistoryItem[]) => {
    setCalcHistory(newHist);
    try {
      localStorage.setItem('calc_graf_history', JSON.stringify(newHist));
    } catch {
      // safe fallback
    }
  };

  // Keystrokes mapping processor
  const handleVirtualKeyPress = (val: string) => {
    // 1. If we are in direct computation mode
    if (sidebarTab === 'scientific') {
      setCalcDisplay((prev) => prev + val);
    } 
    // 2. If we are in graphing equation entry mode
    else if (focusedFnId) {
      setFunctions((prev) =>
        prev.map((fn) =>
          fn.id === focusedFnId
            ? { ...fn, expression: fn.expression + val }
            : fn
        )
      );
    }
  };

  const handleVirtualClear = () => {
    if (sidebarTab === 'scientific') {
      setCalcDisplay('');
      setCalcResult('');
    } else if (focusedFnId) {
      setFunctions((prev) =>
        prev.map((fn) => (fn.id === focusedFnId ? { ...fn, expression: '' } : fn))
      );
    }
  };

  const handleVirtualBackspace = () => {
    if (sidebarTab === 'scientific') {
      setCalcDisplay((prev) => prev.slice(0, -1));
    } else if (focusedFnId) {
      setFunctions((prev) =>
        prev.map((fn) =>
          fn.id === focusedFnId
            ? { ...fn, expression: fn.expression.slice(0, -1) }
            : fn
        )
      );
    }
  };

  const handleEvaluateScientific = () => {
    if (!calcDisplay.trim()) return;
    const outcome = evaluateScientific(calcDisplay, angleMode);
    setCalcResult(outcome);

    if (outcome !== 'Error' && outcome !== 'Error: Use X in Graph') {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        expression: calcDisplay,
        result: outcome,
        timestamp: timeStr,
      };
      saveHistory([newHistoryItem, ...calcHistory]);
    }
  };

  const loadHistoryItem = (expr: string) => {
    setCalcDisplay(expr);
    setCalcResult('');
  };

  const clearHistoryLog = () => {
    saveHistory([]);
  };

  // Quick action from pre-programmed Curves template selections
  const handleSelectTemplate = (equation: string, name: string, preferredColor?: string) => {
    const nextColor = preferredColor || '#a855f7';
    const nextId = Math.random().toString(36).substring(2, 9);
    
    const newFn: FunctionItem = {
      id: nextId,
      expression: equation,
      color: nextColor,
      visible: true,
      name: `f${functions.length + 1}(x)`,
    };

    setFunctions((prev) => [...prev, newFn]);
    setFocusedFnId(nextId);

    // Swap mobile viewports cleanly to canvas visual to inspect template
    setMobileTab('canvas');
  };

  const resetAllEquationsToDefault = () => {
    setFunctions(INITIAL_FUNCTIONS);
    setFocusedFnId('f1');
    setGraphSettings(INITIAL_SETTINGS);
  };

  return (
    <div className="min-h-screen bg-[#0C0D0E] text-[#8E9299] flex flex-col antialiased font-mono">
      {/* Precision Instrument Laboratory Header */}
      <header className="h-16 border-b border-[#333] flex items-center justify-between px-4 sm:px-8 bg-[#151619] sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF4444] shadow-[0_0_10px_rgba(255,68,68,0.7)] animate-pulse"></div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <span className="font-mono text-xs uppercase tracking-widest text-white font-bold">
              Graph-X Precision Laboratory
            </span>
            <span className="hidden sm:inline text-[9px] bg-[#33353D] border border-black text-[#FFE600] px-2 py-0.5 rounded uppercase font-mono tracking-wider font-bold">
              SYS-LINK ACTIVE
            </span>
          </div>
        </div>

        {/* Right Info Telemetry */}
        <div className="flex items-center gap-4 text-[10px] uppercase font-bold text-[#8E9299]">
          <span className="hidden md:inline">SYSTEM: v4.0.2</span>
          <span className="hidden md:inline text-white">|</span>
          <span className="text-[#00FF41] flex items-center gap-1 bg-[#242921]/40 border border-[#3A4237] px-2.5 py-1 rounded-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF41] shadow-[0_0_6px_#00FF41]"></span>
            OP-MODE: ONLINE
          </span>
        </div>
      </header>

      {/* Main Responsive Grid Layout Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-3 sm:p-5 flex flex-col gap-5">
        
        {/* Mobile View Switching Tabs Row */}
        <div className="flex lg:hidden bg-[#151619] border border-[#333] p-1 rounded-sm gap-1 select-none">
          <button
            onClick={() => setMobileTab('canvas')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-sm font-mono uppercase tracking-wider text-[10px] font-bold transition-all ${
              mobileTab === 'canvas'
                ? 'bg-[#33353D] text-[#FFE600] border border-black shadow-inner'
                : 'text-[#8E9299] hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Gráfico</span>
          </button>
          <button
            onClick={() => setMobileTab('workspace')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-sm font-mono uppercase tracking-wider text-[10px] font-bold transition-all ${
              mobileTab === 'workspace'
                ? 'bg-[#33353D] text-[#FFE600] border border-black shadow-inner'
                : 'text-[#8E9299] hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Consola</span>
          </button>
          <button
            onClick={() => setMobileTab('library')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-sm font-mono uppercase tracking-wider text-[10px] font-bold transition-all ${
              mobileTab === 'library'
                ? 'bg-[#33353D] text-[#FFE600] border border-black shadow-inner'
                : 'text-[#8E9299] hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Modelos</span>
          </button>
        </div>

        {/* The core workspace grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[500px]">
          
          {/* COLUMN 1: Sidebar Controlling Workspace */}
          <div
            className={`lg:col-span-5 flex flex-col gap-4 ${
              mobileTab !== 'workspace' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Sidebar sub-tabs selector (Equations vs Standalone calculation) */}
            <div className="bg-[#151619] border border-[#333] p-1 rounded-sm flex gap-1 shadow-md select-none">
              <button
                onClick={() => setSidebarTab('equations')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm text-[10px] uppercase font-mono font-bold tracking-wider transition-all ${
                  sidebarTab === 'equations'
                    ? 'bg-[#2A2B30] text-[#00FF41] border border-[#333]'
                    : 'text-[#8E9299] hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#00FF41]" />
                <span>Modo Ecuación</span>
              </button>
              <button
                onClick={() => setSidebarTab('scientific')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm text-[10px] uppercase font-mono font-bold tracking-wider transition-all ${
                  sidebarTab === 'scientific'
                    ? 'bg-[#2A2B30] text-[#00FF41] border border-[#333]'
                    : 'text-[#8E9299] hover:text-white'
                }`}
              >
                <CalcIcon className="w-3.5 h-3.5 text-[#00FF41]" />
                <span>Modo Directo</span>
              </button>
            </div>

            {/* Scrolling controller dynamic viewport section */}
            <div className="bg-[#151619] border border-[#333] rounded-sm p-4 flex-1 space-y-4 shadow-2xl">
              <AnimatePresence mode="wait">
                {sidebarTab === 'equations' ? (
                  <motion.div
                    key="tab-equations"
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 5 }}
                    className="space-y-4"
                  >
                    {/* Equations List Manager */}
                    <FunctionList
                      functions={functions}
                      setFunctions={setFunctions}
                      focusedId={focusedFnId}
                      setFocusedId={setFocusedFnId}
                    />

                    {/* Reset Button */}
                    <div className="pt-3 border-t border-[#2A2B30] flex items-center justify-between">
                      <span className="text-[9px] text-[#555] font-mono leading-none">
                        LOAD_CORES: {functions.length} / 7 MAX
                      </span>
                      <button
                        onClick={resetAllEquationsToDefault}
                        className="flex items-center gap-1 text-[10px] text-[#FFE600] bg-[#2A2B30] hover:bg-[#33353D] border border-black px-3 py-1.5 rounded active:translate-y-px transition-all font-mono font-bold uppercase tracking-wider"
                        title="Restablecer a valores de fábrica"
                        id="btn-global-reset"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reset G-X</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="tab-scientific"
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 5 }}
                    className="space-y-4"
                  >
                    {/* Standalone Calculator Visual Screen Viewport */}
                    <div className="bg-[#242921] px-4 py-3.5 rounded-sm border-2 border-[#3A4237] space-y-2 relative shadow-inner">
                      <div className="text-[10px] text-[#5E6A58] uppercase font-mono font-bold tracking-wider float-left">
                        CO-PROC FEEDBACK
                      </div>
                      <div className="text-[11px] text-[#798C72] font-mono text-right select-all pb-1 min-h-[16px] overflow-x-auto whitespace-nowrap">
                        {calcDisplay || 'Ready_'}
                      </div>
                      
                      {/* Direct keystroke typing text area indicator */}
                      <input
                        type="text"
                        value={calcDisplay}
                        onChange={(e) => {
                          setCalcDisplay(e.target.value);
                          setCalcResult('');
                        }}
                        placeholder="Escribe cálculo... ej: 25 * cos(30)"
                        className="w-full text-right text-lg font-mono font-bold bg-transparent border-0 outline-none p-0 text-[#A9FF8F] placeholder-[#414b3d]"
                        id="input-scientific-direct"
                      />

                      <div className="border-t border-[#3A4237] pt-2 flex justify-between items-center">
                        <span className="text-[10px] text-[#5E6A58] uppercase tracking-wider font-bold">
                          OUT_MATRIX
                        </span>
                        <div className="text-xl font-bold font-mono text-[#A9FF8F] select-all tracking-wider drop-shadow-[0_0_4px_rgba(169,255,143,0.3)]">
                          {calcResult ? `= ${calcResult}` : '—'}
                        </div>
                      </div>
                    </div>

                    {/* Independent Operation History Panel below screen */}
                    <HistoryList
                      history={calcHistory}
                      onSelect={loadHistoryItem}
                      onClear={clearHistoryLog}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* The Unified Scientific Interactive Keypad */}
            <ScientificKeypad
              onKeyPress={handleVirtualKeyPress}
              angleMode={angleMode}
              setAngleMode={setAngleMode}
              onClear={handleVirtualClear}
              onBackspace={handleVirtualBackspace}
              onEvaluate={sidebarTab === 'scientific' ? handleEvaluateScientific : () => {}}
              showEqualBtn={sidebarTab === 'scientific'}
            />
          </div>

          {/* COLUMN 2: Full interactive canvas */}
          <div
            className={`lg:col-span-7 flex flex-col h-full ${
              mobileTab !== 'canvas' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <GraphCanvas
              functions={functions}
              angleMode={angleMode}
              settings={graphSettings}
              setSettings={setGraphSettings}
            />
          </div>

          {/* COLUMN 3: Preprogrammed Curvas Template List (Mobile toggle) */}
          <div
            className={`lg:col-span-12 block ${
              mobileTab !== 'library' ? 'hidden lg:hidden' : 'block'
            }`}
          >
            <div className="bg-[#151619] border border-[#333] p-5 rounded-sm shadow-xl">
              <TemplateLibrary onSelectTemplate={handleSelectTemplate} />
            </div>
          </div>
        </div>

        {/* Pre-programmed curves library standalone drawer on desktop for easy expansion */}
        <div className="hidden lg:block bg-[#151619] border border-[#333] rounded-sm p-5 shadow-inner">
          <TemplateLibrary onSelectTemplate={handleSelectTemplate} />
        </div>

        {/* Documentation informational guide overlay */}
        <div className="bg-[#151619] border border-[#333] p-4 rounded-sm flex flex-col sm:flex-row gap-4 items-center">
          <HelpCircle className="w-8 h-8 text-[#8E9299] shrink-0" />
          <div className="space-y-1 text-center sm:text-left font-mono">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">¿Cómo operar el osciloscopio?</h4>
            <p className="text-[11px] text-[#8E9299] leading-relaxed">
              Arrastre el <strong className="text-[#FFE600]">plano de barrido</strong> con el cursor o el dedo para cambiar las coordenadas del sensor. Gire la rueda del ratón o use los controles de escala flotantes (acercamiento / alejamiento). Escriba fórmulas algebraicas utilizando <code className="text-[#A9FF8F] font-bold font-mono">x</code> (ej. <code className="text-[#A9FF8F]">x^2 - 4</code>, <code className="text-[#A9FF8F]">sin(x)</code>) para modular las líneas de salida de forma instantánea. Posicione el cursor sobre la onda para activar el trazado decimal preciso.
            </p>
          </div>
        </div>

      </main>

      {/* Specialist Lab Instrument Footer */}
      <footer className="bg-[#151619] py-5 border-t border-[#333] mt-auto select-none font-mono text-[9px] uppercase tracking-wider">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-[#555]">
          <span>© 2026 GRAPH-X PRECISION CO-PROCESSOR DIVISION</span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#FFE600] animate-pulse" />
            SYS_LOCK: 128-BIT FLOAT PIPELINE TERMINAL ACTIVE
          </span>
        </div>
      </footer>
    </div>
  );
}
