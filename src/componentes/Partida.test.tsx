import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EjercicioC } from '../contenido/cargar';
import Partida, { type ResumenPartida } from './Partida';

const grupos: EjercicioC = { id: 't/a#1', tipo: 'elegir', enunciado: 'How many groups?', correcta: 'five', incorrectas: ['two'] };
const huevos: EjercicioC = { id: 't/b#1', tipo: 'elegir', enunciado: 'Birds lay…', correcta: 'eggs', incorrectas: ['milk'] };

const opcion = (texto: string) => screen.getByRole('button', { name: new RegExp(texto) });
const pasar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('Partida', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it('el test: un toque contesta, sin vidas ni reloj; el fallo se ve al final', async () => {
    const u = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const terminar = vi.fn<(r: ResumenPartida) => void>();
    render(<Partida titulo="Ronda 1 de 2" modo="test" ejercicios={[grupos, huevos]} onSalir={() => {}} onTerminar={terminar} />);

    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/vidas/)).not.toBeInTheDocument();
    await u.click(opcion('five'));
    expect(screen.getByText(/¡Bien!/)).toBeInTheDocument();
    await pasar(1000);

    await u.click(opcion('milk'));
    expect(screen.getByText(/Lo vemos al final/)).toBeInTheDocument();
    await pasar(2000);

    expect(terminar).toHaveBeenCalledTimes(1);
    const r = terminar.mock.calls[0][0];
    expect(r.respuestas.map((x) => x.resultado.bien)).toEqual([true, false]);
    expect(r.puntos).toBe(1);
  });

  it('el juego: tres vidas, y se acaba al perderlas; el reloj también quita vidas', async () => {
    const u = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const terminar = vi.fn<(r: ResumenPartida) => void>();
    render(<Partida titulo="Unit 2" modo="juego" ejercicios={[grupos, huevos]} record={4} onSalir={() => {}} onTerminar={terminar} />);

    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(screen.getByLabelText('3 vidas')).toBeInTheDocument();

    // Se acaba el tiempo: una vida menos.
    await pasar(16_000);
    expect(screen.getByText(/Se acabó el tiempo/)).toBeInTheDocument();
    await pasar(2000);
    expect(screen.getByLabelText('2 vidas')).toBeInTheDocument();

    // Dos fallos más y se acaba.
    for (let i = 0; i < 2; i++) {
      const mal = screen.queryByRole('button', { name: /two/ }) ?? opcion('milk');
      await u.click(mal);
      await pasar(2000);
    }
    expect(terminar).toHaveBeenCalledTimes(1);
    expect(terminar.mock.calls[0][0].puntos).toBe(0);
  });
});
