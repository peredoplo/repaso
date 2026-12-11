import { useEffect, useRef } from 'react';
import type { LeccionC } from '../contenido/cargar';
import type { Ganado } from '../lib/cromos';
import { sonar } from '../lib/sonido';
import { CromosGanados } from './Cromos';
import type { Contestado } from './Leccion';
import { Confeti, Texto } from './piezas';

export interface DatosPartida {
  tipo: 'test' | 'revancha' | 'juego';
  titulo: string;
  /** En el test y la revancha: cómo ha quedado cada lección que ha salido. */
  lecciones: { leccion: LeccionC; verde: boolean }[];
  /** Cómo va el tema entero. */
  sabe: { verde: number; total: number };
  falladas: Contestado[];
  ganados: Ganado[];
  /** En el juego. */
  puntos?: number;
  record?: number;
  nuevoRecord?: boolean;
  /** En el test: la ronda que viene, si queda alguna («Ronda 2 de 3»). */
  siguiente?: string;
}

interface Props {
  datos: DatosPartida;
  onSeguir: () => void;
  /** La ronda siguiente, otra revancha u otra partida. */
  onOtra?: () => void;
}

/** El final del test, la revancha o el juego: qué está ya en verde, los fallos explicados y los cromos ganados. */
export default function FinalPartida({ datos, onSeguir, onOtra }: Props) {
  const juego = datos.tipo === 'juego';
  const verdes = datos.lecciones.filter((l) => l.verde).length;
  const todo = datos.sabe.verde === datos.sabe.total;

  // El botón principal, con el foco (Enter), pero sin bajar la página: arriba está lo que ya se sabe.
  const principal = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    sonar('final');
    principal.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="final final--partida">
      {(verdes > 0 || datos.nuevoRecord || todo) && <Confeti />}
      <p className="final__emoji" aria-hidden="true">
        {juego ? (datos.nuevoRecord ? '🏆' : '🎮') : todo ? '🏆' : verdes ? '🎉' : '💪'}
      </p>
      <h1 className="final__titulo">{datos.titulo}</h1>

      {juego ? (
        <div className="final__nota">
          <span className="final__nota-numero">{datos.puntos}</span>
          <span className="final__nota-de">{datos.puntos === 1 ? 'punto' : 'puntos'}</span>
          <p>{datos.nuevoRecord ? '¡Nuevo récord!' : `Tu récord: ${datos.record}`}</p>
        </div>
      ) : (
        <>
          <ul className="probadas">
            {datos.lecciones.map(({ leccion, verde }) => (
              <li key={leccion.ruta} className={verde ? 'probada probada--verde' : 'probada probada--ambar'}>
                <span className="probada__emoji" aria-hidden="true">
                  {leccion.emoji}
                </span>
                <span className="probada__titulo">{leccion.titulo}</span>
                <span className="probada__estado">{verde ? '✔ ¡Ya lo sabes!' : 'Por aprender'}</span>
              </li>
            ))}
          </ul>
          <div className="sabes">
            <p className="sabes__texto">
              {todo ? (
                '¡Todo el tema en verde!'
              ) : (
                <>
                  Ya sabes <strong>{datos.sabe.verde}</strong> de {datos.sabe.total}
                </>
              )}
            </p>
            <span className="sabes__barra" aria-hidden="true">
              <span style={{ width: `${(datos.sabe.verde / datos.sabe.total) * 100}%` }} />
            </span>
          </div>
        </>
      )}

      <CromosGanados ganados={datos.ganados} />

      {datos.falladas.length > 0 && (
        <section className="final__fallos">
          <h2>Lo que falló, explicado</h2>
          <ul>
            {datos.falladas.map(({ ejercicio, resultado }, i) => (
              <li key={`${ejercicio.id}-${i}`}>
                {resultado.tuya?.startsWith('⏰') ? (
                  <p className="final__tiempo">{resultado.tuya}</p>
                ) : (
                  resultado.tuya && (
                    <p className="final__tuya">
                      ✘ <span lang="en">{resultado.tuya}</span>
                    </p>
                  )
                )}
                {resultado.solucion && (
                  <p className="final__buena">
                    ✔ <span lang={ejercicio.espanol ? 'es' : 'en'}>{resultado.solucion}</span>
                  </p>
                )}
                {resultado.feedback && (
                  <p className="final__explica">
                    <Texto>{resultado.feedback}</Texto>
                  </p>
                )}
              </li>
            ))}
          </ul>
          {!juego && <p className="final__nota-pie">Te los guardo en «Repasa tus fallos».</p>}
        </section>
      )}

      <div className="final__botones">
        {onOtra && (
          <button ref={principal} type="button" className="boton boton--verde final__boton" onClick={onOtra}>
            {juego ? 'Otra partida' : datos.siguiente ? `Seguir: ${datos.siguiente}` : 'Otra revancha'}
          </button>
        )}
        <button type="button" className={`boton ${onOtra ? 'boton--blanco' : 'boton--verde'} final__boton`} onClick={onSeguir} ref={onOtra ? undefined : principal}>
          {datos.siguiente ? 'Seguir otro día' : 'Ver mi camino'}
        </button>
      </div>
    </div>
  );
}
