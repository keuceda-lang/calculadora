import { AngleMode } from '../types';

/**
 * Clean and prepare mathematical expressions into valid executable JavaScript syntax.
 */
export function transpileExpression(expr: string): string {
  let cleaned = expr.trim();
  if (!cleaned) return '0';

  // Lowercase the expression but avoid corrupting standard letters
  cleaned = cleaned.toLowerCase();

  // Replace common representations
  cleaned = cleaned.replace(/[\u00d7\u2022]/g, '*'); // multiplication characters
  cleaned = cleaned.replace(/[\u00f7]/g, '/'); // division character
  cleaned = cleaned.replace(/\^/g, '**'); // power operator

  // Handle implicit multiplication between:
  // 1. Digital constant (integer/decimal) followed by a variable/function or open paren (e.g., 2x -> 2*x, 3.14cos -> 3.14*cos, 5(x) -> 5*(x))
  cleaned = cleaned.replace(/(\d+(?:\.\d+)?)\s*([a-z\(])/g, '$1 * $2');

  // 2. Variable 'x' or closing parenthesis followed by identifier, number or open paren (e.g., x(x+1) -> x*(x+1), (x+1)2 -> (x+1)*2, (x+1)(x-1) -> (x+1)*(x-1))
  cleaned = cleaned.replace(/([x)])\s*([a-z0-9\(])/g, '$1 * $2');

  // Let's replace constants like 'pi' and 'e' if they are standalone, but NOT if they are part of function/word.
  // We can do this safely by passing 'pi' and 'e' as context variables in new Function, so no string replacement for 'pi' and 'e' is even needed!
  // Same for maths like sin, cos, tan, log, ln, sqrt, abs

  return cleaned;
}

/**
 * Creates a safe execution scope function for graphing evaluation.
 * Returns a function that takes 'x' and returns evaluated 'y' number.
 */
export function createEvaluator(expr: string, angleMode: AngleMode): (x: number) => number {
  const transpiled = transpileExpression(expr);

  // Define environment helpers
  const pi = Math.PI;
  const e = Math.E;

  const sin = (val: number) => {
    const angle = angleMode === 'deg' ? (val * Math.PI) / 180 : val;
    return Math.sin(angle);
  };

  const cos = (val: number) => {
    const angle = angleMode === 'deg' ? (val * Math.PI) / 180 : val;
    return Math.cos(angle);
  };

  const tan = (val: number) => {
    const angle = angleMode === 'deg' ? (val * Math.PI) / 180 : val;
    return Math.tan(angle);
  };

  const log = (val: number) => Math.log10(val);
  const ln = (val: number) => Math.log(val);
  const sqrt = (val: number) => Math.sqrt(val);
  const abs = (val: number) => Math.abs(val);
  const exp = (val: number) => Math.exp(val);

  try {
    // Generate executable function
    // Signature: (x, pi, e, sin, cos, tan, log, ln, sqrt, abs, exp)
    const runner = new Function(
      'x',
      'pi',
      'e',
      'sin',
      'cos',
      'tan',
      'log',
      'ln',
      'sqrt',
      'abs',
      'exp',
      `try {
        return ${transpiled};
      } catch (err) {
        return NaN;
      }`
    );

    return (x: number) => {
      try {
        const val = runner(x, pi, e, sin, cos, tan, log, ln, sqrt, abs, exp);
        return typeof val === 'number' && !isNaN(val) ? val : NaN;
      } catch {
        return NaN;
      }
    };
  } catch (err) {
    // Return a dummy NaN function on compile error
    return () => NaN;
  }
}

/**
 * Safely evaluates general arithmetic/scientific calculations without variable context.
 * Useful for the main scientific calculator display.
 */
export function evaluateScientific(expr: string, angleMode: AngleMode): string {
  // If expression is empty, return empty
  if (!expr.trim()) return '';

  let code = transpileExpression(expr);

  // In scientific calculations, 'x' might not be defined. We substitute it with NaN or check if it contains 'x'.
  if (/\bx\b/.test(code)) {
    // If it has 'x', it's a variable expression. We can tell the user it requires graphing.
    return 'Error: Use X in Graph';
  }

  // Create environment mappings
  const pi = Math.PI;
  const e = Math.E;

  const sin = (val: number) => {
    const angle = angleMode === 'deg' ? (val * Math.PI) / 180 : val;
    // Round periodic outcomes near zero to exact zeroes (e.g. sin(180) = 0, sin(pi) = 0)
    const result = Math.sin(angle);
    return Math.abs(result) < 1e-14 ? 0 : result;
  };

  const cos = (val: number) => {
    const angle = angleMode === 'deg' ? (val * Math.PI) / 180 : val;
    const result = Math.cos(angle);
    return Math.abs(result) < 1e-14 ? 0 : result;
  };

  const tan = (val: number) => {
    const angle = angleMode === 'deg' ? (val * Math.PI) / 180 : val;
    if (angleMode === 'deg' && Math.abs(val % 180) === 90) return NaN;
    const result = Math.tan(angle);
    return Math.abs(result) < 1e-14 ? 0 : result;
  };

  const log = (val: number) => Math.log10(val);
  const ln = (val: number) => Math.log(val);
  const sqrt = (val: number) => Math.sqrt(val);
  const abs = (val: number) => Math.abs(val);
  const exp = (val: number) => Math.exp(val);

  try {
    const runner = new Function(
      'pi',
      'e',
      'sin',
      'cos',
      'tan',
      'log',
      'ln',
      'sqrt',
      'abs',
      'exp',
      `return (${code});`
    );

    const result = runner(pi, e, sin, cos, tan, log, ln, sqrt, abs, exp);
    if (result === undefined || result === null || isNaN(result)) {
      return 'Error';
    }
    // Limit precision nicely
    if (typeof result === 'number') {
      if (!isFinite(result)) return 'Indefinido';
      // If it is integer, return as integer
      if (Number.isInteger(result)) return result.toString();
      // Otherwise, return float with up to 10 decimal digits
      const formatted = Number(result.toFixed(10)).toString();
      return formatted;
    }
    return String(result);
  } catch (err) {
    return 'Error';
  }
}
