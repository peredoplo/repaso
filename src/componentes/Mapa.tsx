import { Fragment, useState, type ReactNode } from 'react';
import type { LeccionC, TemaC } from '../contenido/cargar';
import type { Perfil } from '../contenido/esquema';
import { cofresDe, estadoCofre, type Premio } from '../lib/premios';
import { rachaActual, type Progreso } from '../lib/progreso';
import { alPulsarEnlace } from '../lib/rutas';
import { cuandoEs, cuentaDe, estadoDe, examenPorVenir, leccionesDelTest, minutosDe, porAprender, rondaPendiente, rondasDe, testEmpezado, usaTest } from '../lib/saber';
import { BotonSonido, Estrellas } from './piezas';
import Recompensa from './Recompensa';

/**
 * Arriba en todas las páginas: quién practica y, para Miguel, la racha y las gemas (que llevan al álbum). Para Julia
 * (`conTest`), los cromos, sin racha ni gemas (docs/enganche-y-novedad.md).
 */
export function Cabecera({ perfil, progreso, onCambiarPerfil, conTest }: { perfil: Perfil; progreso: Progreso; onCambiarPerfil?: () => void; conTest?: boolean }) {
  const racha = rachaActual(progreso);
  return (
    <header className="mapa__arriba">
      <button type="button" className="perfil" onClick={onCambiarPerfil} disabled={!onCambiarPerfil}>
        <span className="perfil__avatar" aria-hidden="true">
          {perfil.avatar}
        </span>
        <span>
          <span className="perfil__hola">¡Hola, {perfil.nombre}!</span>
          <span className="perfil__curso">{perfil.curso}</span>
        </span>
      </button>
      <div className="contadores">
        {conTest ? (
          <a className="contador contador--cromos" href="/pegatinas/" onClick={alPulsarEnlace} title="Tus cromos">
            🃏 {Object.keys(progreso.cromos).length}
          </a>
        ) : (
          <>
            <span className={racha ? 'contador contador--racha' : 'contador'} title="Días seguidos practicando">
              🔥 {racha}
            </span>
            <a className="contador contador--gemas" href="/pegatinas/" onClick={alPulsarEnlace} title="Gemas: úsalas en el álbum de pegatinas">
              💎 {progreso.gemas}
            </a>
          </>
        )}
        <BotonSonido />
      </div>
    </header>
  );
}

export function BotonRepasar({ n, onRepasar }: { n: number; onRepasar: () => void }) {
  if (n === 0) return null;
  return (
    <button type="button" className="repasar" onClick={onRepasar}>
      <span className="repasar__emoji" aria-hidden="true">
        🎯
      </span>
      <span>
        <strong>Repasa tus fallos</strong>
        <span className="repasar__sub">{n === 1 ? 'Tienes 1 ejercicio' : `Tienes ${n} ejercicios`} para volver a intentar</span>
      </span>
    </button>
  );
}

/** «Examen de Inglés el martes · Te quedan 3 cosas por aprender». */
export function CuentaAtras({ tema, progreso, enlace }: { tema: TemaC; progreso: Progreso; enlace?: boolean }) {
  const fecha = examenPorVenir(tema);
  if (!fecha) return null;
  const c = cuentaDe(tema, progreso);
  const falta = !testEmpezado(tema, progreso)
    ? 'Empieza por el test: ¿cuánto sabes ya?'
    : c.verde === c.total
      ? '¡Todo en verde! Haz el examen de prueba.'
      : `Te ${c.total - c.verde === 1 ? 'queda 1 cosa' : `quedan ${c.total - c.verde} cosas`} por aprender.`;
  const cuando = cuandoEs(fecha);
  const dentro = (
    <>
      <span className="cuenta-atras__emoji" aria-hidden="true">
        📅
      </span>
      <span>
        <strong>
          Examen de {tema.asignatura} {cuando}
          {cuando === 'hoy' ? ' 💪' : ''}
        </strong>
        <span className="cuenta-atras__sub">
          {tema.titulo} · {falta}
        </span>
      </span>
    </>
  );
  return enlace ? (
    <a className="cuenta-atras" href={`/${tema.id}/`} onClick={alPulsarEnlace}>
      {dentro}
    </a>
  ) : (
    <div className="cuenta-atras">{dentro}</div>
  );
}

/** La barra de lo que se sabe: verde, ámbar y, lo que falta por probar, gris. */
export function BarraSaber({ tema, progreso }: { tema: TemaC; progreso: Progreso }) {
  const c = cuentaDe(tema, progreso);
  const ancho = (n: number) => ({ width: `${(n / c.total) * 100}%` });
  return (
    <span className="barra-saber" aria-hidden="true">
      <span className="barra-saber__verde" style={ancho(c.verde)} />
      <span className="barra-saber__ambar" style={ancho(c.ambar)} />
    </span>
  );
}

/** Ventana para abrir un cofre (desde el camino). */
export function VentanaPremio({ children, onCerrar }: { children: ReactNode; onCerrar: () => void }) {
  return (
    <div className="aviso-fondo" role="dialog" aria-modal="true" aria-label="Premio">
      <div className="aviso aviso--premio">
        {children}
        <button type="button" className="boton-texto" onClick={onCerrar}>
          Cerrar
        </button>
      </div>
    </div>
  );
}

interface Props {
  perfil: Perfil;
  tema: TemaC;
  progreso: Progreso;
  fallosPendientes: number;
  conTest?: boolean;
  onJugar: (leccion: LeccionC, tema: TemaC) => void;
  onRepasar: () => void;
  onAbrirCofre: (id: string) => Premio;
  onCambiarPerfil?: () => void;
  /** La ronda del test que toca. */
  onTest: (tema: TemaC, ronda: number) => void;
  onRevancha: (tema: TemaC) => void;
  onJuego: (tema: TemaC) => void;
}

/** Desplazamiento en zigzag de cada paso del camino (lecciones y cofres). */
const ZIGZAG = [0, -60, -90, -60, 0, 60, 90, 60];

/** El test, la revancha y el juego, encima del camino. */
function PanelTest({ tema, progreso, onTest, onRevancha, onJuego }: Pick<Props, 'tema' | 'progreso' | 'onTest' | 'onRevancha' | 'onJuego'>) {
  const rondas = rondasDe(tema);
  const pendiente = rondaPendiente(tema, progreso);
  const c = cuentaDe(tema, progreso);
  const ambar = porAprender(tema, progreso).length;
  const record = progreso.records[tema.id] ?? 0;
  const juego = (
    <button type="button" className="boton-juego" onClick={() => onJuego(tema)}>
      <span aria-hidden="true">🎮</span>
      <span>
        <strong>Jugar</strong>
        <span>3 vidas y reloj{record ? ` · Récord: ${record}` : ''}</span>
      </span>
    </button>
  );

  if (!testEmpezado(tema, progreso)) {
    return (
      <div className="panel-test">
        <h2 className="panel-test__titulo">🎯 ¿Cuánto sabes ya?</h2>
        <p>Un test-juego: lo que ya sabes se pone en verde y no lo tienes que hacer. Luego, solo lo que te falte.</p>
        <button type="button" className="boton boton--sol panel-test__boton" onClick={() => onTest(tema, 0)}>
          Jugar el test · {rondas.length === 1 ? '1 ronda' : `${rondas.length} rondas`}
        </button>
        <p className="panel-test__pie">Unos {minutosDe(leccionesDelTest(tema).length)} minutos. Se puede parar entre ronda y ronda.</p>
        {juego}
      </div>
    );
  }
  return (
    <div className="panel-test">
      <p className="sabes__texto">
        {c.verde === c.total ? (
          '🏆 ¡Todo en verde!'
        ) : (
          <>
            Ya sabes <strong>{c.verde}</strong> de {c.total}
          </>
        )}
      </p>
      <BarraSaber tema={tema} progreso={progreso} />
      {pendiente !== null && (
        <button type="button" className="boton boton--sol panel-test__boton" onClick={() => onTest(tema, pendiente)}>
          Sigue el test · ronda {pendiente + 1} de {rondas.length}
        </button>
      )}
      {ambar > 0 && (
        <button type="button" className={`boton ${pendiente === null ? 'boton--sol' : 'boton--blanco'} panel-test__boton`} onClick={() => onRevancha(tema)}>
          ⚔️ Revancha · {ambar === 1 ? '1 por aprender' : `${ambar} por aprender`}
        </button>
      )}
      {c.verde === c.total && <p className="panel-test__pie">Ahora, el examen de prueba, al final del camino.</p>}
      {juego}
    </div>
  );
}

/** El camino de lecciones de un tema: con cofres cada dos lecciones (Miguel) o en verde y ámbar, tras el test (Julia). */
export default function Mapa(props: Props) {
  const { perfil, tema, progreso, fallosPendientes, onJugar, onRepasar, onAbrirCofre, onCambiarPerfil, conTest } = props;
  const [cofreAbierto, setCofreAbierto] = useState<string | null>(null);
  const conElTest = usaTest(tema);
  const todoVerde = conElTest && cuentaDe(tema, progreso).verde === cuentaDe(tema, progreso).total;
  const siguiente = conElTest
    ? (porAprender(tema, progreso)[0] ?? (todoVerde ? tema.lecciones.find((l) => l.examen) : undefined))
    : tema.lecciones.find((l) => !progreso.lecciones[l.ruta]);
  const cofres = conElTest ? [] : cofresDe(tema);
  let paso = 0;
  const desplazar = () => ({ transform: `translateX(${ZIGZAG[paso++ % ZIGZAG.length]}px)` });

  return (
    <div className="mapa">
      <Cabecera perfil={perfil} progreso={progreso} onCambiarPerfil={onCambiarPerfil} conTest={conTest} />
      <a className="volver" href="/" onClick={alPulsarEnlace}>
        ← Portada
      </a>
      <BotonRepasar n={fallosPendientes} onRepasar={onRepasar} />

      <section className="tema">
        <div className="tema__cabecera">
          <p className="tema__asignatura">{tema.asignatura}</p>
          <h1 className="tema__titulo">{tema.titulo}</h1>
          {tema.descripcion && <p className="tema__descripcion">{tema.descripcion}</p>}
        </div>
        {conElTest && (
          <>
            <CuentaAtras tema={tema} progreso={progreso} />
            <PanelTest {...props} />
          </>
        )}
        <ol className="camino">
          {tema.lecciones.map((l, i) => {
            const hecha = progreso.lecciones[l.ruta];
            const estado = conElTest && !l.examen ? estadoDe(progreso, l.ruta) : null;
            const esSiguiente = l === siguiente;
            const clase = [
              'nodo',
              !conElTest && hecha ? 'nodo--hecho' : '',
              estado === 'verde' ? 'nodo--verde' : estado === 'ambar' ? 'nodo--ambar' : '',
              conElTest && l.examen && hecha ? 'nodo--hecho' : '',
              esSiguiente ? 'nodo--siguiente' : '',
              l.examen ? 'nodo--examen' : '',
            ].join(' ');
            const bocadillo = !esSiguiente ? null : conElTest ? (l.examen ? '¡Al examen!' : '¡Por aprender!') : i === 0 ? '¡Empieza aquí!' : '¡Sigue por aquí!';
            const cofre = cofres.find((c) => c.despuesDe === i);
            const estadoC = cofre && estadoCofre(tema, cofre, progreso);
            return (
              <Fragment key={l.id}>
                <li className="camino__paso" style={desplazar()}>
                  {bocadillo && <span className="bocadillo">{bocadillo}</span>}
                  <button type="button" className={clase} onClick={() => onJugar(l, tema)} aria-label={l.titulo}>
                    <span aria-hidden="true">{l.emoji}</span>
                    {estado === 'verde' && (
                      <span className="nodo__marca" aria-hidden="true">
                        ✔
                      </span>
                    )}
                  </button>
                  <span className="nodo__titulo">{l.titulo}</span>
                  {l.subtitulo && <span className="nodo__subtitulo">{l.subtitulo}</span>}
                  {estado === 'verde' && <span className="nodo__estado nodo__estado--verde">Ya lo sabes</span>}
                  {estado === 'ambar' && <span className="nodo__estado nodo__estado--ambar">Por aprender</span>}
                  {hecha &&
                    (l.examen && hecha.nota !== undefined ? (
                      <span className="nodo__nota">Mejor nota: {hecha.nota.toLocaleString('es-ES', { maximumFractionDigits: 1 })}</span>
                    ) : (
                      !conElTest && <Estrellas n={hecha.estrellas} />
                    ))}
                </li>
                {cofre && (
                  <li className="camino__paso" style={desplazar()}>
                    {estadoC === 'listo' && <span className="bocadillo bocadillo--sol">¡Ábreme!</span>}
                    <button
                      type="button"
                      className={`nodo-cofre nodo-cofre--${estadoC}`}
                      disabled={estadoC !== 'listo'}
                      aria-label={estadoC === 'abierto' ? 'Cofre ya abierto' : estadoC === 'listo' ? 'Abrir el cofre' : 'Cofre cerrado: termina las lecciones de antes'}
                      title={estadoC === 'cerrado' ? 'Termina las lecciones de antes para abrirlo' : undefined}
                      onClick={() => setCofreAbierto(cofre.id)}
                    >
                      <span aria-hidden="true">{estadoC === 'abierto' ? '✨' : '🎁'}</span>
                      {estadoC === 'cerrado' && (
                        <span className="nodo-cofre__candado" aria-hidden="true">
                          🔒
                        </span>
                      )}
                    </button>
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>
      </section>

      {cofreAbierto && (
        <VentanaPremio onCerrar={() => setCofreAbierto(null)}>
          <Recompensa tipo="cofre" onAbrir={() => onAbrirCofre(cofreAbierto)} />
        </VentanaPremio>
      )}
    </div>
  );
}
