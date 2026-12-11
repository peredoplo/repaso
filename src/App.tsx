import { useCallback, useState } from 'react';
import type { EjercicioC, LeccionC, TemaC } from './contenido/cargar';
import { esTeoria, seCorrigeSolo, type Perfil } from './contenido/esquema';
import { contenido } from './contenido';
import Final, { type DatosFinal } from './componentes/Final';
import FinalPartida, { type DatosPartida } from './componentes/FinalPartida';
import Leccion, { type Modo, type Resumen } from './componentes/Leccion';
import Mapa from './componentes/Mapa';
import Partida, { type ResumenPartida } from './componentes/Partida';
import Portada from './componentes/Portada';
import Pegatinas from './componentes/Pegatinas';
import { barajar } from './lib/barajar';
import { ganarCromos, type Ganado } from './lib/cromos';
import { abrirCofre, cofreListo, type Premio } from './lib/premios';
import { apuntarPartida, estrellasDe, gemasDe, guardarProgreso, leerProgreso, rachaActual, type Progreso } from './lib/progreso';
import { useRuta } from './lib/rutas';
import {
  apuntarLeccion,
  apuntarTest,
  cuentaDe,
  estadoDe,
  preguntasDe,
  preguntasDelJuego,
  revanchaDe,
  rondaPendiente,
  rondasDe,
  usaTest,
} from './lib/saber';

const CLAVE_PERFIL = 'repaso.perfil';
/** Ejercicios como mucho en un «Repasa tus fallos». */
const MAX_REPASO = 12;

type TipoPartida = DatosPartida['tipo'];

type Pantalla =
  | { tipo: 'mapa' }
  | { tipo: 'jugar'; titulo: string; ruta: string; modo: Modo; ejercicios: EjercicioC[] }
  | { tipo: 'final'; datos: DatosFinal }
  | { tipo: 'partida'; de: TipoPartida; titulo: string; tema: TemaC; ejercicios: EjercicioC[]; vez: number }
  | { tipo: 'finalPartida'; datos: DatosPartida; tema: TemaC; otra?: () => void };

const puntuable = (e: EjercicioC) => !esTeoria(e);
/** «ingles/unit-1/habitos#3» → «ingles/unit-1/habitos». */
const leccionDe = (id: string) => id.slice(0, id.indexOf('#'));
const temaDe = (ruta: string) => contenido.temas.get(ruta.slice(0, ruta.lastIndexOf('/')));

function perfilGuardado(): Perfil | null {
  const { perfiles } = contenido;
  if (perfiles.length === 1) return perfiles[0];
  try {
    const id = localStorage.getItem(CLAVE_PERFIL);
    return perfiles.find((p) => p.id === id) ?? null;
  } catch {
    return null;
  }
}

/** El examen: preguntas al azar de las lecciones que dice, más las suyas propias. Sin parejas ni tablas (se corrigen solas). */
function prepararExamen(leccion: LeccionC, tema: TemaC): EjercicioC[] {
  const { de, preguntas } = leccion.examen!;
  const fuente = tema.lecciones.filter((l) => de.includes(l.id)).flatMap((l) => l.ejercicios);
  const propias = leccion.ejercicios.filter(puntuable);
  const resto = barajar(fuente.filter((e) => puntuable(e) && !seCorrigeSolo(e)));
  return barajar([...propias, ...resto].slice(0, Math.max(preguntas, propias.length)));
}

let vez = 0;

export default function App() {
  const ruta = useRuta();
  const [perfil, setPerfil] = useState<Perfil | null>(perfilGuardado);
  const [pantalla, setPantalla] = useState<Pantalla>({ tipo: 'mapa' });
  const [progreso, setProgreso] = useState(() => (perfil ? leerProgreso(perfil.id) : null));

  const volver = useCallback(() => {
    setPantalla({ tipo: 'mapa' });
    window.scrollTo(0, 0);
  }, []);

  const guardar = useCallback(
    (p: Progreso) => {
      if (!perfil) return;
      guardarProgreso(perfil.id, p);
      setProgreso(p);
    },
    [perfil],
  );

  const terminar = useCallback(
    (resumen: Resumen) => {
      if (pantalla.tipo !== 'jugar' || !perfil || !progreso) return;
      const contados = resumen.primeros.filter((c) => puntuable(c.ejercicio));
      const aciertos = contados.filter((c) => c.resultado.bien).length;
      const total = contados.length;
      const estrellas = estrellasDe(aciertos, total);
      const nota = pantalla.modo === 'examen' && total ? Math.round((aciertos / total) * 100) / 10 : undefined;
      const tema = pantalla.modo === 'repaso' ? undefined : temaDe(pantalla.ruta);
      const conTest = !!tema && usaTest(tema);
      // Con test (Julia), sin gemas: lo que se gana son cromos, por hazañas.
      const gemas = conTest ? 0 : gemasDe(estrellas, nota);
      let nuevo = apuntarPartida(progreso, {
        ruta: pantalla.modo === 'repaso' ? '' : pantalla.ruta,
        estrellas,
        nota,
        gemas,
        falladas: contados.filter((c) => !c.resultado.bien).map((c) => c.ejercicio.id),
        acertadas: contados.filter((c) => c.resultado.bien).map((c) => c.ejercicio.id),
      });
      let verde = false;
      let ganados: Ganado[] = [];
      if (tema && conTest) {
        if (pantalla.modo === 'leccion') {
          const antes = estadoDe(nuevo, pantalla.ruta);
          nuevo = apuntarLeccion(nuevo, pantalla.ruta, aciertos, total);
          verde = antes !== 'verde' && estadoDe(nuevo, pantalla.ruta) === 'verde';
        }
        const r = ganarCromos(tema, nuevo, nota !== undefined ? { tipo: 'examen', nota } : { tipo: 'leccion', aciertos, total });
        nuevo = r.progreso;
        ganados = r.ganados;
      }
      guardar(nuevo);
      // Sin test, si con esta lección queda un cofre por abrir en su tema, se ofrece al final.
      const cofre = tema && !conTest ? cofreListo(tema, nuevo)?.id : undefined;
      setPantalla({
        tipo: 'final',
        datos: {
          titulo: pantalla.titulo,
          modo: pantalla.modo,
          aciertos,
          total,
          estrellas,
          nota,
          gemas,
          racha: rachaActual(nuevo),
          falladas: contados.filter((c) => !c.resultado.bien),
          cofre,
          conTest: conTest || (pantalla.modo === 'repaso' && perfilConTest(perfil)),
          verde,
          ganados,
        },
      });
      window.scrollTo(0, 0);
    },
    [pantalla, perfil, progreso, guardar],
  );

  const empezarTest = useCallback((tema: TemaC, ronda: number, p: Progreso) => {
    const rondas = rondasDe(tema);
    const lecciones = rondas[ronda].filter((l) => estadoDe(p, l.ruta) === 'nuevo');
    vez++;
    setPantalla({ tipo: 'partida', de: 'test', titulo: `Ronda ${ronda + 1} de ${rondas.length}`, tema, ejercicios: lecciones.flatMap((l) => preguntasDe(l)), vez });
  }, []);
  const empezarRevancha = useCallback((tema: TemaC, p: Progreso) => {
    vez++;
    setPantalla({ tipo: 'partida', de: 'revancha', titulo: 'Revancha', tema, ejercicios: revanchaDe(tema, p).flatMap((l) => preguntasDe(l)), vez });
  }, []);
  const empezarJuego = useCallback((tema: TemaC) => {
    vez++;
    setPantalla({ tipo: 'partida', de: 'juego', titulo: tema.titulo, tema, ejercicios: preguntasDelJuego(tema), vez });
  }, []);

  const terminarPartida = useCallback(
    (resumen: ResumenPartida) => {
      if (pantalla.tipo !== 'partida' || !progreso) return;
      const { tema, de } = pantalla;
      const falladas = resumen.respuestas.filter((r) => !r.resultado.bien);
      let nuevo = progreso;
      let datos: Omit<DatosPartida, 'ganados'>;
      let otra: (() => void) | undefined;
      if (de === 'juego') {
        const record = progreso.records[tema.id] ?? 0;
        const nuevoRecord = resumen.puntos > record;
        if (nuevoRecord) nuevo = { ...nuevo, records: { ...nuevo.records, [tema.id]: resumen.puntos } };
        datos = { tipo: de, titulo: 'Fin de la partida', lecciones: [], sabe: cuentaDe(tema, nuevo), falladas, puntos: resumen.puntos, record: Math.max(record, resumen.puntos), nuevoRecord };
        otra = () => empezarJuego(tema);
      } else {
        // Lo fallado va a «Repasa tus fallos», como en las lecciones.
        nuevo = apuntarPartida(nuevo, {
          ruta: '',
          estrellas: 0,
          gemas: 0,
          falladas: falladas.map((r) => r.ejercicio.id),
          acertadas: resumen.respuestas.filter((r) => r.resultado.bien).map((r) => r.ejercicio.id),
        });
        nuevo = apuntarTest(
          nuevo,
          resumen.respuestas.map((r) => ({ ruta: leccionDe(r.ejercicio.id), bien: r.resultado.bien })),
        );
        const rutas = [...new Set(resumen.respuestas.map((r) => leccionDe(r.ejercicio.id)))];
        const lecciones = rutas.map((r) => ({ leccion: tema.lecciones.find((l) => l.ruta === r)!, verde: estadoDe(nuevo, r) === 'verde' }));
        const pendiente = de === 'test' ? rondaPendiente(tema, nuevo) : null;
        const rondas = rondasDe(tema).length;
        const todas = de === 'test' && pendiente === null;
        datos = {
          tipo: de,
          titulo: de === 'revancha' ? '¡Revancha terminada!' : todas ? '¡Test terminado!' : `${pantalla.titulo}: ¡hecha!`,
          lecciones,
          sabe: cuentaDe(tema, nuevo),
          falladas,
          siguiente: pendiente !== null ? `ronda ${pendiente + 1} de ${rondas}` : undefined,
        };
        const despues = nuevo;
        if (pendiente !== null) otra = () => empezarTest(tema, pendiente, despues);
        else if (revanchaDe(tema, nuevo).length) otra = () => empezarRevancha(tema, despues);
      }
      const r = ganarCromos(tema, nuevo, de === 'juego' ? { tipo: 'juego', puntos: resumen.puntos } : { tipo: 'test', mejorRacha: resumen.mejorRacha });
      guardar(r.progreso);
      setPantalla({ tipo: 'finalPartida', tema, datos: { ...datos, ganados: r.ganados }, otra });
      window.scrollTo(0, 0);
    },
    [pantalla, progreso, guardar, empezarTest, empezarRevancha, empezarJuego],
  );

  const alAbrirCofre = useCallback(
    (id: string): Premio => {
      const r = abrirCofre(progreso!, id);
      guardar(r.progreso);
      return r.premio;
    },
    [progreso, guardar],
  );

  if (contenido.errores.length) {
    return (
      <div className="errores">
        <h1>Hay errores en el contenido</h1>
        <ul>
          {contenido.errores.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (!perfil || !progreso) {
    return (
      <div className="elegir-perfil">
        <h1>¿Quién va a practicar?</h1>
        <div className="elegir-perfil__lista">
          {contenido.perfiles.map((p) => (
            <button
              key={p.id}
              type="button"
              className="elegir-perfil__boton"
              onClick={() => {
                try {
                  localStorage.setItem(CLAVE_PERFIL, p.id);
                } catch {
                  /* no se recuerda, pero se puede jugar */
                }
                setPerfil(p);
                setProgreso(leerProgreso(p.id));
              }}
            >
              <span className="perfil__avatar">{p.avatar}</span>
              {p.nombre}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (pantalla.tipo === 'jugar') {
    return <Leccion key={pantalla.ruta + pantalla.modo} titulo={pantalla.titulo} ejercicios={pantalla.ejercicios} modo={pantalla.modo} onSalir={volver} onTerminar={terminar} />;
  }

  if (pantalla.tipo === 'partida') {
    return (
      <Partida
        key={pantalla.vez}
        titulo={pantalla.titulo}
        modo={pantalla.de === 'juego' ? 'juego' : 'test'}
        ejercicios={pantalla.ejercicios}
        record={progreso.records[pantalla.tema.id]}
        onSalir={volver}
        onTerminar={terminarPartida}
      />
    );
  }

  if (pantalla.tipo === 'final') return <Final datos={pantalla.datos} onSeguir={volver} onAbrirCofre={alAbrirCofre} />;
  if (pantalla.tipo === 'finalPartida') return <FinalPartida key={vez} datos={pantalla.datos} onSeguir={volver} onOtra={pantalla.otra} />;

  const temas = perfil.temas.map((t) => contenido.temas.get(t)!).filter(Boolean);
  const conTest = perfilConTest(perfil);

  if (ruta === 'pegatinas') return <Pegatinas perfil={perfil} progreso={progreso} temas={temas} conTest={conTest} onCambio={guardar} />;

  // En la página de un tema, solo sus fallos; en la portada, todos.
  const tema = temas.find((t) => t.id === ruta);
  const fallos = progreso.fallos.filter((id) => contenido.ejercicios.has(id) && (!tema || id.startsWith(`${tema.id}/`)));
  const comunes = {
    perfil,
    progreso,
    conTest,
    fallosPendientes: fallos.length,
    onRepasar: () =>
      setPantalla({
        tipo: 'jugar',
        titulo: 'Repasa tus fallos',
        ruta: 'repaso',
        modo: 'repaso',
        ejercicios: barajar(fallos.map((id) => contenido.ejercicios.get(id)!)).slice(0, MAX_REPASO),
      }),
    onCambiarPerfil:
      contenido.perfiles.length > 1
        ? () => {
            setPerfil(null);
            setProgreso(null);
          }
        : undefined,
  };

  if (!tema) return <Portada {...comunes} temas={temas} />;

  return (
    <Mapa
      {...comunes}
      tema={tema}
      onAbrirCofre={alAbrirCofre}
      onTest={(t, ronda) => empezarTest(t, ronda, progreso)}
      onRevancha={(t) => empezarRevancha(t, progreso)}
      onJuego={empezarJuego}
      onJugar={(leccion, t) =>
        setPantalla({
          tipo: 'jugar',
          titulo: leccion.titulo,
          ruta: leccion.ruta,
          modo: leccion.examen ? 'examen' : 'leccion',
          ejercicios: leccion.examen ? prepararExamen(leccion, t) : leccion.ejercicios,
        })
      }
    />
  );
}

/** Julia: todos sus temas tienen test (los de Miguel, que aún no lee, no). */
function perfilConTest(perfil: Perfil): boolean {
  const temas = perfil.temas.map((t) => contenido.temas.get(t)).filter((t): t is TemaC => !!t);
  return temas.length > 0 && temas.every(usaTest);
}
