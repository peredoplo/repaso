/**
 * Los cromos de cada tema (petición del autor, 11 de diciembre de 2026): lo que se gana tiene que ver con lo que se
 * aprende y no llega fijo cada dos lecciones, como el animal de los cofres, sino por hacer algo concreto (una hazaña).
 * La sorpresa: no se sabe cuál de los cromos del tema saldrá, y dos hazañas son secretas hasta que se consiguen.
 * Sin azar de rarezas ni repetidos: cada hazaña da un cromo nuevo, y hay tantos cromos como hazañas.
 */
import type { TemaC } from '../contenido/cargar';
import { hoy, type Progreso } from './progreso';
import { leccionesDe } from './saber';

export interface Hazana {
  id: string;
  titulo: string;
  /** Lo que hay que hacer. */
  como: string;
  /** No se dice qué es hasta conseguirla. */
  secreta?: boolean;
}

export const HAZANAS: Hazana[] = [
  { id: 'primera-ronda', titulo: '¡A jugar!', como: 'Termina una ronda del test.' },
  { id: 'cinco-seguidas', titulo: 'Cinco seguidas', como: 'Acierta 5 seguidas en el test o en la revancha.' },
  { id: 'sin-fallos', titulo: 'Sin un fallo', como: 'Termina una lección sin ningún fallo.' },
  { id: 'a-verde', titulo: 'De ámbar a verde', como: 'Pon en verde algo que tenías por aprender.' },
  { id: 'tres-a-verde', titulo: 'Imparable', como: 'Pon en verde tres cosas que tenías por aprender.', secreta: true },
  { id: 'juego-10', titulo: 'Diez en el juego', como: 'Consigue 10 puntos en el juego.', secreta: true },
  { id: 'examen-9', titulo: 'Para nota', como: 'Saca un 9 o más en el examen de prueba.' },
  { id: 'todo-verde', titulo: 'Todo en verde', como: 'Pon en verde todo el tema.' },
];

export type Evento =
  | { tipo: 'test'; mejorRacha: number }
  | { tipo: 'leccion'; aciertos: number; total: number }
  | { tipo: 'examen'; nota: number }
  | { tipo: 'juego'; puntos: number };

export type CromoC = TemaC['cromos'][number];

export const claveHazana = (tema: string, hazana: string) => `${tema}#${hazana}`;

/** Las hazañas que se acaban de conseguir en este tema. `p` ya lleva apuntado lo de esta partida. */
export function hazanasNuevas(t: TemaC, p: Progreso, ev: Evento): Hazana[] {
  const lecciones = leccionesDe(t);
  const deAmbar = lecciones.filter((l) => p.sabe[l.ruta]?.verde && p.sabe[l.ruta]?.deAmbar).length;
  const hecha: Record<string, boolean> = {
    'primera-ronda': ev.tipo === 'test',
    'cinco-seguidas': ev.tipo === 'test' && ev.mejorRacha >= 5,
    'sin-fallos': ev.tipo === 'leccion' && ev.total >= 3 && ev.aciertos === ev.total,
    'a-verde': deAmbar >= 1,
    'tres-a-verde': deAmbar >= 3,
    'juego-10': ev.tipo === 'juego' && ev.puntos >= 10,
    'examen-9': ev.tipo === 'examen' && ev.nota >= 9,
    'todo-verde': lecciones.length > 0 && lecciones.every((l) => p.sabe[l.ruta]?.verde),
  };
  return HAZANAS.filter((h) => hecha[h.id] && !p.hazanas.includes(claveHazana(t.id, h.id)));
}

export interface Ganado {
  hazana: Hazana;
  cromo: CromoC;
}

/** Apunta las hazañas nuevas y da por cada una un cromo del tema que aún no se tiene, al azar. */
export function ganarCromos(t: TemaC, p: Progreso, ev: Evento, azar: () => number = Math.random, dia = hoy()): { progreso: Progreso; ganados: Ganado[] } {
  if (!t.cromos.length) return { progreso: p, ganados: [] };
  let progreso = p;
  const ganados: Ganado[] = [];
  for (const hazana of hazanasNuevas(t, p, ev)) {
    const faltan = t.cromos.filter((c) => !progreso.cromos[c.id]);
    if (!faltan.length) break;
    const cromo = faltan[Math.floor(azar() * faltan.length)];
    progreso = { ...progreso, hazanas: [...progreso.hazanas, claveHazana(t.id, hazana.id)], cromos: { ...progreso.cromos, [cromo.id]: dia } };
    ganados.push({ hazana, cromo });
  }
  return { progreso, ganados };
}
