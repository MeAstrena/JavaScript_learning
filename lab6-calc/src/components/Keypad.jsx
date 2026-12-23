import Button from './Button';

const buttons = [
    'C', '(', ')', '←',
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '=', '+'
];

export default function Keypad({ onButtonClick }) {
    return (
        <div className="buttons">
            {buttons.map((btn) => (
                <Button key={btn} label={btn} onClick={onButtonClick} />
            ))}
        </div>
    );
}