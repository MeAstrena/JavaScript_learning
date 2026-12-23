const operatorList = ['/', '*', '-', '+', '(', ')'];

export default function Button({ label, onClick }) {
    const isEqual = label === '=';
    const isClear = label === 'C';
    const isOperator = operatorList.includes(label);

    let className = 'btn';
    if (isEqual) className += ' equal';
    else if (isClear) className += ' clear';
    else if (isOperator) className += ' operator';

    return (
        <button className={className} onClick={() => onClick(label)}>
            {label}
        </button>
    );
}