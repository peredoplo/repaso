import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import type { EjercicioC } from '../contenido/cargar';
import type { EjercicioT } from '../contenido/esquema';
import { barajar } from '../lib/barajar';
import { corregirCalcula, corregirCuenta, corregirElegir, corregirEscribir, corregirOrdenar, type Resultado } from '../lib/corregir';
import { alEmpezar, claveInicio, textoInicio, todoLoQueSeOye } from '../lib/frases';
import { segundosPara, VIDAS } from '../lib/saber';
import { sonar } from '../lib/sonido';
import { callar, hablar, precargar } from '../lib/voz';
import type { Contestado } from './Leccion';
import type { PropsEjercicio } from './ejercicios/tipos';
import { COMPONENTES } from './ejercicios/todos';
import { BotonSonido } from './piezas';

/**
 * El test «¿Cuánto sabes ya?» (y la revancha) y el juego, como los juegos de Numeritis: un toque por pregunta (en
 * elegir, al tocar la opción; en ordenar y escribir, «Comprobar»), suena, parpadea y sale la siguiente. Los fallos se
 * explican al final, todos juntos, para no cortar el ritmo.
 * - En el test, ni vidas ni reloj: así se prueban todas las lecciones, y no se mide lo rápido que se lee en inglés.
 * - En el juego (cuando se quiera), 3 vidas y reloj: preguntas sin fin hasta perder las tres (decisión del autor, 11 de
 *   diciembre de 2026).
 */
export type ModoPartida = 'test' | 'juego';

export interface ResumenPartida {
  respuestas: Contestado[];
  mejorRacha: number;
  /** Los aciertos. */
  puntos: number;
}

interface Props {
  titulo: string;
  modo: ModoPartida;
  /** En el test, las preguntas, en orden; en el juego, de dónde salen (al azar, sin repetir hasta acabarlas). */
  ejercicios: EjercicioC[];
  /** En el juego, el récord que hay que batir. */
  record?: number;
  onSalir: () => void;
  onTerminar: (r: ResumenPartida) => void;
}

/** Lo que dura el parpadeo antes de pasar a la siguiente: al fallar, algo más, para ver cuál era la buena. */
const TRAS_ACIERTO = 800;
const TRAS_FALLO = 1600;

/** Si se acaba el tiempo: la solución y su explicación, como si no hubiera contestado nada. */
export function sinTiempo(e: EjercicioC): Resultado {
  const r: Resultado =
    e.tipo === 'elegir'
      ? corregirElegir(e, '')
      : e.tipo === 'ordenar'
        ? corregirOrdenar(e, '')
        : e.tipo === 'escribir'
          ? corregirEscribir(e, '')
          : e.tipo === 'cuenta'
            ? corregirCuenta(e, [])
            : e.tipo === 'calcula'
              ? corregirCalcula(e, [])
              : { bien: false };
  return { ...r, bien: false, tuya: '⏰ Se acabó el tiempo' };
}

export default function Partida({ titulo, modo, ejercicios, record = 0, onSalir, onTerminar }: Props) {
  const juego = modo === 'juego';
  const [cola, setCola] = useState(() => (juego ? barajar(ejercicios) : ejercicios));
  const [pos, setPos] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [comprobar, setComprobar] = useState<(() => Resultado) | null>(null);
  const [respuestas, setRespuestas] = useState<Contestado[]>([]);
  const [racha, setRacha] = useState(0);
  const [mejorRacha, setMejorRacha] = useState(0);
  const [vidas, setVidas] = useState(VIDAS);
  const [salir, setSalir] = useState(false);
  const puntos = respuestas.filter((r) => r.resultado.bien).length;

  const e = cola[pos];
  const limite = useMemo(() => (juego ? segundosPara(e, puntos) : 0), [juego, e, pos]); // eslint-disable-line react-hooks/exhaustive-deps
  const [quedan, setQuedan] = useState(limite);

  useEffect(() => {
    precargar(ejercicios.flatMap(todoLoQueSeOye));
    return callar;
  }, [ejercicios]);

  // Al llegar a cada pregunta se oye la orden y sus frases, como en las lecciones.
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    const i = alEmpezar(e);
    if (i) hablar(textoInicio(i), { clave: claveInicio(i), auto: !i.siempre, retraso: 300, es: !!e.espanol });
  }, [pos, e]);

  // Una sola respuesta por pregunta, aunque el reloj llegue a cero en varios ticks antes de volver a pintar.
  const contestada = useRef(false);
  const responder = useCallback(
    (r: Resultado) => {
      if (resultado || contestada.current) return;
      contestada.current = true;
      setResultado(r);
      sonar(r.bien ? 'acierto' : 'fallo');
      setRespuestas((a) => [...a, { ejercicio: e, resultado: r }]);
      const nueva = r.bien ? racha + 1 : 0;
      setRacha(nueva);
      setMejorRacha((m) => Math.max(m, nueva));
      if (juego && !r.bien) setVidas((v) => v - 1);
    },
    [resultado, e, racha, juego],
  );

  // En elegir no hay «Comprobar»: al tocar una opción ya se contesta.
  const registrar = useCallback((f: (() => Resultado) | null) => setComprobar(() => f), []);
  useEffect(() => {
    if (e.tipo === 'elegir' && comprobar && !resultado) responder(comprobar());
  }, [comprobar, e, resultado, responder]);

  // Tras contestar, la siguiente sola (o se acaba).
  const respuestasRef = useRef(respuestas);
  respuestasRef.current = respuestas;
  useEffect(() => {
    if (!resultado) return;
    const t = setTimeout(
      () => {
        callar();
        const fin = juego ? vidas <= 0 : pos + 1 >= cola.length;
        if (fin) {
          onTerminar({ respuestas: respuestasRef.current, mejorRacha, puntos: respuestasRef.current.filter((r) => r.resultado.bien).length });
          return;
        }
        // En el juego, al acabarse las preguntas se vuelven a barajar.
        if (juego && pos + 1 >= cola.length) setCola((c) => [...c, ...barajar(ejercicios, (o) => o[0] === e)]);
        setPos((p) => p + 1);
        setResultado(null);
        setComprobar(null);
      },
      resultado.bien ? TRAS_ACIERTO : TRAS_FALLO,
    );
    return () => clearTimeout(t);
  }, [resultado, juego, vidas, pos, cola.length, ejercicios, e, mejorRacha, onTerminar]);

  // El reloj del juego: cuenta desde que sale la pregunta, y se para mientras se pregunta si salir.
  const inicio = useRef(Date.now());
  const pausa = useRef<number | null>(null);
  const responderRef = useRef(responder);
  responderRef.current = responder;
  useEffect(() => {
    inicio.current = Date.now();
    contestada.current = false;
    setQuedan(limite);
  }, [pos, limite]);
  useEffect(() => {
    if (salir) pausa.current = Date.now();
    else if (pausa.current !== null) {
      inicio.current += Date.now() - pausa.current;
      pausa.current = null;
    }
  }, [salir]);
  useEffect(() => {
    if (!juego || resultado || salir) return;
    const t = setInterval(() => {
      const q = Math.max(0, limite - (Date.now() - inicio.current) / 1000);
      setQuedan(q);
      if (q <= 0) responderRef.current(sinTiempo(e));
    }, 100);
    return () => clearInterval(t);
  }, [juego, resultado, salir, limite, e]);

  // Enter comprueba (en ordenar y escribir).
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key !== 'Enter' || salir || resultado || !comprobar) return;
      ev.preventDefault();
      responder(comprobar());
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [comprobar, resultado, salir, responder]);

  const Componente = COMPONENTES[e.tipo] as ComponentType<PropsEjercicio<EjercicioT>>;
  const avance = juego ? 0 : Math.round(((pos + (resultado ? 1 : 0)) / cola.length) * 100);

  return (
    <div className={`leccion partida partida--${modo}`}>
      <header className="leccion__arriba">
        <button type="button" className="cerrar" aria-label="Salir" onClick={() => setSalir(true)}>
          ✕
        </button>
        {juego ? (
          <>
            <span className="partida__vidas" aria-label={`${vidas} vidas`}>
              {Array.from({ length: VIDAS }, (_, i) => (
                <span key={i} className={i < vidas ? 'vida' : 'vida vida--perdida'} aria-hidden="true">
                  {i < vidas ? '❤️' : '🤍'}
                </span>
              ))}
            </span>
            <div className="reloj-juego" role="timer" aria-label={`Quedan ${Math.ceil(quedan)} segundos`}>
              <div className={`reloj-juego__relleno${quedan < 5 ? ' reloj-juego__relleno--poco' : ''}`} style={{ width: `${(quedan / limite) * 100}%` }} />
            </div>
            <span className="partida__puntos" title={record ? `Récord: ${record}` : undefined}>
              ⭐ {puntos}
            </span>
          </>
        ) : (
          <>
            <div className="barra-avance" role="progressbar" aria-label={titulo} aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100}>
              <div className="barra-avance__relleno" style={{ width: `${Math.max(avance, 3)}%` }} />
            </div>
            <span className="leccion__contador">
              {pos + 1}/{cola.length}
            </span>
          </>
        )}
        <BotonSonido />
      </header>

      <main className="leccion__centro">
        <p className="partida__titulo">
          {titulo}
          {racha >= 3 && <span className="partida__racha">🔥 ¡{racha} seguidas!</span>}
        </p>
        <Componente key={`${pos}-${e.id}`} ejercicio={e} resultado={resultado} registrar={registrar} onResultado={responder} registrarSeguir={() => {}} espanol={!!e.espanol} />
      </main>

      <footer className={`pie${resultado ? (resultado.bien ? ' pie--bien' : ' pie--casi') : ''}`}>
        <div className="pie__dentro">
          {resultado ? (
            <div className="pie__mensaje" role="status">
              <p className="pie__titulo">{resultado.bien ? '✔ ¡Bien!' : juego ? (resultado.tuya?.startsWith('⏰') ? '⏰ ¡Se acabó el tiempo!' : '✘ ¡Una vida menos!') : '✘ Lo vemos al final'}</p>
              {!resultado.bien && resultado.solucion && (
                <p className="pie__solucion">
                  Era: <strong lang={e.espanol ? 'es' : 'en'}>{resultado.solucion}</strong>
                </p>
              )}
            </div>
          ) : (
            <div className="pie__mensaje">{e.tipo === 'elegir' && <p className="pie__ayuda">Toca la respuesta</p>}</div>
          )}
          {!resultado && e.tipo !== 'elegir' && (
            <button type="button" className="boton boton--verde" disabled={!comprobar} onClick={() => comprobar && responder(comprobar())}>
              Comprobar
            </button>
          )}
        </div>
      </footer>

      {salir && (
        <div className="aviso-fondo" role="dialog" aria-modal="true" aria-labelledby="aviso-titulo">
          <div className="aviso">
            <p className="aviso__emoji">🥺</p>
            <h2 id="aviso-titulo">¿Seguro que quieres salir?</h2>
            <p>{juego ? 'Si sales, la partida se acaba sin guardar los puntos.' : 'Si sales ahora, esta ronda no se guarda.'}</p>
            <button type="button" className="boton boton--verde" autoFocus onClick={() => setSalir(false)}>
              {juego ? 'Seguir jugando' : 'Seguir con el test'}
            </button>
            <button type="button" className="boton-texto" onClick={onSalir}>
              Salir
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
