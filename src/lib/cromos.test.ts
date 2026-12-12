import { describe, expect, it } from 'vitest';
import { leerContenido } from '../../scripts/leer';
import { HAZANAS, ganarCromos, hazanasNuevas } from './cromos';
import { progresoVacio } from './progreso';
import { apuntarLeccion, apuntarTest, leccionesDe } from './saber';

const c = leerContenido();
const tema = c.temas.get('natural-sciences/unit-2')!;
const ids = (hs: { id: string }[]) => hs.map((h) => h.id);

describe('cromos', () => {
  it('cada tema piloto tiene un cromo por hazaña', () => {
    for (const id of ['natural-sciences/unit-2', 'ingles/unit-2-fichas', 'social-sciences/unit-2']) {
      expect(c.temas.get(id)!.cromos.length).toBe(HAZANAS.length);
    }
  });

  it('en un tema en español, su nombre lo dice el narrador; si no, la voz inglesa', () => {
    expect(c.temas.get('social-sciences/unit-2')!.cromos.every((x) => x.espanol)).toBe(true);
    expect(tema.cromos.some((x) => x.espanol)).toBe(false);
  });

  it('se ganan al hacer algo concreto, no por terminar lecciones', () => {
    const p = progresoVacio();
    expect(ids(hazanasNuevas(tema, p, { tipo: 'leccion', aciertos: 4, total: 5 }))).toEqual([]);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'leccion', aciertos: 5, total: 5 }))).toEqual(['sin-fallos']);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'test', mejorRacha: 3 }))).toEqual(['primera-ronda']);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'test', mejorRacha: 5 }))).toEqual(['primera-ronda', 'cinco-seguidas']);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'juego', puntos: 10 }))).toEqual(['juego-10']);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'examen', nota: 9 }))).toEqual(['examen-9']);
  });

  it('pasar algo de ámbar a verde da su hazaña; tres, la secreta', () => {
    const ls = leccionesDe(tema).slice(0, 3);
    let p = apuntarTest(
      progresoVacio(),
      ls.map((l) => ({ ruta: l.ruta, bien: false })),
    );
    p = apuntarLeccion(p, ls[0].ruta, 5, 5);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'leccion', aciertos: 5, total: 5 }))).toContain('a-verde');
    for (const l of ls) p = apuntarLeccion(p, l.ruta, 5, 5);
    expect(ids(hazanasNuevas(tema, p, { tipo: 'leccion', aciertos: 4, total: 5 }))).toEqual(['a-verde', 'tres-a-verde']);
  });

  it('cada hazaña da un cromo al azar de los que faltan, una sola vez', () => {
    const primera = ganarCromos(tema, progresoVacio(), { tipo: 'test', mejorRacha: 6 }, () => 0, '2026-12-11');
    expect(primera.ganados.map((g) => g.hazana.id)).toEqual(['primera-ronda', 'cinco-seguidas']);
    const [a, b] = primera.ganados.map((g) => g.cromo.id);
    expect(a).not.toBe(b);
    expect(primera.progreso.cromos).toEqual({ [a]: '2026-12-11', [b]: '2026-12-11' });
    // La misma hazaña otra vez no da nada.
    expect(ganarCromos(tema, primera.progreso, { tipo: 'test', mejorRacha: 6 }).ganados).toEqual([]);
  });

  it('los temas sin cromos no dan nada', () => {
    const sin = c.temas.get('ingles/unit-1')!;
    const r = ganarCromos(sin, progresoVacio(), { tipo: 'test', mejorRacha: 9 });
    expect(r.ganados).toEqual([]);
    expect(r.progreso.hazanas).toEqual([]);
  });
});
