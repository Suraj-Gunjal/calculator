'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './Calculator.module.css';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  label?: string;
}

const Button: React.FC<ButtonProps> = ({ children, onClick, className = '', label = '' }) => (
  <div style={{ display: 'flex', flexDirection: 'column' }}>
    {label && <span className={styles.label}>{label}</span>}
    <button onClick={onClick} className={`${styles.button} ${className}`}>
      {children}
    </button>
  </div>
);

const Calculator: React.FC = () => {
  const [currentValue, setCurrentValue] = useState('0');
  const [previousValue, setPreviousValue] = useState('');
  const [operation, setOperation] = useState<string | null>(null);
  const [shouldResetDisplay, setShouldResetDisplay] = useState(false);

  const clear = useCallback(() => {
    setCurrentValue('0');
    setPreviousValue('');
    setOperation(null);
  }, []);

  const deleteNumber = useCallback(() => {
    if (currentValue === '0' || currentValue.length === 1) {
      setCurrentValue('0');
    } else {
      setCurrentValue(currentValue.slice(0, -1));
    }
  }, [currentValue]);

  const appendNumber = useCallback((number: string) => {
    if (number === '.' && currentValue.includes('.')) return;
    if (shouldResetDisplay) {
      setCurrentValue(number);
      setShouldResetDisplay(false);
    } else {
      setCurrentValue(currentValue === '0' && number !== '.' ? number : currentValue + number);
    }
  }, [currentValue, shouldResetDisplay]);

  const compute = useCallback(() => {
    let computation;
    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);
    if (isNaN(prev) || isNaN(current)) return;

    switch (operation) {
      case '+': computation = prev + current; break;
      case '-': computation = prev - current; break;
      case '×': computation = prev * current; break;
      case '÷':
        if (current === 0) {
          alert("Cannot divide by zero");
          clear();
          return;
        }
        computation = prev / current;
        break;
      case '^': computation = Math.pow(prev, current); break;
      default: return;
    }

    setCurrentValue(computation.toString());
    setOperation(null);
    setPreviousValue('');
    setShouldResetDisplay(true);
  }, [currentValue, previousValue, operation, clear]);

  const chooseOperation = useCallback((op: string) => {
    if (currentValue === '') return;
    if (previousValue !== '') {
      compute();
    }
    setOperation(op);
    setPreviousValue(currentValue);
    setShouldResetDisplay(true);
  }, [currentValue, previousValue, compute]);

  const scientificCompute = useCallback((func: string) => {
    const current = parseFloat(currentValue);
    if (isNaN(current)) return;
    let result;

    switch (func) {
      case 'sin': result = Math.sin(current * (Math.PI / 180)); break;
      case 'cos': result = Math.cos(current * (Math.PI / 180)); break;
      case 'tan': result = Math.tan(current * (Math.PI / 180)); break;
      case 'log': result = Math.log10(current); break;
      case 'ln': result = Math.log(current); break;
      case 'sqrt': result = Math.sqrt(current); break;
      case 'sqr': result = Math.pow(current, 2); break;
      case 'exp': result = Math.exp(current); break;
      case 'abs': result = Math.abs(current); break;
      case 'inv': result = 1 / current; break;
      default: return;
    }

    setCurrentValue(result.toFixed(8).replace(/\.?0+$/, ''));
    setShouldResetDisplay(true);
  }, [currentValue]);

  const setConstant = useCallback((constant: string) => {
    if (constant === 'PI') setCurrentValue(Math.PI.toString().slice(0, 10));
    setShouldResetDisplay(true);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') appendNumber(e.key);
    if (e.key === 'Enter' || e.key === '=') compute();
    if (e.key === 'Backspace') deleteNumber();
    if (e.key === 'Escape') clear();
    if (['+', '-', '*', '/'].includes(e.key)) {
      const opMap: { [key: string]: string } = { '*': '×', '/': '÷' };
      chooseOperation(opMap[e.key] || e.key);
    }
  }, [appendNumber, compute, deleteNumber, clear, chooseOperation]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className={styles.container}>
      <div className={styles.calculator}>
        <div className={styles.solarPanel}>
          <div className={styles.solarSection}></div>
          <div className={styles.solarSection}></div>
          <div className={styles.solarSection}></div>
          <div className={styles.solarSection}></div>
        </div>
        
        <div className={styles.header}>
          <span className={styles.brand}>CASIO</span>
          <span className={styles.model}>fx-260 SOLAR II</span>
        </div>

        <div className={styles.display}>
          <div className={styles.previousValue}>
            {previousValue} {operation}
          </div>
          <div className={styles.currentValue}>{currentValue}</div>
        </div>

        <div className={styles.grid}>
          {/* Row 1 Scientific */}
          <Button label="SHIFT" className={styles.scientific}>MODE</Button>
          <Button label="√" onClick={() => scientificCompute('sqrt')} className={styles.scientific}>x²</Button>
          <Button label="10ˣ" onClick={() => scientificCompute('log')} className={styles.scientific}>log</Button>
          <Button label="eˣ" onClick={() => scientificCompute('ln')} className={styles.scientific}>ln</Button>
          <Button className={styles.scientific}>ON</Button>

          {/* Row 2 Scientific */}
          <Button label="° ' ''" className={styles.scientific}>hyp</Button>
          <Button label="sin⁻¹" onClick={() => scientificCompute('sin')} className={styles.scientific}>sin</Button>
          <Button label="cos⁻¹" onClick={() => scientificCompute('cos')} className={styles.scientific}>cos</Button>
          <Button label="tan⁻¹" onClick={() => scientificCompute('tan')} className={styles.scientific}>tan</Button>
          <Button className={styles.scientific}>a b/c</Button>

          {/* Row 3 Scientific */}
          <Button label="³√" onClick={() => scientificCompute('abs')} className={styles.scientific}>+/-</Button>
          <Button label="x³" className={styles.scientific}>▶</Button>
          <Button label="x<>y" onClick={() => scientificCompute('inv')} className={styles.scientific}>(---</Button>
          <Button label="1/x" className={styles.scientific}>---)</Button>
          <Button label="xʸ" onClick={() => chooseOperation('^')} className={styles.scientific}>MR</Button>

          {/* Row 4: 7 8 9 C AC */}
          <Button onClick={() => appendNumber('7')} className={styles.number}>7</Button>
          <Button onClick={() => appendNumber('8')} className={styles.number}>8</Button>
          <Button onClick={() => appendNumber('9')} className={styles.number}>9</Button>
          <Button onClick={deleteNumber} className={`${styles.blue}`}>C</Button>
          <Button onClick={clear} className={`${styles.blue}`}>AC</Button>

          {/* Row 5: 4 5 6 X / */}
          <Button onClick={() => appendNumber('4')} className={styles.number}>4</Button>
          <Button onClick={() => appendNumber('5')} className={styles.number}>5</Button>
          <Button onClick={() => appendNumber('6')} className={styles.number}>6</Button>
          <Button onClick={() => chooseOperation('×')} className={styles.operator}>×</Button>
          <Button onClick={() => chooseOperation('÷')} className={styles.operator}>÷</Button>

          {/* Row 6: 1 2 3 + - */}
          <Button onClick={() => appendNumber('1')} className={styles.number}>1</Button>
          <Button onClick={() => appendNumber('2')} className={styles.number}>2</Button>
          <Button onClick={() => appendNumber('3')} className={styles.number}>3</Button>
          <Button onClick={() => chooseOperation('+')} className={styles.operator}>+</Button>
          <Button onClick={() => chooseOperation('-')} className={styles.operator}>-</Button>

          {/* Row 7: 0 . EXP = M+ */}
          <Button onClick={() => appendNumber('0')} className={styles.number}>0</Button>
          <Button onClick={() => appendNumber('.')} className={styles.number}>.</Button>
          <Button label="π" onClick={() => setConstant('PI')} className={styles.number}>EXP</Button>
          <Button onClick={compute} className={styles.operator}>=</Button>
          <Button label="M-" className={styles.operator}>M+</Button>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
