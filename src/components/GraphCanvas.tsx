import React, { useEffect, useRef, useState, useMemo } from 'react';
import { FunctionItem, GraphSettings, AngleMode } from '../types';
import { createEvaluator } from '../utils/mathTranspiler';
import { Minimize2, ZoomIn, ZoomOut, RotateCcw, Crosshair } from 'lucide-react';

interface GraphCanvasProps {
  functions: FunctionItem[];
  angleMode: AngleMode;
  settings: GraphSettings;
  setSettings: (updater: GraphSettings | ((prev: GraphSettings) => GraphSettings)) => void;
}

const DEFAULT_SETTINGS: GraphSettings = {
  minX: -10,
  maxX: 10,
  minY: -10,
  maxY: 10,
};

export default function GraphCanvas({
  functions,
  angleMode,
  settings,
  setSettings,
}: GraphCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffsetStart, setDragOffsetStart] = useState<GraphSettings>({ ...DEFAULT_SETTINGS });
  const [canvasSize, setCanvasSize] = useState({ width: 400, height: 400 });

  // Compile expression evaluators
  const activeEvaluators = useMemo(() => {
    return functions
      .filter((fn) => fn.visible && fn.expression.trim() !== '')
      .map((fn) => ({
        id: fn.id,
        name: fn.name,
        expression: fn.expression,
        color: fn.color,
        evaluate: createEvaluator(fn.expression, angleMode),
      }));
  }, [functions, angleMode]);

  // Handle ResizeObserver to make canvas adapt nicely and responsively
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      
      // Keep square or slightly rectangular bounds
      const side = Math.max(300, Math.min(width, height || 500));
      setCanvasSize({
        width: Math.floor(width),
        height: Math.floor(height || 500),
      });
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Set up coordinate mappings
  const toScreenX = (mathX: number, width: number) => {
    return ((mathX - settings.minX) / (settings.maxX - settings.minX)) * width;
  };

  const toScreenY = (mathY: number, height: number) => {
    return height - ((mathY - settings.minY) / (settings.maxY - settings.minY)) * height;
  };

  const toMathX = (screenX: number, width: number) => {
    return settings.minX + (screenX / width) * (settings.maxX - settings.minX);
  };

  const toMathY = (screenY: number, height: number) => {
    return settings.minY + ((height - screenY) / height) * (settings.maxY - settings.minY);
  };

  // Redraw when anything changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvasSize;

    // Clear background
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#0C0D0E'; // True Industrial Black backdrop
    ctx.fillRect(0, 0, width, height);

    // Calculate grid step increment
    const rangeX = settings.maxX - settings.minX;
    const roughStep = rangeX / 10;
    const stepPower = Math.floor(Math.log10(roughStep));
    const normalizedStep = roughStep / Math.pow(10, stepPower);
    
    let gridStepX = Math.pow(10, stepPower);
    if (normalizedStep < 1.5) gridStepX *= 1;
    else if (normalizedStep < 3.5) gridStepX *= 2;
    else if (normalizedStep < 7.5) gridStepX *= 5;
    else gridStepX *= 10;

    const gridStepY = gridStepX; // Keep grid aspect ratio-friendly

    // Draw grid lines
    ctx.strokeStyle = '#222222'; // Subtle oscilloscope grid color
    ctx.lineWidth = 0.5;
    ctx.fillStyle = '#555555'; // Dark industrial index text
    ctx.font = '10px "JetBrains Mono", monospace';

    // X-grid lines and labels
    const startX = Math.floor(settings.minX / gridStepX) * gridStepX;
    const endX = Math.ceil(settings.maxX / gridStepX) * gridStepX;

    for (let x = startX; x <= endX; x += gridStepX) {
      const px = toScreenX(x, width);
      // Draw grid line
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();

      // Tick Labels along parallel axis or bottom
      const zeroY = toScreenY(0, height);
      let labelY = zeroY + 12;
      if (zeroY < 10) labelY = 15;
      if (zeroY > height - 15) labelY = height - 8;

      // Avoid showing double zero
      if (Math.abs(x) > 1e-10) {
        ctx.textAlign = 'center';
        // Pretty format float
        const label = Number(x.toFixed(6)).toString();
        ctx.fillText(label, px, labelY);
      }
    }

    // Y-grid lines and labels
    const startY = Math.floor(settings.minY / gridStepY) * gridStepY;
    const endY = Math.ceil(settings.maxY / gridStepY) * gridStepY;

    for (let y = startY; y <= endY; y += gridStepY) {
      const py = toScreenY(y, height);
      // Draw grid line
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();

      // Tick Labels along parallel axis or left
      const zeroX = toScreenX(0, width);
      let labelX = zeroX - 6;
      if (zeroX < 25) labelX = 5;
      if (zeroX > width - 10) labelX = width - 40;

      if (Math.abs(y) > 1e-10) {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const label = Number(y.toFixed(6)).toString();
        ctx.fillText(label, labelX, py);
      }
    }

    // Draw main screen axes (X & Y)
    ctx.strokeStyle = '#3E414B'; // Axis boundary lines
    ctx.lineWidth = 1.2;

    // Draw Y axis at x = 0
    const originPxX = toScreenX(0, width);
    if (originPxX >= 0 && originPxX <= width) {
      ctx.beginPath();
      ctx.moveTo(originPxX, 0);
      ctx.lineTo(originPxX, height);
      ctx.stroke();
    }

    // Draw X axis at y = 0
    const originPxY = toScreenY(0, height);
    if (originPxY >= 0 && originPxY <= height) {
      ctx.beginPath();
      ctx.moveTo(0, originPxY);
      ctx.lineTo(width, originPxY);
      ctx.stroke();
    }

    // Label Origin (0,0)
    if (originPxX >= 0 && originPxX <= width && originPxY >= 0 && originPxY <= height) {
      ctx.fillStyle = '#8E9299';
      ctx.textAlign = 'right';
      ctx.fillText('0', originPxX - 5, originPxY + 12);
    }

    // Draw Equations Plots
    activeEvaluators.forEach((fn) => {
      ctx.strokeStyle = fn.color;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      let first = true;

      // Scan step: 1px for high resolution detail
      for (let px = 0; px <= width; px++) {
        const mx = toMathX(px, width);
        const my = fn.evaluate(mx);

        if (isNaN(my) || !isFinite(my)) {
          first = true; // Break line path
          continue;
        }

        const py = toScreenY(my, height);

        // Safeguard to ignore wild out of bound draws causing browser lag
        if (py < -height * 2 || py > height * 3) {
          first = true;
          continue;
        }

        if (first) {
          ctx.moveTo(px, py);
          first = false;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    });

    // Draw Hover Tracer Lines and Labels
    if (mousePos && mousePos.x >= 0 && mousePos.x <= width && mousePos.y >= 0 && mousePos.y <= height) {
      const mx = toMathX(mousePos.x, width);

      // Draw virtual tracker line (X)
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(mousePos.x, 0);
      ctx.lineTo(mousePos.x, height);
      ctx.stroke();
      ctx.setLineDash([]); // clear dash

      // Highlight corresponding point on each function
      activeEvaluators.forEach((fn) => {
        const my = fn.evaluate(mx);
        if (isNaN(my) || !isFinite(my)) return;

        const py = toScreenY(my, height);
        if (py >= 0 && py <= height) {
          // Draw indicator circle
          ctx.fillStyle = fn.color;
          ctx.beginPath();
          ctx.arc(mousePos.x, py, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Value popup overlay
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.strokeStyle = fn.color;
          ctx.lineWidth = 1;

          const traceText = `y = ${Number(my.toFixed(4)).toString()}`;
          ctx.font = '11px "JetBrains Mono", monospace';
          const textWidth = ctx.measureText(traceText).width;

          // Align labels nicely
          let boxX = mousePos.x + 8;
          let boxY = py - 12;
          if (boxX + textWidth + 16 > width) {
            boxX = mousePos.x - textWidth - 24;
          }
          if (boxY < 10) {
            boxY = py + 12;
          }

          ctx.beginPath();
          ctx.roundRect(boxX, boxY, textWidth + 16, 20, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(traceText, boxX + 8, boxY + 10);
        }
      });
    }

  }, [canvasSize, settings, activeEvaluators, mousePos]);

  // Handle Drag / Pan Events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setDragOffsetStart({ ...settings });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    setMousePos({ x: screenX, y: screenY });

    if (!isDragging) return;

    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;

    const mathDeltaX = (deltaX / canvasSize.width) * (dragOffsetStart.maxX - dragOffsetStart.minX);
    const mathDeltaY = (deltaY / canvasSize.height) * (dragOffsetStart.maxY - dragOffsetStart.minY);

    setSettings({
      minX: dragOffsetStart.minX - mathDeltaX,
      maxX: dragOffsetStart.maxX - mathDeltaX,
      minY: dragOffsetStart.minY + mathDeltaY,
      maxY: dragOffsetStart.maxY + mathDeltaY,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setMousePos(null);
  };

  // Zoom Interactions
  const handleZoom = (factor: number) => {
    setSettings((prev) => {
      const centerX = (prev.minX + prev.maxX) / 2;
      const centerY = (prev.minY + prev.maxY) / 2;
      const rangeX = (prev.maxX - prev.minX) * factor;
      const rangeY = (prev.maxY - prev.minY) * factor;

      // Safety guard to avoid extreme ratios
      if (rangeX < 1e-4 || rangeX > 1e6) return prev;

      return {
        minX: centerX - rangeX / 2,
        maxX: centerX + rangeX / 2,
        minY: centerY - rangeY / 2,
        maxY: centerY + rangeY / 2,
      };
    });
  };

  // Mouse wheel scroll zoom
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.85 : 1.15;
    handleZoom(zoomFactor);
  };

  // Double Click Zoom In
  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const mathX = toMathX(clickX, canvasSize.width);
    const mathY = toMathY(clickY, canvasSize.height);

    setSettings((prev) => {
      const rangeX = (prev.maxX - prev.minX) * 0.5;
      const rangeY = (prev.maxY - prev.minY) * 0.5;

      return {
        minX: mathX - rangeX / 2,
        maxX: mathX + rangeX / 2,
        minY: mathY - rangeY / 2,
        maxY: mathY + rangeY / 2,
      };
    });
  };

  const resetZoom = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  // Touch handlers for mobile pan/zoom support
  const [touchStartDist, setTouchStartDist] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX, y: touch.clientY });
      setDragOffsetStart({ ...settings });
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setTouchStartDist(dist);
      setDragOffsetStart({ ...settings });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1 && isDragging) {
      const touch = e.touches[0];
      const deltaX = touch.clientX - dragStart.x;
      const deltaY = touch.clientY - dragStart.y;

      const mathDeltaX = (deltaX / canvasSize.width) * (dragOffsetStart.maxX - dragOffsetStart.minX);
      const mathDeltaY = (deltaY / canvasSize.height) * (dragOffsetStart.maxY - dragOffsetStart.minY);

      setSettings({
        minX: dragOffsetStart.minX - mathDeltaX,
        maxX: dragOffsetStart.maxX - mathDeltaX,
        minY: dragOffsetStart.minY + mathDeltaY,
        maxY: dragOffsetStart.maxY + mathDeltaY,
      });
    } else if (e.touches.length === 2 && touchStartDist !== null) {
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

      // Simple touch zoom multiplier
      const factor = touchStartDist / currentDist;
      
      const centerX = (dragOffsetStart.minX + dragOffsetStart.maxX) / 2;
      const centerY = (dragOffsetStart.minY + dragOffsetStart.maxY) / 2;
      const rangeX = (dragOffsetStart.maxX - dragOffsetStart.minX) * factor;
      const rangeY = (dragOffsetStart.maxY - dragOffsetStart.minY) * factor;

      if (rangeX > 1e-3 && rangeX < 1e5) {
        setSettings({
          minX: centerX - rangeX / 2,
          maxX: centerX + rangeX / 2,
          minY: centerY - rangeY / 2,
          maxY: centerY + rangeY / 2,
        });
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setTouchStartDist(null);
  };

  // Convert mouse values to visual displays
  const mathCoordinatesUnderMouse = mousePos ? {
    x: toMathX(mousePos.x, canvasSize.width),
    y: toMathY(mousePos.y, canvasSize.height)
  } : null;

  return (
    <div className="flex flex-col h-full bg-[#1A1B1F] border border-[#333] rounded-lg overflow-hidden shadow-2xl" id="div-graph-canvas-container">
      {/* Utility coordinate summary bar */}
      <div className="flex bg-[#151619] px-4 py-3 items-center justify-between border-b border-[#2A2B30] text-[10px] font-mono uppercase tracking-wider">
        <div className="flex items-center gap-2">
          <Crosshair className="w-3.5 h-3.5 text-[#FF4444]" />
          <span className="text-[#8E9299]">OSCILLOSCOPE MATRIX LINK ACTIVE</span>
        </div>
        
        {mathCoordinatesUnderMouse ? (
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="text-[#8E9299]">
              X: <strong className="text-[#00FF41] font-bold">{Number(mathCoordinatesUnderMouse.x.toFixed(4)).toString()}</strong>
            </span>
            <span className="text-[#8E9299]">
              Y: <strong className="text-[#00FF41] font-bold">{Number(mathCoordinatesUnderMouse.y.toFixed(4)).toString()}</strong>
            </span>
          </div>
        ) : (
          <div className="text-[#555] text-[10px] font-mono leading-none">
            READY FOR SWEEP ANALYSIS
          </div>
        )}
      </div>

      {/* Main Interactive Canvas Wrapper */}
      <div ref={containerRef} className="flex-1 relative bg-[#0C0D0E] block select-none h-[450px]">
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onWheel={handleWheel}
          onDoubleClick={handleDoubleClick}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="w-full h-full block cursor-crosshair"
          id="canvas-math-grid"
        />

        {/* Tactical interactive zoom buttons overlay */}
        <div className="absolute right-4 bottom-4 flex flex-col gap-1.5 rounded-sm bg-[#151619]/90 border border-[#2A2B30] p-1 shadow-lg">
          <button
            onClick={() => handleZoom(0.7)}
            className="p-1.5 hover:bg-[#33353D] rounded-sm text-[#8E9299] hover:text-white transition active:translate-y-px"
            title="Acercar (Zoom In)"
            id="btn-zoom-in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleZoom(1.4)}
            className="p-1.5 hover:bg-[#33353D] rounded-sm text-[#8E9299] hover:text-white transition active:translate-y-px"
            title="Alejar (Zoom Out)"
            id="btn-zoom-out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetZoom}
            className="p-1.5 hover:bg-[#33353D] rounded-sm text-[#8E9299] hover:text-white transition active:translate-y-px"
            title="Restablecer vista [-10, 10]"
            id="btn-zoom-reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* View bounds indicator watermark label overlay */}
        <div className="absolute left-4 bottom-4 bg-[#151619]/95 border border-[#2A2B30] px-2.5 py-1.5 rounded-sm text-[9px] font-mono text-[#8E9299] pointer-events-none tracking-widest uppercase">
          X-SPAN: [{Number(settings.minX.toFixed(1)).toString()}, {Number(settings.maxX.toFixed(1)).toString()}]
          {' | '}
          Y-SPAN: [{Number(settings.minY.toFixed(1)).toString()}, {Number(settings.maxY.toFixed(1)).toString()}]
        </div>
      </div>
    </div>
  );
}
