import { AngleMode } from '../types';
import { Delete, HelpCircle } from 'lucide-react';

interface ScientificKeypadProps {
  onKeyPress: (key: string) => void;
  angleMode: AngleMode;
  setAngleMode: (mode: AngleMode) => void;
  onClear: () => void;
  onBackspace: () => void;
  onEvaluate: () => void;
  showEqualBtn?: boolean;
}

interface KeyConfig {
  label: string;
  value: string;
  type: 'num' | 'op' | 'fn' | 'const' | 'ctrl';
}

const KEYS: KeyConfig[] = [
  // Functions Row 1
  { label: 'sin', value: 'sin(', type: 'fn' },
  { label: 'cos', value: 'cos(', type: 'fn' },
  { label: 'tan', value: 'tan(', type: 'fn' },
  { label: '√', value: 'sqrt(', type: 'fn' },
  
  // Functions Row 2
  { label: 'log', value: 'log(', type: 'fn' },
  { label: 'ln', value: 'ln(', type: 'fn' },
  { label: 'abs', value: 'abs(', type: 'fn' },
  { label: 'exp', value: 'exp(', type: 'fn' },
  
  // Constants & Powers
  { label: 'x', value: 'x', type: 'const' },
  { label: 'π', value: 'pi', type: 'const' },
  { label: 'e', value: 'e', type: 'const' },
  { label: '^', value: '^', type: 'op' },

  // Control Row
  { label: '(', value: '(', type: 'ctrl' },
  { label: ')', value: ')', type: 'ctrl' },
  { label: '*', value: '*', type: 'op' },
  { label: '/', value: '/', type: 'op' },

  // Numbers row 7 8 9
  { label: '7', value: '7', type: 'num' },
  { label: '8', value: '8', type: 'num' },
  { label: '9', value: '9', type: 'num' },
  { label: '-', value: '-', type: 'op' },

  // Numbers row 4 5 6
  { label: '4', value: '4', type: 'num' },
  { label: '5', value: '5', type: 'num' },
  { label: '6', value: '6', type: 'num' },
  { label: '+', value: '+', type: 'op' },

  // Numbers row 1 2 3
  { label: '1', value: '1', type: 'num' },
  { label: '2', value: '2', type: 'num' },
  { label: '3', value: '3', type: 'num' },
  { label: '.', value: '.', type: 'num' },

  // Last Bottom Row
  { label: '0', value: '0', type: 'num' },
];

export default function ScientificKeypad({
  onKeyPress,
  angleMode,
  setAngleMode,
  onClear,
  onBackspace,
  onEvaluate,
  showEqualBtn = true,
}: ScientificKeypadProps) {
  return (
    <div className="space-y-4 p-5 bg-[#1A1B1F] border border-[#333] rounded-lg shadow-2xl">
      {/* Top action header for angular system & backspaces */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#2d2f36]">
        <div className="flex items-center bg-[#0C0D0E] p-1 rounded border border-[#333]">
          <button
            onClick={() => setAngleMode('rad')}
            className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all tracking-wider ${
              angleMode === 'rad'
                ? 'bg-[#FF4444] text-white shadow-[0_0_8px_rgba(255,68,68,0.4)]'
                : 'text-[#8E9299] hover:text-white'
            }`}
          >
            RAD
          </button>
          <button
            onClick={() => setAngleMode('deg')}
            className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all tracking-wider ${
              angleMode === 'deg'
                ? 'bg-[#FF4444] text-white shadow-[0_0_8px_rgba(255,68,68,0.4)]'
                : 'text-[#8E9299] hover:text-white'
            }`}
          >
            DEG
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* All Clear */}
          <button
            onClick={onClear}
            className="px-3.5 py-1.5 bg-[#33353D] hover:bg-[#FF9500] border-b-2 border-black font-mono font-bold text-[11px] text-[#FF9500] hover:text-black rounded active:translate-y-px transition-all uppercase tracking-wider"
            id="btn-calc-clear"
          >
            CLR
          </button>
          
          {/* Backspace single */}
          <button
            onClick={onBackspace}
            className="p-1.5 bg-[#33353D] hover:bg-rose-600 border-b-2 border-black text-[#8E9299] hover:text-white rounded active:translate-y-px transition-all"
            id="btn-calc-backspace"
            title="Borrar carácter"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Key Grid */}
      <div className="grid grid-cols-4 gap-2">
        {KEYS.map((k) => {
          let btnClass = 'flex items-center justify-center font-bold text-sm h-11 rounded border-b-4 transition-all ';
          
          if (k.type === 'num') {
            btnClass += 'bg-[#444444] hover:bg-[#555] border-black text-white active:translate-y-[2px] active:border-b-2 font-mono';
          } else if (k.type === 'op') {
            btnClass += 'bg-[#2A2B30] hover:bg-[#383a42] border-black text-[#FF9500] active:translate-y-[2px] active:border-b-2 font-mono text-base';
          } else if (k.type === 'fn') {
            btnClass += 'bg-[#2A2B30] hover:bg-[#383a42] border-black text-[#8E9299] hover:text-white active:translate-y-[2px] active:border-b-2 font-mono text-[11px] uppercase';
          } else if (k.type === 'const') {
            btnClass += 'bg-[#2A2B30] hover:bg-[#3a3b42] border-black text-[#A9FF8F] active:translate-y-[2px] active:border-b-2 font-mono italic text-xs';
          } else {
            btnClass += 'bg-[#2A2B30] hover:bg-[#383a42] border-black text-[#8E9299] hover:text-white active:translate-y-[2px] active:border-b-2 font-mono';
          }

          return (
            <button
              key={k.label}
              onClick={() => onKeyPress(k.value)}
              className={btnClass}
              id={`btn-calc-key-${k.label}`}
            >
              {k.label}
            </button>
          );
        })}

        {/* Dynamic Span 0 to balance out the grid or the Equals button */}
        {showEqualBtn ? (
          <button
            onClick={onEvaluate}
            className="col-span-3 flex items-center justify-center font-mono font-bold text-sm h-11 rounded bg-[#007AFF] hover:bg-[#008cff] border-b-4 border-[#004A99] text-white active:translate-y-[2px] active:border-b-2 tracking-widest transition-all"
            id="btn-calc-evaluate"
          >
            EXECUTE (ENT)
          </button>
        ) : (
          <div className="col-span-3 bg-[#0C0D0E] border border-dashed border-[#333] rounded flex items-center justify-center text-[10px] text-[#555] font-mono uppercase tracking-wider">
            MATRIX LINK ACTIVE
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 p-2.5 bg-[#0C0D0E]/60 border border-[#2d2f36] rounded text-[10px] text-[#8E9299] leading-relaxed select-none font-mono">
        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-[#FF4444] mt-0.5" />
        <span>
          <strong className="text-white">CO-PROC:</strong> En modo <strong className="text-[#A9FF8F]">Ecuación</strong>, seleccione una ranura de matriz para insertar símbolos directamente.
        </span>
      </div>
    </div>
  );
}

