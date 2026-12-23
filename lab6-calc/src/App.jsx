import { useState } from 'react';
import Display from './components/Display';
import Keypad from './components/Keypad';
import { evaluateExpression } from './utils/evaluateExpression';
import './App.css';

export default function App() {
    const [expression, setExpression] = useState('');
    const [error, setError] = useState('');

    const handleClick = (btn) => {
        setError('');

        if (btn === 'C') {
            setExpression('');
            return;
        }

        if (btn === '←') {
            setExpression((prev) => prev.slice(0, -1));
            return;
        }

        if (btn === '=') {
            try {
                const res = evaluateExpression(expression);
                setExpression(res);
            } catch (e) {
                setError(e.message);
            }
            return;
        }

        setExpression((prev) => prev + btn);
    };

    return (
        <div className="calculator-page">
            <div className="calculator">
                <Display expression={expression} error={error} />
                <Keypad onButtonClick={handleClick} />
            </div>
        </div>
    );
}