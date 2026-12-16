/** A cena da capa: o céu começa ampliado, encolhe até o sol encaixar no lugar e só então o carro chega pela curva. */
export function Horizonte() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="cena absolute inset-0 bg-linear-to-tr from-indigo from-35% to-indigo-fundo">
        <div className="horizonte">
          <div className="volta absolute inset-0">
            <svg viewBox="0 0 220 84" className="absolute bottom-full left-1/2 w-36 -translate-x-1/2 md:w-56">
              <path
                fill="#fffefc"
                d="M14 66c-6 0-9-4-9-9V46c0-7 4-11 11-12l27-4 22-18c5-4 11-6 18-6h41c8 0 15 3 21 8l21 18 34 5c10 2 15 8 15 17v5c0 5-3 7-8 7Z"
              />
              <path fill="#3d49ad" d="M57 31 73 18c3-3 7-4 11-4h15v17Zm50-17h17c5 0 10 2 14 5l13 12h-44Z" />
              <path fill="#ff9f32" d="M203 41c5 1 9 4 9 9h-11c-3 0-5-2-5-5s3-5 7-4Z" />
              <g fill="#161929">
                <circle cx="53" cy="66" r="17" />
                <circle cx="165" cy="66" r="17" />
              </g>
              <g fill="#b0c5ff">
                <circle cx="53" cy="66" r="7" />
                <circle cx="165" cy="66" r="7" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
