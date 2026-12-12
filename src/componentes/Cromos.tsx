import { useState } from 'react';
import type { TemaC } from '../contenido/cargar';
import { claveHazana, HAZANAS, type CromoC, type Ganado } from '../lib/cromos';
import type { Progreso } from '../lib/progreso';
import { sonar } from '../lib/sonido';
import { hablar } from '../lib/voz';
import { BotonVoz, Confeti, Texto } from './piezas';

/** Quien dice el dato de los cromos: el narrador (`npm run voces` lo graba como un mensaje suyo). */
export const NARRADOR = 'narrador';

/** Un cromo: el dibujo, su nombre (en inglés, con su voz; en un tema en español, con la del narrador) y lo que cuenta. */
export function TarjetaCromo({ cromo, nuevo }: { cromo: CromoC; nuevo?: boolean }) {
  return (
    <div className={`cromo${nuevo ? ' cromo--nuevo' : ''}`}>
      <span className="cromo__emoji" aria-hidden="true">
        {cromo.emoji}
      </span>
      <span className="cromo__nombre">
        <BotonVoz texto={cromo.nombre} quien={cromo.espanol ? NARRADOR : undefined} etiqueta={`Escuchar «${cromo.nombre}»`} />
        <span lang={cromo.espanol ? 'es' : 'en'}>{cromo.nombre}</span>
      </span>
      <span className="cromo__dato">
        <Texto>{cromo.dato}</Texto>
        <BotonVoz texto={cromo.dato} quien={NARRADOR} etiqueta="Escuchar el dato" />
      </span>
    </div>
  );
}

/** El cromo ganado, boca abajo: se le da la vuelta para ver cuál ha salido. */
function CromoSorpresa({ ganado }: { ganado: Ganado }) {
  const [vuelta, setVuelta] = useState(false);
  const girar = () => {
    setVuelta(true);
    sonar('final');
    hablar(ganado.cromo.dato, { quien: NARRADOR, auto: true, retraso: 600 });
  };
  return (
    <div className="cromo-sorpresa">
      <p className="cromo-sorpresa__hazana">
        <strong>¡Hazaña! {ganado.hazana.titulo}</strong>
        <span>{ganado.hazana.como}</span>
      </p>
      {vuelta ? (
        <>
          <Confeti />
          <TarjetaCromo cromo={ganado.cromo} nuevo />
        </>
      ) : (
        <button type="button" className="cromo cromo--dorso" onClick={girar} aria-label="Dar la vuelta al cromo">
          <span className="cromo__emoji" aria-hidden="true">
            ❓
          </span>
          <span className="cromo__girar">¡Dale la vuelta!</span>
        </button>
      )}
    </div>
  );
}

export function CromosGanados({ ganados }: { ganados: Ganado[] }) {
  if (!ganados.length) return null;
  return (
    <section className="cromos-ganados">
      <h2>{ganados.length === 1 ? '¡Cromo nuevo!' : `¡${ganados.length} cromos nuevos!`}</h2>
      {ganados.map((g) => (
        <CromoSorpresa key={g.cromo.id} ganado={g} />
      ))}
    </section>
  );
}

/** La página del álbum de un tema: sus cromos y las hazañas que los dan. */
export function PaginaCromos({ tema, progreso }: { tema: TemaC; progreso: Progreso }) {
  const tengo = tema.cromos.filter((c) => progreso.cromos[c.id]).length;
  const completa = tengo === tema.cromos.length;
  return (
    <section className={`pagina-cromos${completa ? ' pagina-cromos--completa' : ''}`}>
      <h2 className="pagina-cromos__titulo">
        <span>
          {tema.asignatura} · {tema.titulo}
        </span>
        <span className="album__cuenta">
          {tengo}/{tema.cromos.length}
        </span>
      </h2>
      {completa && <p className="pagina-cromos__completa">🏆 ¡Página completa!</p>}
      <ul className="cromos">
        {tema.cromos.map((c) => (
          <li key={c.id}>
            {progreso.cromos[c.id] ? (
              <TarjetaCromo cromo={c} />
            ) : (
              <div className="cromo cromo--falta" aria-label="Cromo que te falta">
                <span className="cromo__emoji">?</span>
              </div>
            )}
          </li>
        ))}
      </ul>
      <h3 className="hazanas__titulo">Las hazañas que dan cromos</h3>
      <ul className="hazanas">
        {HAZANAS.map((h) => {
          const hecha = progreso.hazanas.includes(claveHazana(tema.id, h.id));
          return (
            <li key={h.id} className={hecha ? 'hazana hazana--hecha' : 'hazana'}>
              <span aria-hidden="true">{hecha ? '✅' : h.secreta ? '❓' : '⬜'}</span>
              {hecha || !h.secreta ? (
                <span>
                  <strong>{h.titulo}</strong> {h.como}
                </span>
              ) : (
                <span>
                  <strong>Hazaña secreta.</strong> ¿Descubrirás cuál es?
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
