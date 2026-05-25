import { FunctionItem } from '../types';
import { Plus, Trash2, Eye, EyeOff, Sparkles, Keyboard } from 'lucide-react';

interface FunctionListProps {
  functions: FunctionItem[];
  setFunctions: (fn: FunctionItem[] | ((prev: FunctionItem[]) => FunctionItem[])) => void;
  focusedId: string | null;
  setFocusedId: (id: string | null) => void;
}

const PALETTE = [
  '#00FF41', // Classic CRT Green
  '#3b82f6', // Cobalt Blue
  '#FF4444', // Industrial Red
  '#FF9500', // Caution Amber
  '#a855f7', // Amethyst Violet
  '#06b6d4', // Cyan
  '#ec4899', // Pink
];

export default function FunctionList({
  functions,
  setFunctions,
  focusedId,
  setFocusedId,
}: FunctionListProps) {
  
  const addFunction = () => {
    const nextColor = PALETTE[functions.length % PALETTE.length];
    const newFn: FunctionItem = {
      id: Math.random().toString(36).substring(2, 9),
      expression: '',
      color: nextColor,
      visible: true,
      name: `f${functions.length + 1}(x)`,
    };
    
    setFunctions((prev) => [...prev, newFn]);
    setFocusedId(newFn.id);
  };

  const removeFunction = (id: string) => {
    if (functions.length <= 1) {
      setFunctions([
        {
          id: 'f1',
          expression: 'x^2',
          color: '#00FF41',
          visible: true,
          name: 'f1(x)',
        },
      ]);
      setFocusedId('f1');
      return;
    }

    setFunctions((prev) => prev.filter((fn) => fn.id !== id));
    if (focusedId === id) {
      const remaining = functions.filter((fn) => fn.id !== id);
      setFocusedId(remaining[0]?.id || null);
    }
  };

  const updateExpression = (id: string, text: string) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.id === id ? { ...fn, expression: text } : fn))
    );
  };

  const toggleVisibility = (id: string) => {
    setFunctions((prev) =>
      prev.map((fn) => (fn.id === id ? { ...fn, visible: !fn.visible } : fn))
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#00FF41] animate-pulse" />
          <h3 className="text-xs font-mono font-bold text-[#8E9299] uppercase tracking-widest">Matriz de Ecuaciones</h3>
        </div>
        <button
          onClick={addFunction}
          className="flex items-center gap-1 text-[10px] font-mono font-bold bg-[#33353D] hover:bg-[#3e414b] active:translate-y-px text-[#FFE600] px-3 py-1.5 rounded border-b-2 border-black transition-all uppercase tracking-wider"
          id="btn-add-function"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Añadir</span>
        </button>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
        {functions.map((fn) => {
          const isFocused = focusedId === fn.id;
          return (
            <div
              key={fn.id}
              className={`flex flex-col gap-2 p-3.5 rounded-sm border transition-all ${
                isFocused
                  ? 'bg-[#242921] border-[#3A4237] shadow-inner'
                  : 'bg-[#151619] border-[#2A2B30] hover:border-[#33353D]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/40"
                    style={{
                      backgroundColor: fn.color,
                      boxShadow: `0 0 8px ${fn.color}`
                    }}
                  />
                  <span className={`text-[10px] font-mono uppercase font-bold ${isFocused ? 'text-[#5E6A58]' : 'text-[#555]'}`}>
                    Slot {fn.name}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {isFocused && (
                    <span className="text-[9px] text-[#798C72] font-mono tracking-tight hidden sm:inline-block">
                      ALFA FOCUS
                    </span>
                  )}
                  
                  {isFocused && (
                    <Keyboard className="w-3.5 h-3.5 text-[#A9FF8F] animate-pulse shrink-0" title="Keypad activo" />
                  )}

                  <button
                    onClick={() => toggleVisibility(fn.id)}
                    className={`p-1 rounded hover:bg-black/30 transition-colors ${
                      fn.visible 
                        ? (isFocused ? 'text-[#798C72]' : 'text-[#8E9299]') 
                        : 'text-[#444]'
                    }`}
                    title={fn.visible ? 'Ocultar gráfico' : 'Mostrar gráfico'}
                  >
                    {fn.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => removeFunction(fn.id)}
                    className={`p-1 rounded hover:bg-red-900/30 transition-colors ${isFocused ? 'text-[#798C72] hover:text-[#FF4444]' : 'text-[#555] hover:text-red-400'}`}
                    title="Eliminar ranura"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={fn.expression}
                  onChange={(e) => updateExpression(fn.id, e.target.value)}
                  onFocus={() => setFocusedId(fn.id)}
                  placeholder="Insertar ecuación f(x)..."
                  className={`w-full text-sm font-mono bg-[#0C0D0E] border rounded px-3 py-2 focus:outline-none tracking-wide text-left ${
                    isFocused 
                      ? 'border-[#3A4237] text-[#A9FF8F] focus:ring-1 focus:ring-[#A9FF8F]/20' 
                      : 'border-[#222] text-[#8E9299]'
                  }`}
                  id={`input-func-${fn.id}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

