// Campo com rótulo à esquerda e linha de preenchimento
export default function Campo({ label, labelClass = 'w-24', className = '', ...inputProps }) {
  return (
    <div className={`flex items-end ${className}`}>
      <span className={`text-sm shrink-0 ${labelClass}`}>{label}</span>
      <input type="text" className="input-line" {...inputProps} />
    </div>
  );
}
