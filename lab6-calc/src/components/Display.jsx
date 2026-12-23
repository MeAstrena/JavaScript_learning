export default function Display({ expression, error }) {
    return (
        <div className="display">
            <div className="expression">{expression || '0'}</div>
            {error && <div className="error">{error}</div>}
        </div>
    );
}