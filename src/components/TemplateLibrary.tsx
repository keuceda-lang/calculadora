import { PredefinedTemplate } from '../types';
import { BookOpen, Sparkles, Plus, Play } from 'lucide-react';

interface TemplateLibraryProps {
  onSelectTemplate: (equation: string, name: string, preferredColor?: string) => void;
}

const TEMPLATES: PredefinedTemplate[] = [
  {
    name: 'Parábola Simple',
    category: 'Polinómica',
    equation: 'x^2',
    description: 'La función cuadrática básica, formando una curva en U simétrica llamada parábola con vértice en (0,0).',
    badge: 'Básico',
    color: '#00FF41', // classic crt green
  },
  {
    name: 'Polinomio de Tercer Grado',
    category: 'Polinómica',
    equation: 'x^3 - 3x',
    description: 'Una función cúbica clásica con dos puntos de inflexión y crestas locales.',
    badge: 'Inflexiones',
    color: '#8b5cf6', // purple
  },
  {
    name: 'Onda Sinusoidal',
    category: 'Trigonométrica',
    equation: 'sin(x)',
    description: 'Función trigonométrica oscilatoria pura con amplitud 1 y período de 2π.',
    badge: 'Periódico',
    color: '#00FF41', // crt green
  },
  {
    name: 'Tangente Exótica',
    category: 'Trigonométrica',
    equation: 'tan(x)',
    description: 'Oscilación trigonométrica discontinua con asíntotas verticales repetitivas en múltiplos de π/2.',
    badge: 'Asíntotas',
    color: '#FF9500', // amber
  },
  {
    name: 'Campana de Gauss',
    category: 'Probabilidad',
    equation: 'exp(-x^2)',
    description: 'Distribución normal clásica estandarizada. Forma el pico de campana uniforme.',
    badge: 'Estadística',
    color: '#ec4899', // pink
  },
  {
    name: 'Onda Senoidal Amortiguada',
    category: 'Física / Ondas',
    equation: 'exp(-0.2x) * sin(3x)',
    description: 'Modelado clásico de resortes o amortiguación de sonido. Decae exponencialmente con el tiempo o distancia.',
    badge: 'Física',
    color: '#06b6d4', // cyan
  },
  {
    name: 'Batido de Ondas (Interferencia)',
    category: 'Física / Ondas',
    equation: 'sin(x) + sin(1.2x)',
    description: 'Superposición de dos frecuencias similares, ilustrando interferencia destructiva y constructiva.',
    badge: 'Batimiento',
    color: '#FF4444', // red
  },
  {
    name: 'Función Racional (Hipérbola)',
    category: 'Racional',
    equation: '1 / x',
    description: 'Curva que se aproxima infinitamente a los ejes de coordenadas x e y sin tocarlos jamás.',
    badge: 'Límites',
    color: '#FFE600', // yellow
  },
  {
    name: 'Forma de V (Valor Absoluto)',
    category: 'Especial',
    equation: 'abs(x)',
    description: 'Produce una esquina puntiaguda simétrica perfecta eliminando los valores negativos.',
    badge: 'No Diferenciable',
    color: '#a855f7', // light purple
  },
];

export default function TemplateLibrary({ onSelectTemplate }: TemplateLibraryProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2 pb-2 border-b border-[#2A2B30]">
        <BookOpen className="w-5 h-5 text-[#8E9299]" />
        <h3 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Biblioteca de Funciones</h3>
        <span className="text-[10px] font-mono font-bold text-[#FFE600] bg-[#33353D] border border-black px-2 py-0.5 rounded flex items-center gap-1 ml-auto uppercase tracking-wider">
          <Sparkles className="w-3 h-3 text-[#FFE600]" />
          Euler & Trig
        </span>
      </div>

      <p className="text-[11px] font-mono text-[#8E9299] leading-relaxed mb-4">
        Explora y analiza familias de curvas matemáticas avanzadas presionando el botón de trazar a la graficadora interactiva.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
        {TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.name}
            className="group flex flex-col justify-between p-4 bg-[#151619] border border-[#2A2B30] hover:border-[#33353D] rounded-sm transition-all duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[9px] font-mono font-bold text-[#8E9299] uppercase tracking-wider bg-[#2A2B30] px-1.5 py-0.5 rounded border border-[#333]">
                  {tmpl.category}
                </span>
                {tmpl.badge && (
                  <span className="text-[9px] font-mono font-bold text-[#FFE600] bg-[#33353D]/40 px-1.5 py-0.5 rounded">
                    {tmpl.badge}
                  </span>
                )}
              </div>
              <h4 className="text-xs font-mono font-bold text-white transition-colors group-hover:text-[#A9FF8F]">
                {tmpl.name}
              </h4>
              <div className="my-2 bg-[#0C0D0E] px-2.5 py-1.5 rounded-sm border border-[#222] overflow-x-auto">
                <code className="text-xs font-mono text-[#A9FF8F] select-all font-medium">
                  y = {tmpl.equation}
                </code>
              </div>
              <p className="text-[11px] font-mono text-[#8E9299] leading-relaxed line-clamp-2">
                {tmpl.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#2A2B30] flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10px] font-mono text-[#555] uppercase">
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: tmpl.color, boxShadow: `0 0 5px ${tmpl.color}` }} />
                CH {tmpl.category.substring(0,2)}
              </span>
              <button
                onClick={() => onSelectTemplate(tmpl.equation, tmpl.name, tmpl.color)}
                className="flex items-center gap-1 text-[10px] bg-[#007AFF] hover:bg-[#008cff] text-white border-b-2 border-[#004A99] font-mono font-bold px-3 py-1.5 rounded active:translate-y-px transition-all uppercase tracking-wider"
                id={`btn-load-${tmpl.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Play className="w-3 h-3 fill-current" />
                Graficar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

