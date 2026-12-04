import { EstadoId, DescriptorEfecto, EncantamientoId } from "./CondicionesYEfectos";

export interface IMapaEstadosLectura {
    get?(clave: string): number | undefined;
}

export interface IContextoCalculoCarta {
    bloqueoLanzador?: number;
    ataquesEnMano?: number;
    habilidadesEnMano?: number;
    ataquesJugadosTurno?: number;
    cartasDescartadasTurno?: number;
    hpPerdidoCombate?: number;
    energiaActual?: number;
    reduccionDanioCombate?: number;
}

export interface IResultadoDescripcionDinamica {
    texto: string;
    estadoDanio: "NORMAL" | "AUMENTADO" | "REDUCIDO";
    estadoBloqueo: "NORMAL" | "AUMENTADO" | "REDUCIDO";
}

export class CalculadoraCombate {
    public static leerEstado(estados: IMapaEstadosLectura | undefined, clave: EstadoId): number {
        if (!estados) return 0;
        if (typeof estados.get === "function") {
            return estados.get(clave) || 0;
        }
        const val = (estados as Record<string, unknown>)[clave];
        return typeof val === "number" ? val : 0;
    }

    public static calcularCostoCarta(
        costoBase: number,
        reduccionPorHpPerdido?: boolean,
        hpPerdidoCombate: number = 0,
        encantamiento?: EncantamientoId,
        gratisEsteTurno: boolean = false,
        reduccionPorDescarteTurno?: boolean,
        cartasDescartadasTurno: number = 0,
        gratisHastaJugar: boolean = false,
        esCostoX: boolean = false
    ): number {
        if (esCostoX) return 0;
        if (encantamiento === "GRATIS" || gratisEsteTurno || gratisHastaJugar) return 0;
        let costo = costoBase;
        if (reduccionPorHpPerdido) {
            costo -= Math.max(0, hpPerdidoCombate);
        }
        if (reduccionPorDescarteTurno) {
            costo -= Math.max(0, cartasDescartadasTurno);
        }
        return Math.max(0, costo);
    }

    public static calcularDanioAtaque(
        danioBase: number,
        estadosAtacante?: IMapaEstadosLectura,
        estadosDefensor?: IMapaEstadosLectura,
        multiplicadorFuerza: number = 1
    ): number {
        const fuerza = this.leerEstado(estadosAtacante, "FUERZA") * multiplicadorFuerza;
        let monto = danioBase + fuerza;

        if (this.leerEstado(estadosAtacante, "DEBIL") > 0) {
            monto = Math.floor(monto * 0.75);
        }

        if (this.leerEstado(estadosDefensor, "VULNERABLE") > 0) {
            monto = Math.floor(monto * 1.5);
        }

        if (this.leerEstado(estadosAtacante, "DOBLE_DANIO_TURNO") > 0) {
            monto = monto * 2;
        }

        if (this.leerEstado(estadosDefensor, "VUELO") > 0) {
            monto = Math.floor(monto * 0.5);
        }

        monto = Math.max(0, monto);

        if (
            monto >= 1 &&
            (this.leerEstado(estadosDefensor, "RESBALADIZO") > 0 ||
                this.leerEstado(estadosDefensor, "CAPARAZON") > 0 ||
                this.leerEstado(estadosDefensor, "INTANGIBLE") > 0)
        ) {
            monto = 1;
        }

        return monto;
    }

    public static calcularDanioProximidad(
        danioBasePersonaje: number,
        porcentaje: number,
        estadosAtacante?: IMapaEstadosLectura,
        estadosDefensor?: IMapaEstadosLectura
    ): number {
        if (!Number.isFinite(porcentaje) || porcentaje <= 0) {
            return 0;
        }

        const porcentajeAcotado = Math.max(0, Math.min(100, porcentaje));
        const fuerza = this.leerEstado(estadosAtacante, "FUERZA");
        const baseConFuerza = Math.max(0, danioBasePersonaje + fuerza);
        let monto = Math.round(baseConFuerza * (porcentajeAcotado / 100));

        if (monto <= 0) {
            return 0;
        }

        if (this.leerEstado(estadosAtacante, "DEBIL") > 0) {
            monto = Math.floor(monto * 0.75);
        }

        if (this.leerEstado(estadosDefensor, "VULNERABLE") > 0) {
            monto = Math.floor(monto * 1.5);
        }

        if (this.leerEstado(estadosAtacante, "DOBLE_DANIO_TURNO") > 0) {
            monto = monto * 2;
        }

        if (this.leerEstado(estadosDefensor, "VUELO") > 0) {
            monto = Math.floor(monto * 0.5);
        }

        monto = Math.max(0, monto);

        if (
            monto >= 1 &&
            (this.leerEstado(estadosDefensor, "RESBALADIZO") > 0 ||
                this.leerEstado(estadosDefensor, "CAPARAZON") > 0 ||
                this.leerEstado(estadosDefensor, "INTANGIBLE") > 0)
        ) {
            monto = 1;
        }

        return monto;
    }

    public static calcularBloqueo(
        bloqueoBase: number,
        estadosLanzador?: IMapaEstadosLectura
    ): number {
        const destreza = this.leerEstado(estadosLanzador, "DESTREZA");
        let monto = Math.max(0, bloqueoBase + destreza);
        if (this.leerEstado(estadosLanzador, "FRAGIL") > 0) {
            monto = Math.floor(monto * 0.75);
        }
        return Math.max(0, monto);
    }

    public static formatearDescripcionCarta(
        descripcionBase: string,
        efectos: DescriptorEfecto[],
        estadosLanzador?: IMapaEstadosLectura,
        estadosObjetivoApuntado?: IMapaEstadosLectura,
        contextoExtra?: IContextoCalculoCarta
    ): IResultadoDescripcionDinamica {
        const efectoDanio = efectos.find((e) => e.tipo === "DANIO") as
            | Extract<DescriptorEfecto, { tipo: "DANIO" }>
            | undefined;
        const efectoBloqueo = efectos.find((e) => e.tipo === "BLOQUEO") as
            | Extract<DescriptorEfecto, { tipo: "BLOQUEO" }>
            | undefined;
        const efectoRobarBloqueo = efectos.find((e) => e.tipo === "ROBAR_Y_SI_ES_TIPO") as
            | Extract<DescriptorEfecto, { tipo: "ROBAR_Y_SI_ES_TIPO" }>
            | undefined;

        let estadoDanio: "NORMAL" | "AUMENTADO" | "REDUCIDO" = "NORMAL";
        let estadoBloqueo: "NORMAL" | "AUMENTADO" | "REDUCIDO" = "NORMAL";
        let texto = descripcionBase;

        if (efectoDanio) {
            let base = efectoDanio.danioIgualABloqueo
                ? contextoExtra?.bloqueoLanzador ?? 0
                : efectoDanio.valor;

            if (contextoExtra?.reduccionDanioCombate && !efectoDanio.danioIgualABloqueo) {
                base = Math.max(0, base - contextoExtra.reduccionDanioCombate);
            }

            if (efectoDanio.danioExtraPorAtaqueEnMano && contextoExtra?.ataquesEnMano !== undefined) {
                base += contextoExtra.ataquesEnMano * efectoDanio.danioExtraPorAtaqueEnMano;
            }

            if (efectoDanio.esDaga) {
                base += this.leerEstado(estadosLanzador, "PRECISION_DAGAS");
            }

            const multFuerza = efectoDanio.multiplicadorFuerza ?? 1;
            const calculado =
                efectoDanio.fuente === "RELIQUIA"
                    ? base
                    : this.calcularDanioAtaque(
                          base,
                          estadosLanzador,
                          estadosObjetivoApuntado,
                          multFuerza
                      );

            const referenciaOriginal = efectoDanio.danioIgualABloqueo ? 0 : efectoDanio.valor;
            if (calculado > referenciaOriginal) estadoDanio = "AUMENTADO";
            else if (calculado < referenciaOriginal) estadoDanio = "REDUCIDO";

            const sufijo =
                calculado > referenciaOriginal ? "▲" : calculado < referenciaOriginal ? "▼" : "";
            texto = texto.replace(/\{D\}/g, `${calculado}${sufijo}`);

            if (
                efectoDanio.repeticionesDinamicas === "ATAQUES_JUGADOS_TURNO" &&
                contextoExtra?.ataquesJugadosTurno !== undefined
            ) {
                texto += ` (${contextoExtra.ataquesJugadosTurno} jugado${
                    contextoExtra.ataquesJugadosTurno === 1 ? "" : "s"
                })`;
            } else if (
                efectoDanio.repeticionesDinamicas === "HABILIDADES_EN_MANO" &&
                contextoExtra?.habilidadesEnMano !== undefined
            ) {
                texto += ` (${contextoExtra.habilidadesEnMano} en mano)`;
            }
        }

        const baseBloqueo = efectoBloqueo?.valor ?? efectoRobarBloqueo?.valorBloqueo;
        if (baseBloqueo !== undefined) {
            const calculado = this.calcularBloqueo(baseBloqueo, estadosLanzador);

            if (calculado > baseBloqueo) estadoBloqueo = "AUMENTADO";
            else if (calculado < baseBloqueo) estadoBloqueo = "REDUCIDO";

            const sufijo = calculado > baseBloqueo ? "▲" : calculado < baseBloqueo ? "▼" : "";
            texto = texto.replace(/\{B\}/g, `${calculado}${sufijo}`);
        }

        return { texto, estadoDanio, estadoBloqueo };
    }
}