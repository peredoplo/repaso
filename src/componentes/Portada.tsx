import type { TemaC } from '../contenido/cargar';
import type { Perfil } from '../contenido/esquema';
import { PEGATINAS } from '../lib/premios';
import type { Progreso } from '../lib/progreso';
import { alPulsarEnlace, rutaTema } from '../lib/rutas';
import { cuentaDe, examenPorVenir, testEmpezado, usaTest } from '../lib/saber';
import { BarraSaber, BotonRepasar, Cabecera, CuentaAtras } from './Mapa';

interface Props {
  perfil: Perfil;
  temas: TemaC[];
  progreso: Progreso;
  fallosPendientes: number;
  conTest?: boolean;
  onRepasar: () => void;
  onCambiarPerfil?: () => void;
}

// Sin banderas: en Windows salen como letras («GB»).
const EMOJI_ASIGNATURA: Record<string, string> = { Inglés: '🔤', Matemáticas: '🔢', Lengua: '📖', 'Natural Sciences': '🌱', 'Social Sciences': '🌍', 'El universo': '🪐', 'El universo a fondo': '🔭', 'Mitología griega': '🏛️' };

/** La portada: los exámenes que vienen y los temas que tiene cada uno, por asignatura, con un enlace a cada uno. */
export default function Portada({ perfil, temas, progreso, fallosPendientes, conTest, onRepasar, onCambiarPerfil }: Props) {
  const asignaturas = [...new Set(temas.map((t) => t.asignatura))];
  const tengo = PEGATINAS.filter((p) => progreso.pegatinas[p.id]).length;
  const cromos = temas.flatMap((t) => t.cromos);
  const tengoCromos = cromos.filter((c) => progreso.cromos[c.id]).length;
  const examenes = temas.filter((t) => examenPorVenir(t)).sort((a, b) => a.fechaExamen!.localeCompare(b.fechaExamen!));
  return (
    <div className="mapa">
      <Cabecera perfil={perfil} progreso={progreso} onCambiarPerfil={onCambiarPerfil} conTest={conTest} />
      <h1 className="portada__titulo">¿Qué repasamos hoy?</h1>
      {examenes.map((t) => (
        <CuentaAtras key={t.id} tema={t} progreso={progreso} enlace />
      ))}
      <BotonRepasar n={fallosPendientes} onRepasar={onRepasar} />

      {asignaturas.map((asignatura) => (
        <section key={asignatura} className="asignatura">
          <h2 className="asignatura__titulo">
            <span aria-hidden="true">{EMOJI_ASIGNATURA[asignatura] ?? '📚'}</span> {asignatura}
          </h2>
          <ul className="temas">
            {temas
              .filter((t) => t.asignatura === asignatura)
              .map((t) => {
                const hechas = t.lecciones.filter((l) => progreso.lecciones[l.ruta]).length;
                const estrellas = t.lecciones.reduce((s, l) => s + (progreso.lecciones[l.ruta]?.estrellas ?? 0), 0);
                const conElTest = usaTest(t);
                const c = cuentaDe(t, progreso);
                const empezado = conElTest ? testEmpezado(t, progreso) : hechas > 0;
                return (
                  <li key={t.id}>
                    <a className="tarjeta-tema" href={rutaTema(t.id)} onClick={alPulsarEnlace}>
                      <span className="tarjeta-tema__textos">
                        <span className="tarjeta-tema__titulo">{t.titulo}</span>
                        {t.descripcion && <span className="tarjeta-tema__descripcion">{t.descripcion}</span>}
                        {conElTest ? (
                          <span className="tarjeta-tema__avance">
                            <BarraSaber tema={t} progreso={progreso} />
                            {empezado ? `${c.verde}/${c.total} en verde` : 'Empieza por el test'}
                          </span>
                        ) : (
                          <span className="tarjeta-tema__avance">
                            <span className="tarjeta-tema__barra" aria-hidden="true">
                              <span style={{ width: `${(hechas / t.lecciones.length) * 100}%` }} />
                            </span>
                            {hechas}/{t.lecciones.length} lecciones · {estrellas} ★
                          </span>
                        )}
                      </span>
                      <span className="tarjeta-tema__boton">{empezado ? 'Seguir' : 'Empezar'}</span>
                    </a>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}

      <a className="tarjeta-album" href="/pegatinas/" onClick={alPulsarEnlace}>
        <span className="tarjeta-album__emoji" aria-hidden="true">
          {conTest ? '🃏' : '📒'}
        </span>
        <span className="tarjeta-tema__textos">
          <span className="tarjeta-tema__titulo">{conTest ? 'Mis cromos' : 'Mis pegatinas'}</span>
          <span>
            {conTest
              ? `Tienes ${tengoCromos} de ${cromos.length}. Se ganan con hazañas: en el test, en las lecciones y en el juego.`
              : `Tienes ${tengo} de ${PEGATINAS.length}. Consigue más en los cofres o con tus gemas.`}
          </span>
        </span>
      </a>
    </div>
  );
}
