export function evaluateExpression(expr) {
    let i = 0;
    const s = expr.replace(/\s+/g, '');

    function parseExpression() {
        let value = parseTerm();
        while (i < s.length && (s[i] === '+' || s[i] === '-')) {
            const op = s[i++];
            const next = parseTerm();
            if (op === '+') value += next;
            else value -= next;
        }
        return value;
    }

    function parseTerm() {
        let value = parseFactor();
        while (i < s.length && (s[i] === '*' || s[i] === '/')) {
            const op = s[i++];
            const next = parseFactor();
            if (op === '*') value *= next;
            else {
                if (next === 0) throw new Error('Деление на ноль');
                value /= next;
            }
        }
        return value;
    }

    function parseFactor() {
        if (s[i] === '+') {
            i++;
            return parseFactor();
        }
        if (s[i] === '-') {
            i++;
            return -parseFactor();
        }
        if (s[i] === '(') {
            i++;
            const value = parseExpression();
            if (s[i] !== ')') throw new Error('Ошибка скобок');
            i++;
            return value;
        }
        const start = i;
        while (i < s.length && /[0-9.]/.test(s[i])) i++;
        if (start === i) throw new Error('Ошибка выражения');
        const num = parseFloat(s.slice(start, i));
        if (Number.isNaN(num)) throw new Error('Ошибка числа');
        return num;
    }

    if (!s) return '0';
    const result = parseExpression();
    if (i < s.length) throw new Error('Ошибка синтаксиса');
    if (!Number.isFinite(result)) throw new Error('Ошибка вычисления');
    return Number(result.toFixed(10)).toString();
}