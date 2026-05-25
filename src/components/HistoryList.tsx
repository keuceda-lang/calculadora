import { HistoryItem } from '../types';
import { History, Trash2, ArrowLeftRight } from 'lucide-react';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (expr: string) => void;
  onClear: () => void;
}

export default function HistoryList({ history, onSelect, onClear }: HistoryListProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <History className="w-4 h-4 text-[#8E9299]" />
          <h3 className="text-[11px] font-mono font-bold text-[#8E9299] uppercase tracking-wider">Historial de Computación</h3>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-[11px] text-[#FF4444] font-mono font-bold flex items-center gap-1 transition-all hover:brightness-110"
            id="btn-clear-history"
          >
            <Trash2 className="w-3 h-3" />
            <span>Limpiar</span>
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {history.length === 0 ? (
          <div className="text-center py-8 px-4 rounded border border-dashed border-[#333] bg-[#0C0D0E]/40">
            <span className="text-[10px] text-[#555] font-mono uppercase tracking-wider">
              No se han registrado operaciones
            </span>
            <p className="text-[9px] text-[#444] font-mono mt-1">
              Inserte una ecuación y ejecútela con EXECUTE
            </p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="group flex items-start justify-between gap-3 p-3 bg-[#151619] border border-[#2A2B30] hover:border-[#33353D] rounded-sm transition-all"
            >
              <div className="flex-1 space-y-1 overflow-hidden">
                <div className="text-xs font-mono text-[#8E9299] truncate select-all">
                  {item.expression}
                </div>
                <div className="text-sm font-mono font-bold text-[#A9FF8F] truncate select-all">
                  = {item.result}
                </div>
                <div className="text-[9px] text-[#444] font-mono uppercase">
                  Log: {item.timestamp}
                </div>
              </div>

              <button
                onClick={() => onSelect(item.expression)}
                className="opacity-0 group-hover:opacity-100 p-1 bg-[#2A2B30] hover:bg-[#33353D] rounded hover:text-white transition active:translate-y-px shrink-0 self-center border border-black text-[#8E9299]"
                title="Cargar de vuelta en el visor"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

