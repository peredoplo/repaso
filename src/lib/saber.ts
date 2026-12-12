/**
 * El test «¿Cuánto sabes ya?» y el camino en verde y ámbar (petición del autor, 11 de diciembre de 2026: a Julia se le
 * hacía largo y en los últimos exámenes no quiso ni abrir la web; docs/enganche-y-novedad.md).
 *
 * - El test pregunta dos ejercicios de cada lección, por rondas de cuatro lecciones. Una lección con las dos bien se
 *   pone en verde («¡Ya lo sabes!») y no hace falta hacerla; si no, se queda en ámbar («Por aprender»). Nunca en rojo.
 * - Lo que está en ámbar se aprende con su lección (con el 80 % a la primera, se pone en verde) o en la revancha: otro
 *   test, solo con lo que está en ámbar.
 * - Lo que está en verde no vuelve a ámbar: sin castigo.
 * - Y el juego, cuando se quiera: las mismas preguntas, con 3 vidas y reloj.
 * Sin React: se prueba solo.
 */
import type { EjercicioC, LeccionC, TemaC } from '../contenido/cargar';
import { barajar } from './barajar';
import { hoy, type Progreso } from './progreso';

/** Preguntas de cada lección en el test (y lo mínimo que tiene que tener cada lección para poder preguntarlas). */
export const POR_LECCION = 2;
export const MIN_EN_EL_TEST = POR_LECCION;
/** Lecciones por ronda: 8 preguntas, unos dos o tres minutos. */
export const LECCIONES_POR_RONDA = 4;
/** Lo que se calcula que tarda cada pregunta del test, para decir cuánto dura. */
export const SEGUNDOS_POR_PREGUNTA = 20;
/** En una lección hecha entera: con este acierto a la primera, se pone en verde. */
export const PARA_VERDE = 0.8;

/** Los temas de quien lee (Julia) tienen test; los de Miguel, que aún no lee, siguen como estaban. */
export const usaTest = (t: { sinLeer: boolean }) => !t.sinLeer;

/**
 * Lo que puede salir en el test y en el juego, salvo lo marcado con `test: false`: lo que se contesta de una vez (no las
 * parejas, las tablas ni completar, que son varias cosas en una) y, en Matemáticas, las cuentas.
 */
const EN_EL_TEST = new Set(['elegir', 'ordenar', 'escribir', 'cuenta', 'calcula']);
export const entraEnElTest = (e: EjercicioC) => EN_EL_TEST.has(e.tipo) && !('test' in e && e.test === false);
export const testables = (l: { ejercicios: EjercicioC[] }) => l.ejercicios.filter(entraEnElTest);

/** Las lecciones del camino (sin el examen de prueba). */
export const leccionesDe = (t: TemaC) => t.lecciones.filter((l) => !l.examen);

/** Las lecciones que pregunta el test: las del camino con algo que pueda salir. */
export const leccionesDelTest = (t: TemaC) => leccionesDe(t).filter((l) => testables(l).length > 0);

/** Las rondas del test, en el orden del camino y lo más iguales posible (10 lecciones → 4, 3 y 3). */
export function rondasDe(t: TemaC): LeccionC[][] {
  const ls = leccionesDelTest(t);
  const n = Math.ceil(ls.length / LECCIONES_POR_RONDA);
  const rondas: LeccionC[][] = [];
  let k = 0;
  for (let r = 0; r < n; r++) {
    const cuantas = Math.ceil((ls.length - k) / (n - r));
    rondas.push(ls.slice(k, k + cuantas));
    k += cuantas;
  }
  return rondas;
}

/**
 * Las preguntas de una lección: si tiene de ordenar o de escribir, una de ellas (con elegir se acierta más de chiripa),
 * y el resto al azar.
 */
export function preguntasDe(l: LeccionC, azar: () => number = Math.random, n = POR_LECCION): EjercicioC[] {
  const todas = testables(l);
  const primera: EjercicioC[] = barajar(
    todas.filter((e) => e.tipo !== 'elegir'),
    undefined,
    azar,
  ).slice(0, 1);
  const resto = barajar(
    todas.filter((e) => !primera.includes(e)),
    undefined,
    azar,
  );
  return [...primera, ...resto].slice(0, n);
}

export type Estado = 'verde' | 'ambar' | 'nuevo';

export function estadoDe(p: Progreso, ruta: string): Estado {
  const s = p.sabe[ruta];
  return !s ? 'nuevo' : s.verde ? 'verde' : 'ambar';
}

/** La primera ronda del test con alguna lección sin probar; `null` si ya se ha hecho entero. */
export function rondaPendiente(t: TemaC, p: Progreso): number | null {
  const i = rondasDe(t).findIndex((r) => r.some((l) => estadoDe(p, l.ruta) === 'nuevo'));
  return i < 0 ? null : i;
}

/** Ya se ha probado algo (en el test o haciendo una lección). */
export const testEmpezado = (t: TemaC, p: Progreso) => leccionesDe(t).some((l) => estadoDe(p, l.ruta) !== 'nuevo');

/** Cuántas lecciones del camino hay en verde, en ámbar y sin probar. */
export function cuentaDe(t: TemaC, p: Progreso): { verde: number; ambar: number; nuevo: number; total: number } {
  const c = { verde: 0, ambar: 0, nuevo: 0, total: 0 };
  for (const l of leccionesDe(t)) {
    c[estadoDe(p, l.ruta)]++;
    c.total++;
  }
  return c;
}

export const porAprender = (t: TemaC, p: Progreso) => leccionesDe(t).filter((l) => estadoDe(p, l.ruta) === 'ambar');

/** La revancha: las primeras lecciones en ámbar que se pueden preguntar (una ronda). */
export const revanchaDe = (t: TemaC, p: Progreso) => porAprender(t, p).filter((l) => testables(l).length > 0).slice(0, LECCIONES_POR_RONDA);

/** Minutos que se calcula que dura una ronda o el test entero. */
export const minutosDe = (lecciones: number) => Math.max(1, Math.round((lecciones * POR_LECCION * SEGUNDOS_POR_PREGUNTA) / 60));

/** Una lección probada en el test o la revancha: verde si se acertaron todas sus preguntas. */
export interface Probada {
  ruta: string;
  bien: boolean;
}

function poner(p: Progreso, ruta: string, verde: boolean, dia: string): Progreso {
  const antes = p.sabe[ruta];
  if (antes?.verde) return p; // lo que está en verde no vuelve a ámbar
  const deAmbar = verde && antes !== undefined && !antes.verde;
  return { ...p, sabe: { ...p.sabe, [ruta]: { verde, fecha: dia, ...(deAmbar ? { deAmbar } : {}) } } };
}

/** Apunta lo que salió en el test o en la revancha. */
export function apuntarTest(p: Progreso, probadas: Probada[], dia = hoy()): Progreso {
  const porLeccion = new Map<string, boolean>();
  for (const { ruta, bien } of probadas) porLeccion.set(ruta, (porLeccion.get(ruta) ?? true) && bien);
  let r = p;
  for (const [ruta, verde] of porLeccion) r = poner(r, ruta, verde, dia);
  return r;
}

/** Al terminar una lección entera: con el 80 % a la primera, en verde; si no, en ámbar (si no estaba ya en verde). */
export const apuntarLeccion = (p: Progreso, ruta: string, aciertos: number, total: number, dia = hoy()) =>
  poner(p, ruta, total === 0 || aciertos / total >= PARA_VERDE, dia);

/* ── El juego: las mismas preguntas, con vidas y reloj ── */

export const VIDAS = 3;

/** Todas las preguntas del tema que pueden salir en el juego. */
export const preguntasDelJuego = (t: TemaC) => leccionesDelTest(t).flatMap(testables);

const palabras = (...ts: (string | undefined)[]) => ts.join(' ').split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;

/** Para que el reloj no mida lo rápido que se lee: una oración falsa con tres correcciones largas pide más que «True or false?». */
function segundosDeLeer(e: EjercicioC): number {
  if (e.tipo === 'elegir') return 5 + 0.6 * palabras(e.pregunta, e.correcta, ...e.incorrectas.map((o) => (typeof o === 'string' ? o : o.texto)));
  if (e.tipo === 'ordenar') return 10 + 1.2 * palabras(e.piezas);
  return 0;
}

/** Segundos para contestar: más para ordenar o escribir que para elegir, y más aún para una cuenta; cada 5 aciertos, algo menos (hasta el 60 %). */
export function segundosPara(e: EjercicioC, aciertos: number): number {
  const base = e.tipo === 'elegir' ? 15 : e.tipo === 'cuenta' || e.tipo === 'calcula' ? 45 : 25;
  return Math.round(Math.max(base, segundosDeLeer(e)) * Math.max(0.6, 1 - 0.1 * Math.floor(aciertos / 5)));
}

/* ── La cuenta atrás al examen ── */

/** Días que faltan de `dia` a `fecha` («2026-12-18»): 0 si es hoy, negativo si ya pasó. */
export function diasHasta(fecha: string, dia = hoy()): number {
  const ms = (f: string) => {
    const [a, m, d] = f.split('-').map(Number);
    return Date.UTC(a, m - 1, d);
  };
  return Math.round((ms(fecha) - ms(dia)) / 86_400_000);
}

/** «hoy», «mañana», «el jueves» (esta semana) o «dentro de 12 días». */
export function cuandoEs(fecha: string, dia = hoy()): string {
  const n = diasHasta(fecha, dia);
  if (n === 0) return 'hoy';
  if (n === 1) return 'mañana';
  if (n < 7) {
    const [a, m, d] = fecha.split('-').map(Number);
    return `el ${['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(a, m - 1, d).getDay()]}`;
  }
  return `dentro de ${n} días`;
}

/** El examen de este tema, si aún no ha pasado. */
export const examenPorVenir = (t: TemaC, dia = hoy()) => (t.fechaExamen && diasHasta(t.fechaExamen, dia) >= 0 ? t.fechaExamen : null);
