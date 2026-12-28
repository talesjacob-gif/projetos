// O que os modelos com zoom contínuo têm em comum.
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Põe ou tira peças da imagem. Devolve se algo mudou. */
export const existe = (lista, sim) => { let mudou = false; for (const m of lista) if (m.userData.fora === sim || m.userData.fora === undefined) { m.userData.fora = !sim; mudou = true; } return mudou; };
/** Leva uma abertura aos poucos até o alvo. */
export const andar = (j, alvo, k) => { const d = alvo - j.value; if (!d) return false; j.value = Math.abs(d) < 0.004 ? alvo : j.value + d * k; return true; };
