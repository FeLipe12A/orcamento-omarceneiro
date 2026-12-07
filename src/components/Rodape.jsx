import { EMPRESA } from '../dadosEmpresa';

export default function Rodape() {
  return (
    <footer className="h-20 bg-[#1a1a1a] text-white flex flex-col justify-center relative shrink-0 m-auto">
      <div className="w-full px-12 flex justify-between items-center h-full pb-3 gap-10">
        <div className="flex flex-col gap-1 text-[13px] tracking-wide">
          <div className="flex items-center gap-2">
            <div className="w-4 flex justify-center">
              <i className="fa-solid fa-location-dot" />
            </div>
            <a href={EMPRESA.enderecoLink} target="_blank" rel="noreferrer">
              <span>{EMPRESA.endereco}</span>
            </a>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 flex justify-end">
              <i className="fa-solid fa-envelope" />
            </div>
            <span>{EMPRESA.email}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-[13px] tracking-wide items-center">
          <div className="flex items-center gap-2">
            <div className="w-12 flex justify-end">
              <i className="fa-brands fa-whatsapp text-[17px]" />
            </div>
            <a href={EMPRESA.whatsappLink} target="_blank" rel="noreferrer">
              <span>{EMPRESA.whatsappTexto}</span>
            </a>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 flex justify-center">
              <i className="fa-brands fa-instagram text-[17px]" />
            </div>
            <a href={EMPRESA.instagramLink} target="_blank" rel="noreferrer">
              <span>{EMPRESA.instagramUsuario}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-1 left-0 w-full text-center">
        <span className="text-[13px]">CNPJ: {EMPRESA.cnpj}</span>
      </div>
    </footer>
  );
}
