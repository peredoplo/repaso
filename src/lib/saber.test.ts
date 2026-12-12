import { describe, expect, it } from 'vitest';
import { leerContenido } from '../../scripts/leer';
import { progresoVacio } from './progreso';
import {
  LECCIONES_POR_RONDA,
  apuntarLeccion,
  apuntarTest,
  cuandoEs,
  cuentaDe,
  diasHasta,
  estadoDe,
  leccionesDe,
  leccionesDelTest,
  preguntasDe,
  revanchaDe,
  rondaPendiente,
  rondasDe,
  segundosPara,
  testables,
  usaTest,
} from './saber';

const c = leerContenido();
const tema = c.temas.get('natural-sciences/unit-2')!;

describe('el test «¿Cuánto sabes ya?»', () => {
  it('lo tienen los temas de Julia, no los de Miguel', () => {
    expect(usaTest(tema)).toBe(true);
    expect(usaTest(c.temas.get('universo/sistema-solar')!)).toBe(false);
  });

  it('reparte las lecciones en rondas cortas, sin el examen', () => {
    const rondas = rondasDe(tema);
    expect(rondas.flat()).toEqual(leccionesDelTest(tema));
    expect(rondas.flat().some((l) => l.examen)).toBe(false);
    for (const r of rondas) expect(r.length).toBeLessThanOrEqual(LECCIONES_POR_RONDA);
    // Rondas parejas: ninguna tiene más de una lección de diferencia con otra.
    const largos = rondas.map((r) => r.length);
    expect(Math.max(...largos) - Math.min(...largos)).toBeLessThanOrEqual(1);
  });

  it('saca dos preguntas por lección, y la primera no es de elegir si puede', () => {
    for (const l of leccionesDelTest(tema)) {
      const ps = preguntasDe(l, () => 0.3);
      expect(ps.length).toBe(Math.min(2, testables(l).length));
      if (testables(l).some((e) => e.tipo !== 'elegir')) expect(ps[0].tipo).not.toBe('elegir');
      expect(new Set(ps).size).toBe(ps.length);
    }
  });

  it('no pregunta lo marcado con «test: false» (lo que necesita el cuento)', () => {
    const cuento = c.temas.get('ingles/unit-2')!.lecciones.find((l) => l.ruta.endsWith('/story'))!;
    expect(testables(cuento).length).toBeLessThan(cuento.ejercicios.filter((e) => e.tipo === 'elegir').length);
  });

  it('todo bien en una lección: verde; un fallo: ámbar', () => {
    const [a, b] = leccionesDe(tema);
    const p = apuntarTest(progresoVacio(), [
      { ruta: a.ruta, bien: true },
      { ruta: a.ruta, bien: true },
      { ruta: b.ruta, bien: true },
      { ruta: b.ruta, bien: false },
    ]);
    expect(estadoDe(p, a.ruta)).toBe('verde');
    expect(estadoDe(p, b.ruta)).toBe('ambar');
    expect(cuentaDe(tema, p)).toMatchObject({ verde: 1, ambar: 1, total: leccionesDe(tema).length });
    expect(revanchaDe(tema, p).map((l) => l.ruta)).toEqual([b.ruta]);
  });

  it('lo verde no vuelve a ámbar, y lo que sale de ámbar se apunta', () => {
    const [a] = leccionesDe(tema);
    let p = apuntarTest(progresoVacio(), [{ ruta: a.ruta, bien: false }]);
    expect(p.sabe[a.ruta].deAmbar).toBeUndefined();
    p = apuntarLeccion(p, a.ruta, 4, 5); // 80 %: verde
    expect(p.sabe[a.ruta]).toMatchObject({ verde: true, deAmbar: true });
    p = apuntarTest(p, [{ ruta: a.ruta, bien: false }]);
    expect(estadoDe(p, a.ruta)).toBe('verde');
    expect(estadoDe(apuntarLeccion(progresoVacio(), a.ruta, 3, 5), a.ruta)).toBe('ambar');
  });

  it('sigue por la primera ronda que tiene algo sin probar', () => {
    const rondas = rondasDe(tema);
    expect(rondaPendiente(tema, progresoVacio())).toBe(0);
    const p = apuntarTest(
      progresoVacio(),
      rondas[0].map((l) => ({ ruta: l.ruta, bien: true })),
    );
    expect(rondaPendiente(tema, p)).toBe(1);
    const todo = apuntarTest(
      progresoVacio(),
      rondas.flat().map((l) => ({ ruta: l.ruta, bien: true })),
    );
    expect(rondaPendiente(tema, todo)).toBeNull();
  });
});

describe('el juego', () => {
  it('el reloj aprieta cada cinco aciertos, pero no baja del 60 %', () => {
    const elegir = leccionesDelTest(tema)
      .flatMap(testables)
      .find((e) => e.tipo === 'elegir')!;
    expect(segundosPara(elegir, 0)).toBe(15);
    expect(segundosPara(elegir, 5)).toBe(14);
    expect(segundosPara(elegir, 100)).toBe(9);
  });

  it('da más tiempo si hay mucho que leer', () => {
    const historia = c.temas.get('social-sciences/unit-2')!.lecciones.flatMap((l) => l.ejercicios);
    const falsa = historia.find((e) => e.tipo === 'elegir' && e.pregunta?.startsWith('Durante la Edad Media, se lograron'))!;
    expect(segundosPara(falsa, 0)).toBeGreaterThan(30);
    const linea = historia.find((e) => e.tipo === 'ordenar' && e.piezas.includes('vapor'))!;
    expect(segundosPara(linea, 0)).toBeGreaterThan(35);
  });
});

describe('la cuenta atrás', () => {
  it('dice cuándo es el examen', () => {
    // El 11 de diciembre de 2026 es viernes.
    expect(diasHasta('2026-12-17', '2026-12-11')).toBe(6);
    expect(cuandoEs('2026-12-11', '2026-12-11')).toBe('hoy');
    expect(cuandoEs('2026-12-12', '2026-12-11')).toBe('mañana');
    expect(cuandoEs('2026-12-17', '2026-12-11')).toBe('el jueves');
    expect(cuandoEs('2026-12-21', '2026-12-11')).toBe('dentro de 10 días');
  });
});
