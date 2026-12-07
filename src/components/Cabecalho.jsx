export default function Cabecalho() {
  return (
    <header className="relative w-full h-40 border-b-[6px] border-[#b49740] flex items-center justify-center overflow-hidden shrink-0">
      <img
        src="/imagens/fundo.JPG"
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <img
        src="/imagens/logo.png"
        alt="Omarceneiro"
        className="relative z-10 h-full max-h-32 object-contain"
      />
    </header>
  );
}
