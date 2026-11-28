import React, { useState } from 'react';
import { X, RotateCcw, Delete } from 'lucide-react';

export default function ScientificCalculator({ isOpen, onClose }) {
  const [display, setDisplay] = useState('0');
  const [memory, setMemory] = useState(0);
  const [isRad, setIsRad] = useState(true);

  if (!isOpen) return null;

  const handleNum = (val) => {
    setDisplay((prev) => (prev === '0' || prev === 'Error' ? String(val) : prev + val));
  };

  const handleClear = () => {
    setDisplay('0');
  };

  const handleBackspace = () => {
    setDisplay((prev) => (prev.length <= 1 || prev === 'Error' ? '0' : prev.slice(0, -1)));
  };

  const calculate = () => {
    try {
      // Safe math evaluation
      let expr = display
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'Math.PI')
        .replace(/e/g, 'Math.E');
      
      // eslint-disable-next-line no-eval
      const res = Function(`"use strict"; return (${expr})`)();
      setDisplay(String(Number(res.toFixed(8))));
    } catch (e) {
      setDisplay('Error');
    }
  };

  const handleFunction = (fn) => {
    try {
      const val = parseFloat(display);
      let res = 0;
      const angleMultiplier = isRad ? 1 : Math.PI / 180;

      switch (fn) {
        case 'sin':
          res = Math.sin(val * angleMultiplier);
          break;
        case 'cos':
          res = Math.cos(val * angleMultiplier);
          break;
        case 'tan':
          res = Math.tan(val * angleMultiplier);
          break;
        case 'asin':
          res = Math.asin(val) / angleMultiplier;
          break;
        case 'acos':
          res = Math.acos(val) / angleMultiplier;
          break;
        case 'atan':
          res = Math.atan(val) / angleMultiplier;
          break;
        case 'ln':
          res = Math.log(val);
          break;
        case 'log':
          res = Math.log10(val);
          break;
        case 'sqrt':
          res = Math.sqrt(val);
          break;
        case 'cbrt':
          res = Math.cbrt(val);
          break;
        case 'sq':
          res = Math.pow(val, 2);
          break;
        case 'cube':
          res = Math.pow(val, 3);
          break;
        case 'inv':
          res = 1 / val;
          break;
        case 'fact':
          res = factorial(Math.floor(val));
          break;
        case 'exp':
          res = Math.exp(val);
          break;
        default:
          return;
      }
      setDisplay(String(Number(res.toFixed(8))));
    } catch (e) {
      setDisplay('Error');
    }
  };

  const factorial = (n) => {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let r = 1;
    for (let i = 2; i <= Math.min(n, 100); i++) r *= i;
    return r;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden text-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
            <span className="text-sm font-semibold tracking-wide text-slate-200">GATE Virtual Calculator</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsRad(!isRad)}
              className="text-xs px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 font-mono text-blue-400 font-medium"
            >
              {isRad ? 'RAD' : 'DEG'}
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700/50">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800">
          <div className="text-right font-mono text-2xl font-bold tracking-wider text-emerald-400 overflow-x-auto whitespace-nowrap py-2 px-1">
            {display}
          </div>
        </div>

        {/* Buttons Grid */}
        <div className="p-3 grid grid-cols-5 gap-1.5 text-xs font-mono select-none">
          {/* Row 1 */}
          <button onClick={() => handleFunction('sin')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-blue-300">sin</button>
          <button onClick={() => handleFunction('cos')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-blue-300">cos</button>
          <button onClick={() => handleFunction('tan')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-blue-300">tan</button>
          <button onClick={() => handleFunction('ln')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-amber-300">ln</button>
          <button onClick={() => handleFunction('log')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-amber-300">log</button>

          {/* Row 2 */}
          <button onClick={() => handleFunction('asin')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-blue-300">sin⁻¹</button>
          <button onClick={() => handleFunction('acos')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-blue-300">cos⁻¹</button>
          <button onClick={() => handleFunction('atan')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-blue-300">tan⁻¹</button>
          <button onClick={() => handleFunction('sqrt')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-purple-300">√x</button>
          <button onClick={() => handleFunction('sq')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-purple-300">x²</button>

          {/* Row 3 */}
          <button onClick={() => handleFunction('fact')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-purple-300">n!</button>
          <button onClick={() => handleFunction('inv')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-purple-300">1/x</button>
          <button onClick={() => handleNum('π')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-teal-300">π</button>
          <button onClick={() => handleNum('e')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-teal-300">e</button>
          <button onClick={handleBackspace} className="btn-calc bg-rose-950/80 text-rose-300 hover:bg-rose-900"><Delete className="w-3.5 h-3.5 mx-auto" /></button>

          {/* Row 4 */}
          <button onClick={() => handleNum('(')} className="btn-calc bg-slate-800 hover:bg-slate-700">(</button>
          <button onClick={() => handleNum(')')} className="btn-calc bg-slate-800 hover:bg-slate-700">)</button>
          <button onClick={handleClear} className="btn-calc bg-rose-700 text-white font-bold hover:bg-rose-600">C</button>
          <button onClick={() => handleNum('÷')} className="btn-calc bg-indigo-900/60 hover:bg-indigo-800 text-indigo-300">÷</button>
          <button onClick={() => handleNum('×')} className="btn-calc bg-indigo-900/60 hover:bg-indigo-800 text-indigo-300">×</button>

          {/* Row 5 */}
          <button onClick={() => handleNum('7')} className="btn-num">7</button>
          <button onClick={() => handleNum('8')} className="btn-num">8</button>
          <button onClick={() => handleNum('9')} className="btn-num">9</button>
          <button onClick={() => handleNum('-')} className="btn-calc bg-indigo-900/60 hover:bg-indigo-800 text-indigo-300">-</button>
          <button onClick={() => handleFunction('exp')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-amber-300">eˣ</button>

          {/* Row 6 */}
          <button onClick={() => handleNum('4')} className="btn-num">4</button>
          <button onClick={() => handleNum('5')} className="btn-num">5</button>
          <button onClick={() => handleNum('6')} className="btn-num">6</button>
          <button onClick={() => handleNum('+')} className="btn-calc bg-indigo-900/60 hover:bg-indigo-800 text-indigo-300">+</button>
          <button onClick={() => handleFunction('cube')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-purple-300">x³</button>

          {/* Row 7 */}
          <button onClick={() => handleNum('1')} className="btn-num">1</button>
          <button onClick={() => handleNum('2')} className="btn-num">2</button>
          <button onClick={() => handleNum('3')} className="btn-num">3</button>
          <button onClick={() => handleNum('.')} className="btn-num font-bold">.</button>
          <button onClick={calculate} className="btn-calc bg-emerald-600 hover:bg-emerald-500 text-white font-bold row-span-2 text-base">=</button>

          {/* Row 8 */}
          <button onClick={() => handleNum('0')} className="btn-num col-span-2">0</button>
          <button onClick={() => handleNum('00')} className="btn-num">00</button>
          <button onClick={() => handleFunction('cbrt')} className="btn-calc bg-slate-800 hover:bg-slate-700 text-purple-300">∛x</button>
        </div>
      </div>
    </div>
  );
}
