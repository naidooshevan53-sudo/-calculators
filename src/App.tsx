import React, { useState, useEffect, useRef } from 'react';
import { 
  History, 
  Trash2, 
  Smartphone, 
  Monitor, 
  Sun, 
  Moon, 
  Palette, 
  Sparkles, 
  RotateCcw, 
  Copy, 
  Check, 
  HelpCircle,
  Delete,
  Calculator as CalcIcon
} from 'lucide-react';

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

type ThemeMode = 'midnight' | 'dark' | 'light' | 'cyberpunk' | 'emerald';
type CalcMode = 'standard' | 'scientific';

export default function App() {
  const [currentInput, setCurrentInput] = useState<string>('0');
  const [previousInput, setPreviousInput] = useState<string | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [shouldResetScreen, setShouldResetScreen] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('calc_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  const [theme, setTheme] = useState<ThemeMode>('midnight');
  const [calcMode, setCalcMode] = useState<CalcMode>('standard');
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(true);
  const [showHistoryPanel, setShowHistoryPanel] = useState<boolean>(false);
  const [memory, setMemory] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [angleUnit, setAngleUnit] = useState<'DEG' | 'RAD'>('DEG');

  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('calc_history', JSON.stringify(history));
    } catch {}
  }, [history]);

  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [currentInput]);

  // Haptic feedback helper
  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
  };

  const handleNumber = (digit: string) => {
    triggerHaptic();
    if (currentInput === 'Error') {
      setCurrentInput(digit === '.' ? '0.' : digit);
      setShouldResetScreen(false);
      return;
    }

    if (shouldResetScreen) {
      setCurrentInput(digit === '.' ? '0.' : digit);
      setShouldResetScreen(false);
    } else {
      if (digit === '.' && currentInput.includes('.')) return;
      if (currentInput === '0' && digit !== '.') {
        setCurrentInput(digit);
      } else {
        if (currentInput.length >= 16) return;
        setCurrentInput(currentInput + digit);
      }
    }
  };

  const handleOperator = (op: string) => {
    triggerHaptic();
    if (currentInput === 'Error') return;

    if (operator !== null && !shouldResetScreen) {
      calculateResult(op);
      return;
    }

    setPreviousInput(currentInput);
    setOperator(op);
    setShouldResetScreen(true);
  };

  const calculateResult = (nextOp: string | null = null) => {
    triggerHaptic();
    if (operator === null || previousInput === null) return;

    const prev = parseFloat(previousInput);
    const curr = parseFloat(currentInput);

    if (isNaN(prev) || isNaN(curr)) return;

    let res = 0;
    const op = operator;

    switch (op) {
      case '+':
      case '＋':
        res = prev + curr;
        break;
      case '-':
      case '−':
        res = prev - curr;
        break;
      case '×':
      case '*':
        res = prev * curr;
        break;
      case '÷':
      case '/':
        if (curr === 0) {
          setCurrentInput('Error');
          setPreviousInput(null);
          setOperator(null);
          setShouldResetScreen(true);
          return;
        }
        res = prev / curr;
        break;
      case '^':
        res = Math.pow(prev, curr);
        break;
      default:
        return;
    }

    // Clean float precision
    const cleaned = parseFloat(res.toPrecision(12)).toString();
    const expr = `${previousInput} ${op} ${currentInput}`;

    const newHistoryItem: HistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      expression: expr,
      result: cleaned,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };

    setHistory(prevList => [newHistoryItem, ...prevList.slice(0, 49)]);
    setCurrentInput(cleaned);
    setPreviousInput(nextOp ? cleaned : null);
    setOperator(nextOp);
    setShouldResetScreen(true);
  };

  const handleEquals = () => {
    if (operator === null || previousInput === null) return;
    calculateResult(null);
    setOperator(null);
    setPreviousInput(null);
  };

  const handleClear = () => {
    triggerHaptic();
    setCurrentInput('0');
    setPreviousInput(null);
    setOperator(null);
    setShouldResetScreen(false);
  };

  const handleDelete = () => {
    triggerHaptic();
    if (currentInput === 'Error' || shouldResetScreen) {
      setCurrentInput('0');
      setShouldResetScreen(false);
      return;
    }
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      setCurrentInput('0');
    } else {
      setCurrentInput(currentInput.slice(0, -1));
    }
  };

  const handleSign = () => {
    triggerHaptic();
    if (currentInput === 'Error' || currentInput === '0') return;
    setCurrentInput(prev => prev.startsWith('-') ? prev.slice(1) : '-' + prev);
  };

  const handlePercent = () => {
    triggerHaptic();
    if (currentInput === 'Error') return;
    const val = parseFloat(currentInput) / 100;
    setCurrentInput(parseFloat(val.toPrecision(12)).toString());
  };

  const handleScientific = (func: string) => {
    triggerHaptic();
    if (currentInput === 'Error') return;
    const val = parseFloat(currentInput);
    if (isNaN(val)) return;

    let res = 0;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const toDeg = (rad: number) => (rad * 180) / Math.PI;

    switch (func) {
      case 'sin':
        res = Math.sin(angleUnit === 'DEG' ? toRad(val) : val);
        break;
      case 'cos':
        res = Math.cos(angleUnit === 'DEG' ? toRad(val) : val);
        break;
      case 'tan':
        res = Math.tan(angleUnit === 'DEG' ? toRad(val) : val);
        break;
      case 'asin':
        res = angleUnit === 'DEG' ? toDeg(Math.asin(val)) : Math.asin(val);
        break;
      case 'acos':
        res = angleUnit === 'DEG' ? toDeg(Math.acos(val)) : Math.acos(val);
        break;
      case 'atan':
        res = angleUnit === 'DEG' ? toDeg(Math.atan(val)) : Math.atan(val);
        break;
      case 'log':
        if (val <= 0) { setCurrentInput('Error'); return; }
        res = Math.log10(val);
        break;
      case 'ln':
        if (val <= 0) { setCurrentInput('Error'); return; }
        res = Math.log(val);
        break;
      case 'sqrt':
        if (val < 0) { setCurrentInput('Error'); return; }
        res = Math.sqrt(val);
        break;
      case 'square':
        res = val * val;
        break;
      case 'cube':
        res = val * val * val;
        break;
      case 'factorial':
        if (val < 0 || !Number.isInteger(val)) { setCurrentInput('Error'); return; }
        let f = 1;
        for (let i = 2; i <= val; i++) f *= i;
        res = f;
        break;
      case 'reciprocal':
        if (val === 0) { setCurrentInput('Error'); return; }
        res = 1 / val;
        break;
      case 'pi':
        res = Math.PI;
        break;
      case 'e':
        res = Math.E;
        break;
      default:
        return;
    }

    const cleaned = parseFloat(res.toPrecision(12)).toString();
    setCurrentInput(cleaned);
    setShouldResetScreen(true);
  };

  // Memory functions
  const memoryClear = () => { triggerHaptic(); setMemory(0); };
  const memoryRecall = () => { triggerHaptic(); setCurrentInput(memory.toString()); setShouldResetScreen(true); };
  const memoryAdd = () => { triggerHaptic(); setMemory(memory + parseFloat(currentInput || '0')); };
  const memorySubtract = () => { triggerHaptic(); setMemory(memory - parseFloat(currentInput || '0')); };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        handleNumber(e.key);
      } else if (e.key === '+') {
        handleOperator('+');
      } else if (e.key === '-') {
        handleOperator('-');
      } else if (e.key === '*') {
        handleOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Escape') {
        handleClear();
      } else if (e.key === '%') {
        handlePercent();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentInput, operator, previousInput, shouldResetScreen]);

  // Theme Styles mapping
  const themes = {
    midnight: {
      bg: 'bg-slate-950',
      calcBg: 'bg-slate-900 border-slate-800',
      displayBg: 'bg-slate-950/80 border-slate-800/80',
      textMain: 'text-slate-100',
      textMuted: 'text-slate-400',
      btnNum: 'bg-slate-800 hover:bg-slate-700 text-slate-100 active:bg-slate-600',
      btnFunc: 'bg-slate-700/80 hover:bg-slate-600 text-amber-400 active:bg-slate-500',
      btnOp: 'bg-amber-500 hover:bg-amber-400 text-slate-950 active:bg-amber-600 font-bold',
      btnEquals: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:bg-emerald-600 font-bold',
      accent: 'from-amber-500 to-indigo-600',
    },
    dark: {
      bg: 'bg-zinc-950',
      calcBg: 'bg-zinc-900 border-zinc-800',
      displayBg: 'bg-zinc-950 border-zinc-800',
      textMain: 'text-zinc-100',
      textMuted: 'text-zinc-400',
      btnNum: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 active:bg-zinc-600',
      btnFunc: 'bg-zinc-700 hover:bg-zinc-600 text-orange-400 active:bg-zinc-500',
      btnOp: 'bg-orange-500 hover:bg-orange-400 text-white active:bg-orange-600 font-bold',
      btnEquals: 'bg-blue-600 hover:bg-blue-500 text-white active:bg-blue-700 font-bold',
      accent: 'from-orange-500 to-blue-600',
    },
    light: {
      bg: 'bg-slate-100',
      calcBg: 'bg-white border-slate-200 shadow-2xl',
      displayBg: 'bg-slate-100 border-slate-200',
      textMain: 'text-slate-800',
      textMuted: 'text-slate-500',
      btnNum: 'bg-slate-100 hover:bg-slate-200 text-slate-800 active:bg-slate-300 border border-slate-200',
      btnFunc: 'bg-slate-200 hover:bg-slate-300 text-indigo-600 active:bg-slate-400',
      btnOp: 'bg-indigo-600 hover:bg-indigo-500 text-white active:bg-indigo-700 font-bold',
      btnEquals: 'bg-emerald-600 hover:bg-emerald-500 text-white active:bg-emerald-700 font-bold',
      accent: 'from-indigo-600 to-purple-600',
    },
    cyberpunk: {
      bg: 'bg-zinc-950',
      calcBg: 'bg-zinc-900 border-yellow-500/30 shadow-[0_0_30px_rgba(234,179,8,0.15)]',
      displayBg: 'bg-black border-yellow-500/40 text-yellow-400',
      textMain: 'text-yellow-300',
      textMuted: 'text-zinc-500',
      btnNum: 'bg-zinc-900 hover:bg-zinc-800 text-yellow-300 border border-yellow-500/20 active:bg-zinc-700',
      btnFunc: 'bg-zinc-800 hover:bg-zinc-700 text-cyan-400 border border-cyan-500/30',
      btnOp: 'bg-pink-600 hover:bg-pink-500 text-white font-bold shadow-[0_0_10px_rgba(236,72,153,0.5)]',
      btnEquals: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.5)]',
      accent: 'from-pink-500 via-yellow-500 to-cyan-500',
    },
    emerald: {
      bg: 'bg-emerald-950/40',
      calcBg: 'bg-emerald-900/90 border-emerald-700/50',
      displayBg: 'bg-emerald-950 border-emerald-800',
      textMain: 'text-emerald-100',
      textMuted: 'text-emerald-400/70',
      btnNum: 'bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 active:bg-emerald-600',
      btnFunc: 'bg-emerald-700/80 hover:bg-emerald-600 text-teal-300',
      btnOp: 'bg-teal-500 hover:bg-teal-400 text-emerald-950 font-bold',
      btnEquals: 'bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold',
      accent: 'from-emerald-500 to-teal-400',
    }
  };

  const currentTheme = themes[theme];

  return (
    <div className={`min-h-screen ${currentTheme.bg} transition-colors duration-300 flex flex-col justify-between p-3 sm:p-6 select-none font-sans`}>
      {/* Top Navigation & Controls Bar */}
      <header className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 bg-slate-900/40 dark:bg-slate-900/40 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-lg">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl bg-gradient-to-br ${currentTheme.accent} text-white shadow-md`}>
            <CalcIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Precision Calculator
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">Mobile & Web • Exact Math • History</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Switcher */}
          <div className="bg-black/30 p-1 rounded-xl flex items-center border border-white/5">
            <button
              onClick={() => { triggerHaptic(); setCalcMode('standard'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                calcMode === 'standard' ? 'bg-white/20 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Standard
            </button>
            <button
              onClick={() => { triggerHaptic(); setCalcMode('scientific'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                calcMode === 'scientific' ? 'bg-white/20 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Scientific
            </button>
          </div>

          {/* Theme Selector */}
          <div className="flex items-center bg-black/30 p-1 rounded-xl border border-white/5 gap-1">
            <button
              onClick={() => setTheme('midnight')}
              title="Midnight"
              className={`w-6 h-6 rounded-full bg-slate-900 border ${theme === 'midnight' ? 'border-amber-400 scale-110' : 'border-transparent'} transition-all`}
            />
            <button
              onClick={() => setTheme('dark')}
              title="Dark"
              className={`w-6 h-6 rounded-full bg-zinc-900 border ${theme === 'dark' ? 'border-orange-500 scale-110' : 'border-transparent'} transition-all`}
            />
            <button
              onClick={() => setTheme('emerald')}
              title="Emerald"
              className={`w-6 h-6 rounded-full bg-emerald-900 border ${theme === 'emerald' ? 'border-teal-300 scale-110' : 'border-transparent'} transition-all`}
            />
            <button
              onClick={() => setTheme('cyberpunk')}
              title="Cyberpunk"
              className={`w-6 h-6 rounded-full bg-gradient-to-r from-pink-500 to-cyan-500 border ${theme === 'cyberpunk' ? 'border-yellow-400 scale-110' : 'border-transparent'} transition-all`}
            />
            <button
              onClick={() => setTheme('light')}
              title="Light"
              className={`w-6 h-6 rounded-full bg-white border ${theme === 'light' ? 'border-indigo-600 scale-110' : 'border-transparent'} transition-all`}
            />
          </div>

          {/* Frame Toggle (Desktop vs Mobile Preview) */}
          <button
            onClick={() => { triggerHaptic(); setIsMobileFrame(!isMobileFrame); }}
            title={isMobileFrame ? "Expand to Full View" : "Simulate Mobile Frame"}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors hidden md:flex items-center justify-center"
          >
            {isMobileFrame ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
          </button>

          {/* History Toggle Button */}
          <button
            onClick={() => { triggerHaptic(); setShowHistoryPanel(!showHistoryPanel); }}
            title="History"
            className={`p-2 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-semibold ${
              showHistoryPanel ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/10 hover:bg-white/20 text-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">History</span>
            {history.length > 0 && (
              <span className="bg-amber-400 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                {history.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center my-4">
        <div className={`w-full transition-all duration-300 flex flex-col items-center ${
          isMobileFrame && calcMode === 'standard' ? 'max-w-sm' : calcMode === 'scientific' ? 'max-w-xl' : 'max-w-md'
        }`}>
          
          {/* Device Frame Wrapper for Mobile Preview */}
          <div className={`w-full ${isMobileFrame ? 'p-3 sm:p-4 bg-black/65 backdrop-blur-xl rounded-[36px] shadow-2xl border-4 border-slate-800/80 ring-1 ring-white/10' : ''}`}>
            
            {/* Calculator Body */}
            <div className={`w-full ${currentTheme.calcBg} border rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col gap-4 transition-all`}>
              
              {/* Display Screen */}
              <div className={`w-full ${currentTheme.displayBg} border rounded-2xl p-4 flex flex-col justify-end min-h-[110px] shadow-inner relative overflow-hidden`}>
                
                {/* Memory & Angle Badge */}
                <div className="flex justify-between items-center text-xs opacity-75 mb-1">
                  {memory !== 0 ? (
                    <span className="bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-md font-mono font-bold">
                      M: {memory}
                    </span>
                  ) : <span />}
                  {calcMode === 'scientific' && (
                    <button
                      onClick={() => { triggerHaptic(); setAngleUnit(angleUnit === 'DEG' ? 'RAD' : 'DEG'); }}
                      className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-slate-300 hover:bg-white/20 font-semibold"
                    >
                      {angleUnit}
                    </button>
                  )}
                </div>

                {/* History Expression Preview */}
                <div className={`text-sm sm:text-base font-mono text-right min-h-[24px] overflow-x-auto whitespace-nowrap ${currentTheme.textMuted}`}>
                  {previousInput !== null && operator !== null ? `${previousInput} ${operator}` : ''}
                </div>

                {/* Current Input Display */}
                <div
                  ref={displayRef}
                  className={`text-3xl sm:text-4xl font-bold font-mono text-right overflow-x-auto whitespace-nowrap py-1 ${currentTheme.textMain}`}
                >
                  {currentInput}
                </div>
              </div>

              {/* Memory Strip */}
              <div className="grid grid-cols-4 gap-2 text-xs font-semibold">
                <button onClick={memoryClear} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">MC</button>
                <button onClick={memoryRecall} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">MR</button>
                <button onClick={memoryAdd} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">M+</button>
                <button onClick={memorySubtract} className="py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">M-</button>
              </div>

              {/* Scientific Keypad Extension */}
              {calcMode === 'scientific' && (
                <div className="grid grid-cols-5 gap-2 pt-1 border-t border-white/10">
                  <button onClick={() => handleScientific('sin')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">sin</button>
                  <button onClick={() => handleScientific('cos')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">cos</button>
                  <button onClick={() => handleScientific('tan')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">tan</button>
                  <button onClick={() => handleScientific('log')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">log</button>
                  <button onClick={() => handleScientific('ln')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">ln</button>

                  <button onClick={() => handleScientific('sqrt')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">√x</button>
                  <button onClick={() => handleScientific('square')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">x²</button>
                  <button onClick={() => handleScientific('cube')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">x³</button>
                  <button onClick={() => handleOperator('^')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">x^y</button>
                  <button onClick={() => handleScientific('factorial')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">n!</button>

                  <button onClick={() => handleScientific('reciprocal')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">1/x</button>
                  <button onClick={() => handleScientific('pi')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">π</button>
                  <button onClick={() => handleScientific('e')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">e</button>
                  <button onClick={() => handleScientific('asin')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">sin⁻¹</button>
                  <button onClick={() => handleScientific('acos')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300">cos⁻¹</button>
                </div>
              )}

              {/* Standard Keypad Grid */}
              <div className="grid grid-cols-4 gap-2.5">
                {/* Row 1 */}
                <button
                  onClick={handleClear}
                  className="h-14 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold text-base transition-all active:scale-95"
                >
                  AC
                </button>
                <button
                  onClick={handleDelete}
                  className={`h-14 rounded-2xl ${currentTheme.btnFunc} font-bold text-base transition-all active:scale-95 flex items-center justify-center`}
                >
                  <Delete className="w-5 h-5" />
                </button>
                <button
                  onClick={handlePercent}
                  className={`h-14 rounded-2xl ${currentTheme.btnFunc} font-bold text-base transition-all active:scale-95`}
                >
                  %
                </button>
                <button
                  onClick={() => handleOperator('÷')}
                  className={`h-14 rounded-2xl ${currentTheme.btnOp} text-lg transition-all active:scale-95`}
                >
                  ÷
                </button>

                {/* Row 2 */}
                <button
                  onClick={() => handleNumber('7')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  7
                </button>
                <button
                  onClick={() => handleNumber('8')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  8
                </button>
                <button
                  onClick={() => handleNumber('9')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  9
                </button>
                <button
                  onClick={() => handleOperator('×')}
                  className={`h-14 rounded-2xl ${currentTheme.btnOp} text-lg transition-all active:scale-95`}
                >
                  ×
                </button>

                {/* Row 3 */}
                <button
                  onClick={() => handleNumber('4')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  4
                </button>
                <button
                  onClick={() => handleNumber('5')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  5
                </button>
                <button
                  onClick={() => handleNumber('6')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  6
                </button>
                <button
                  onClick={() => handleOperator('-')}
                  className={`h-14 rounded-2xl ${currentTheme.btnOp} text-lg transition-all active:scale-95`}
                >
                  −
                </button>

                {/* Row 4 */}
                <button
                  onClick={() => handleNumber('1')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  1
                </button>
                <button
                  onClick={() => handleNumber('2')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  2
                </button>
                <button
                  onClick={() => handleNumber('3')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  3
                </button>
                <button
                  onClick={() => handleOperator('+')}
                  className={`h-14 rounded-2xl ${currentTheme.btnOp} text-lg transition-all active:scale-95`}
                >
                  +
                </button>

                {/* Row 5 */}
                <button
                  onClick={handleSign}
                  className={`h-14 rounded-2xl ${currentTheme.btnFunc} font-semibold text-sm transition-all active:scale-95`}
                >
                  ±
                </button>
                <button
                  onClick={() => handleNumber('0')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  0
                </button>
                <button
                  onClick={() => handleNumber('.')}
                  className={`h-14 rounded-2xl ${currentTheme.btnNum} font-semibold text-lg transition-all active:scale-95`}
                >
                  .
                </button>
                <button
                  onClick={handleEquals}
                  className={`h-14 rounded-2xl ${currentTheme.btnEquals} text-xl transition-all active:scale-95 shadow-lg`}
                >
                  =
                </button>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* History Slide-Over / Modal Panel */}
      {showHistoryPanel && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full p-5 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-bold text-white">Calculation History</h2>
              </div>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button
                    onClick={() => { triggerHaptic(); setHistory([]); }}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                )}
                <button
                  onClick={() => setShowHistoryPanel(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-20 text-slate-500 flex flex-col items-center gap-2">
                  <History className="w-10 h-10 stroke-1" />
                  <p>No calculation history yet.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setCurrentInput(item.result);
                      setShowHistoryPanel(false);
                    }}
                    className="p-3.5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 cursor-pointer transition-all group flex flex-col gap-1 shadow-sm"
                  >
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>{item.timestamp}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(item.result);
                          setCopiedId(item.id);
                          setTimeout(() => setCopiedId(null), 1500);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-white/10 text-slate-300 flex items-center gap-1"
                        title="Copy Result"
                      >
                        {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                    <div className="text-sm font-mono text-slate-300 text-right">{item.expression} =</div>
                    <div className="text-xl font-bold font-mono text-white text-right">{item.result}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer info */}
      <footer className="text-center text-xs text-slate-500 py-2">
        Precision Mobile Calculator • Built with React & Tailwind CSS
      </footer>
    </div>
  );
}
