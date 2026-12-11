import type { ComponentType } from 'react';
import type { EjercicioT } from '../../contenido/esquema';
import Calcula from './Calcula';
import Chat from './Chat';
import Clasificar from './Clasificar';
import Completar from './Completar';
import Cuenta from './Cuenta';
import Elegir from './Elegir';
import Escribir from './Escribir';
import Ordenar from './Ordenar';
import Recuerda from './Recuerda';
import type { PropsEjercicio } from './tipos';
import Unir from './Unir';

/** El componente de cada tipo de ejercicio (en las lecciones, el test y el juego). */
export const COMPONENTES: { [T in EjercicioT['tipo']]: ComponentType<PropsEjercicio<Extract<EjercicioT, { tipo: T }>>> } = {
  elegir: Elegir,
  ordenar: Ordenar,
  escribir: Escribir,
  unir: Unir,
  completar: Completar,
  clasificar: Clasificar,
  cuenta: Cuenta,
  calcula: Calcula,
  recuerda: Recuerda,
  chat: Chat,
};
