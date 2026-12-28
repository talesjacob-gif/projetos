// Desenho pequeno de cada etapa, para as oito caberem lado a lado no celular.
const d = (x) => `<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`;
export const ICONES = {
  espermatozoide: d('<ellipse cx="17" cy="7" rx="3.6" ry="2.6" transform="rotate(-45 17 7)"/><path d="M14.5 9.5c-2 2-1 3.5-3.5 5s-2.5 3-4 4-2.5.5-3.5 2"/>'),
  ovocito: d('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.2"/>'),
  fecundacao: d('<circle cx="13.8" cy="13.8" r="7.4"/><path d="M2.5 3.5c1.5 0 1.5 1.5 3 2"/><circle cx="7.6" cy="7.6" r="2" fill="currentColor" stroke="none"/>'),
  zigoto: d('<circle cx="12" cy="12" r="9.5"/><circle cx="9.4" cy="12" r="2.1"/><circle cx="14.6" cy="12" r="2.1"/>'),
  c2: d('<circle cx="12" cy="12" r="9.5"/><circle cx="8" cy="12" r="3.7"/><circle cx="16" cy="12" r="3.7"/>'),
  c4: d('<circle cx="12" cy="12" r="9.5"/><circle cx="15.11" cy="8.889" r="2.9"/><circle cx="15.11" cy="15.11" r="2.9"/><circle cx="8.889" cy="15.11" r="2.9"/><circle cx="8.889" cy="8.889" r="2.9"/>'),
  c8: d('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="6.4" r="2.1"/><circle cx="16.38" cy="8.508" r="2.1"/><circle cx="17.46" cy="13.25" r="2.1"/><circle cx="14.43" cy="17.05" r="2.1"/><circle cx="9.57" cy="17.05" r="2.1"/><circle cx="6.54" cy="13.25" r="2.1"/><circle cx="7.622" cy="8.508" r="2.1"/><circle cx="12" cy="12" r="2.1"/>'),
  morula: d('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="5.6" r="1.6"/><circle cx="15.46" cy="6.616" r="1.6"/><circle cx="17.82" cy="9.341" r="1.6"/><circle cx="18.33" cy="12.91" r="1.6"/><circle cx="16.84" cy="16.19" r="1.6"/><circle cx="13.8" cy="18.14" r="1.6"/><circle cx="10.2" cy="18.14" r="1.6"/><circle cx="7.163" cy="16.19" r="1.6"/><circle cx="5.665" cy="12.91" r="1.6"/><circle cx="6.178" cy="9.341" r="1.6"/><circle cx="8.54" cy="6.616" r="1.6"/><circle cx="12" cy="9.1" r="1.4"/><circle cx="14.51" cy="10.55" r="1.4"/><circle cx="14.51" cy="13.45" r="1.4"/><circle cx="12" cy="14.9" r="1.4"/><circle cx="9.489" cy="13.45" r="1.4"/><circle cx="9.489" cy="10.55" r="1.4"/>'),
  blastocisto: d('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.8"/><circle cx="9.6" cy="8.6" r="1.7" fill="currentColor" stroke="none"/><circle cx="12.2" cy="7.8" r="1.7" fill="currentColor" stroke="none"/><circle cx="14.6" cy="8.9" r="1.7" fill="currentColor" stroke="none"/><circle cx="11.6" cy="10.6" r="1.7" fill="currentColor" stroke="none"/>'),
  implantacao: d('<path d="M2 15c3-1.5 4 .5 5.2 1.8C8.3 18 10 18.6 12 18.6s3.7-.6 4.8-1.8C18 15.5 19 13.5 22 15M2 20.5h20"/><circle cx="12" cy="9.6" r="6.6"/><circle cx="10.4" cy="13.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="13.4" cy="13.4" r="1.5" fill="currentColor" stroke="none"/>'),
};
