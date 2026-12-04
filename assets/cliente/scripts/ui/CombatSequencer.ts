import { Color } from "cc";
import { obtenerDataCarta } from "../../compartido/Cartas";
import { EventoVisualCombate } from "../../compartido/GameTypes";
import { CATALOGO_RELIQUIAS } from "../../compartido/Reliquias";
import { CombatEntityView } from "./CombatEntityView";

export class CombatSequencer {
    private cola: EventoVisualCombate[] = [];
    private procesando: boolean = false;

    constructor(
        private buscarVistaEntidad: (id: string) => CombatEntityView | undefined,
        private alTerminarColaCallback: () => void,
        private onEventoVfxCarta?: (ev: EventoVisualCombate) => number | void
    ) {}

    public get estaReproduciendo(): boolean {
        return this.procesando || this.cola.length > 0;
    }

    public encolarLote(eventos: EventoVisualCombate[]): void {
        if (!eventos || eventos.length === 0) return;
        this.cola.push(...eventos);
        if (!this.procesando) {
            void this.reproducirSiguiente();
        }
    }

    public limpiar(): void {
        this.cola = [];
        this.procesando = false;
    }

    private async reproducirSiguiente(): Promise<void> {
        this.procesando = true;

        while (this.cola.length > 0) {
            const ev = this.cola.shift()!;
            await this.ejecutarEvento(ev);
        }

        this.procesando = false;
        this.alTerminarColaCallback();
    }

    private async ejecutarEvento(ev: EventoVisualCombate): Promise<void> {
        switch (ev.tipo) {
            case "CARTA_JUGADA":
                this.onEventoVfxCarta?.(ev);
                await this.esperar(60);
                break;

            case "CARTAS_DESCARTADAS":
                this.onEventoVfxCarta?.(ev);
                await this.esperar(90);
                break;

            case "MAZO_MEZCLADO": {
                // Espera a que terminen de volar los dorsos hacia el mazo de robo antes de robar
                const esperaMs = this.onEventoVfxCarta?.(ev) || 0;
                if (esperaMs > 0) {
                    await this.esperar(esperaMs);
                }
                break;
            }

            case "CARTAS_ROBADAS": {
                const esperaMs = this.onEventoVfxCarta?.(ev) || 0;
                const siguienteEsMezcla = this.cola[0]?.tipo === "MAZO_MEZCLADO";
                if (siguienteEsMezcla) {
                    // Breve pausa para que salgan las últimas cartas antes de mezclar el descarte
                    await this.esperar(Math.max(180, esperaMs));
                } else if (esperaMs > 0) {
                    await this.esperar(esperaMs);
                }
                break;
            }

            case "ATAQUE_EJECUTADO": {
                const atacante = this.buscarVistaEntidad(ev.atacanteId);
                if (atacante) {
                    await atacante.animarAtaque();
                }
                break;
            }

            case "IMPACTO_DANIO": {
                const objetivo = this.buscarVistaEntidad(ev.objetivoId);
                if (objetivo) {
                    await objetivo.animarImpacto(
                        ev.danioAlHp,
                        ev.danioBloqueado,
                        ev.hpRestante,
                        ev.bloqueoRestante
                    );
                }
                await this.esperar(70);
                break;
            }

            case "BLOQUEO_GANADO": {
                const entidad = this.buscarVistaEntidad(ev.entidadId);
                if (entidad) {
                    await entidad.animarBloqueo(ev.cantidad, ev.bloqueoTotal);
                }
                break;
            }

            case "ESTADO_APLICADO": {
                const entidad = this.buscarVistaEntidad(ev.entidadId);
                if (entidad) {
                    await entidad.animarEstado(ev.estadoId, ev.valorAgregado);
                }
                break;
            }

            case "CURACION_RECIBIDA": {
                const entidad = this.buscarVistaEntidad(ev.entidadId);
                if (entidad) {
                    await entidad.animarCuracion(ev.cantidad, ev.hpActual);
                }
                break;
            }

            case "ORO_CAMBIADO": {
                const portador = this.buscarVistaEntidad(ev.jugadorId);
                if (portador) {
                    const signo = ev.delta > 0 ? "+" : "";
                    const color =
                        ev.delta > 0 ? new Color(255, 225, 90) : new Color(255, 140, 90);
                    portador.mostrarTextoFlotante(`${signo}${ev.delta} 💰`, color);
                    await this.esperar(110);
                }
                break;
            }

            case "RELIQUIA_ACTIVADA": {
                const portador = this.buscarVistaEntidad(ev.jugadorId);
                const infoReliquia = CATALOGO_RELIQUIAS[ev.reliquiaId];
                if (portador && infoReliquia) {
                    portador.mostrarTextoFlotante(`✨ ${infoReliquia.nombre}`, new Color(255, 215, 80));
                    await this.esperar(160);
                }
                break;
            }

            case "CARTA_AGREGADA_PILA_ROBO": {
                const portador = this.buscarVistaEntidad(ev.jugadorId);
                if (portador) {
                    const nombreCarta = obtenerDataCarta(ev.cartaId)?.nombre || ev.cartaId;
                    portador.mostrarTextoFlotante(
                        `+${ev.cantidad} ${nombreCarta} (al mazo)`,
                        new Color(220, 110, 255)
                    );
                    await this.esperar(140);
                }
                break;
            }

            case "CARTA_AGREGADA_DESCARTE": {
                const portador = this.buscarVistaEntidad(ev.jugadorId);
                if (portador) {
                    const nombreCarta = obtenerDataCarta(ev.cartaId)?.nombre || ev.cartaId;
                    portador.mostrarTextoFlotante(
                        `+${ev.cantidad} ${nombreCarta} (descarte)`,
                        new Color(255, 130, 90)
                    );
                    await this.esperar(140);
                }
                break;
            }

            case "CARTA_AGREGADA_MANO": {
                const portador = this.buscarVistaEntidad(ev.jugadorId);
                if (portador) {
                    const nombreCarta = obtenerDataCarta(ev.cartaId)?.nombre || ev.cartaId;
                    portador.mostrarTextoFlotante(
                        `+${ev.cantidad} ${nombreCarta} (mano)`,
                        new Color(255, 110, 80)
                    );
                    await this.esperar(140);
                }
                break;
            }

            case "CARTA_AGOTADA_DESCARTE": {
                const portador = this.buscarVistaEntidad(ev.jugadorId);
                if (portador) {
                    const nombreCarta = obtenerDataCarta(ev.cartaId)?.nombre || ev.cartaId;
                    portador.mostrarTextoFlotante(
                        `⚡ Agotada: ${nombreCarta}`,
                        new Color(140, 220, 255)
                    );
                    await this.esperar(140);
                }
                break;
            }

            case "OPCIONES_DEFENSA_ELIMINADAS": {
                const lanzador = this.buscarVistaEntidad(ev.jugadorId);
                if (lanzador) {
                    const cant = ev.opcionesIds.length;
                    lanzador.mostrarTextoFlotante(
                        `✖ -${cant} opci${cant === 1 ? "ón" : "ones"}`,
                        new Color(255, 225, 95)
                    );
                    await this.esperar(140);
                }
                break;
            }

            case "ATAQUE_ESQUIVADO": {
                const objetivo = this.buscarVistaEntidad(ev.objetivoId);
                if (objetivo) {
                    objetivo.mostrarTextoFlotante("✓ ¡ESQUIVADO!", new Color(130, 255, 175));
                    await this.esperar(130);
                }
                break;
            }

            case "ENTIDAD_MURIO": {
                const entidad = this.buscarVistaEntidad(ev.entidadId);
                if (entidad) {
                    await entidad.animarMuerte();
                }
                break;
            }
        }
    }

    private esperar(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}