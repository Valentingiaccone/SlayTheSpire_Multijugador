import { CARTAS_COMBATE } from "./AlmacenCartas/CartasCombate";
import { CARTAS_VENENO } from "./AlmacenCartas/CartasVeneno";
import { CARTAS_LADRON } from "./AlmacenCartas/CartasLadron";
import { CARTAS_ASESINO } from "./AlmacenCartas/CartasAsesino";
import { CARTAS_MALDICION } from "./AlmacenCartas/CartasMaldicion";
import { ClaseId, PersonajeId, PERSONAJES_INFO } from "./GameTypes";
import {
    DescriptorEfecto,
    EncantamientoId,
    EstadoId,
    IEfecto,
    TipoEfecto,
    TipoObjetivo
} from "./CondicionesYEfectos";

export type { EstadoId, IEfecto, TipoEfecto, TipoObjetivo, DescriptorEfecto, EncantamientoId };
export type TipoCartaId = "ATAQUE" | "HABILIDAD" | "PODER" | "MALDICION";
export type CalidadCarta = "BASICA" | "COMUN" | "EPICA" | "LEGENDARIA" | "MALDICION";
export type ContextoGeneracionCartas = "COMBATE" | "ELITE" | "JEFE" | "TIENDA" | "EVENTO";
export type MomentoJuegoCarta = "FASE_CARTAS" | "EN_PREGUNTA_DEFENSA" | "CUALQUIERA";

export interface IMejoraCartaConfig {
    nombre?: string;
    costo?: number;
    costoOro?: number;
    agotar?: boolean;
    innato?: boolean;
    minimoOtrasCartasEnMano?: number;
    descripcion: string;
    efectos: DescriptorEfecto[];
    efectosAlDescartar?: DescriptorEfecto[];
}

export interface ICartaData {
    id: string;
    nombre: string;
    costo: number;
    esCostoX?: boolean;
    costoOro?: number;
    reduccionCostoPorHpPerdido?: boolean;
    reduccionCostoPorDescarteTurno?: boolean;
    requiereManoSoloAtaques?: boolean;
    requierePilaRoboVacia?: boolean;
    reduccionDanioAlJugar?: number;
    minimoOtrasCartasEnMano?: number;
    descripcion: string;
    sprite: string;
    clase: ClaseId;
    calidad?: CalidadCarta;
    tipo: TipoCartaId;
    /** En qué subfase de combate puede jugarse la carta. Default: "FASE_CARTAS" */
    momentoJuego?: MomentoJuegoCarta;
    /** Si es true, pertenece al mazo inicial y nunca aparece en recompensas ni tienda */
    esInicial?: boolean;
    enPoolRecompensa: boolean;
    /** Para maldiciones: si es false, no puede aparecer en eventos aleatorios (solo combates). Default: true */
    enPoolEventos?: boolean;
    precioTienda?: number;
    objetivoSeleccion?: "ENEMIGO" | "ALIADO";
    soloMultijugador?: boolean;
    agotar?: boolean;
    injugable?: boolean;
    eterea?: boolean;
    eterno?: boolean;
    innato?: boolean;
    duplicarAlRobar?: boolean;
    esDaga?: boolean;
    efectos: DescriptorEfecto[];
    efectosFinTurnoEnMano?: DescriptorEfecto[];
    efectosAlDescartar?: DescriptorEfecto[];
    mejora?: IMejoraCartaConfig;
    esMejorada?: boolean;
    idMejora?: string;
    idBase?: string;
}

export interface IInstanciaCartaParseada {
    cartaIdBase: string;
    encantamiento?: EncantamientoId;
    gratisEsteTurno: boolean;
    gratisHastaJugar: boolean;
    reduccionDanioCombate: number;
}

const PRECIOS_POR_CALIDAD: Record<CalidadCarta, number> = {
    BASICA: 45,
    COMUN: 55,
    EPICA: 95,
    LEGENDARIA: 150,
    MALDICION: 0
};

const TODAS_LAS_CARTAS_BASE: ICartaData[] = [
    ...CARTAS_COMBATE,
    ...CARTAS_VENENO,
    ...CARTAS_LADRON,
    ...CARTAS_ASESINO,
    ...CARTAS_MALDICION
];

export const CATALOGO_CARTAS: Record<string, ICartaData> = {};

for (const base of TODAS_LAS_CARTAS_BASE) {
    if (CATALOGO_CARTAS[base.id]) {
        console.error(`[Cartas] ¡ID duplicado detectado!: "${base.id}"`);
    }

    const esInicial = Boolean(base.esInicial);
    const enPoolRecompensaFinal = esInicial ? false : base.enPoolRecompensa;

    const calidadFinal: CalidadCarta =
        base.calidad ||
        (base.tipo === "MALDICION"
            ? "MALDICION"
            : enPoolRecompensaFinal
            ? "COMUN"
            : "BASICA");

    const precioBase = base.precioTienda ?? PRECIOS_POR_CALIDAD[calidadFinal];
    const esSoloMulti = Boolean(base.soloMultijugador || base.objetivoSeleccion === "ALIADO");

    const tieneMejora = Boolean(base.mejora);
    const idMejorada = tieneMejora ? `${base.id}+` : undefined;

    const cartaNormal: ICartaData = {
        ...base,
        esInicial,
        enPoolRecompensa: enPoolRecompensaFinal,
        calidad: calidadFinal,
        soloMultijugador: esSoloMulti,
        precioTienda: precioBase,
        esMejorada: false,
        idMejora: idMejorada,
        idBase: base.id
    };

    CATALOGO_CARTAS[cartaNormal.id] = cartaNormal;

    if (base.mejora && idMejorada) {
        const cartaMejorada: ICartaData = {
            ...base,
            id: idMejorada,
            nombre: base.mejora.nombre || `${base.nombre}+`,
            costo: base.mejora.costo ?? base.costo,
            costoOro: base.mejora.costoOro ?? base.costoOro,
            agotar: base.mejora.agotar ?? base.agotar,
            innato: base.mejora.innato ?? base.innato,
            minimoOtrasCartasEnMano:
                base.mejora.minimoOtrasCartasEnMano ?? base.minimoOtrasCartasEnMano,
            descripcion: base.mejora.descripcion,
            efectos: base.mejora.efectos,
            efectosAlDescartar: base.mejora.efectosAlDescartar ?? base.efectosAlDescartar,
            esInicial,
            calidad: calidadFinal,
            soloMultijugador: esSoloMulti,
            enPoolRecompensa: false,
            precioTienda: Math.floor(precioBase * 1.4),
            esMejorada: true,
            idMejora: undefined,
            idBase: base.id,
            mejora: undefined
        };
        CATALOGO_CARTAS[cartaMejorada.id] = cartaMejorada;
    }
}

export function parsearCartaInstancia(rawId: string): IInstanciaCartaParseada {
    if (!rawId) {
        return {
            cartaIdBase: "",
            gratisEsteTurno: false,
            gratisHastaJugar: false,
            reduccionDanioCombate: 0
        };
    }
    let texto = rawId;
    let gratisEsteTurno = false;
    let gratisHastaJugar = false;
    let reduccionDanioCombate = 0;

    let cambio = true;
    while (cambio) {
        cambio = false;
        if (texto.endsWith("~0")) {
            gratisEsteTurno = true;
            texto = texto.slice(0, -2);
            cambio = true;
        } else if (texto.endsWith("~P")) {
            gratisHastaJugar = true;
            texto = texto.slice(0, -2);
            cambio = true;
        } else {
            const matchDanio = /~D(\d+)$/.exec(texto);
            if (matchDanio) {
                reduccionDanioCombate = parseInt(matchDanio[1], 10) || 0;
                texto = texto.slice(0, -matchDanio[0].length);
                cambio = true;
            }
        }
    }

    const idxArroba = texto.indexOf("@");
    if (idxArroba !== -1) {
        return {
            cartaIdBase: texto.slice(0, idxArroba),
            encantamiento: texto.slice(idxArroba + 1) as EncantamientoId,
            gratisEsteTurno,
            gratisHastaJugar,
            reduccionDanioCombate
        };
    }

    return { cartaIdBase: texto, gratisEsteTurno, gratisHastaJugar, reduccionDanioCombate };
}

export function construirIdInstanciaCarta(
    cartaIdBase: string,
    encantamiento?: EncantamientoId,
    gratisEsteTurno: boolean = false,
    gratisHastaJugar: boolean = false,
    reduccionDanioCombate: number = 0
): string {
    let res = cartaIdBase;
    if (encantamiento) res += `@${encantamiento}`;
    if (reduccionDanioCombate > 0) res += `~D${Math.floor(reduccionDanioCombate)}`;
    if (gratisHastaJugar) res += "~P";
    if (gratisEsteTurno) res += "~0";
    return res;
}

export function obtenerDataCarta(rawId: string): ICartaData | undefined {
    const { cartaIdBase } = parsearCartaInstancia(rawId);
    return CATALOGO_CARTAS[cartaIdBase];
}

export function obtenerEncantamientoCarta(rawId: string): EncantamientoId | undefined {
    return parsearCartaInstancia(rawId).encantamiento;
}

export function esCartaGratisEsteTurno(rawId: string): boolean {
    return parsearCartaInstancia(rawId).gratisEsteTurno;
}

export function esCartaGratisHastaJugar(rawId: string): boolean {
    return parsearCartaInstancia(rawId).gratisHastaJugar;
}

export function obtenerReduccionDanioCombateCarta(rawId: string): number {
    return parsearCartaInstancia(rawId).reduccionDanioCombate;
}

export function incrementarReduccionDanioCarta(rawId: string, delta: number): string {
    const parsed = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(
        parsed.cartaIdBase,
        parsed.encantamiento,
        parsed.gratisEsteTurno,
        parsed.gratisHastaJugar,
        Math.max(0, parsed.reduccionDanioCombate + delta)
    );
}

/** Limpia marcadores que expiran al terminar el turno (~0), preservando ~P, ~D y encantamientos */
export function limpiarMarcadoresTemporalesCarta(rawId: string): string {
    const { cartaIdBase, encantamiento, gratisHastaJugar, reduccionDanioCombate } =
        parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(
        cartaIdBase,
        encantamiento,
        false,
        gratisHastaJugar,
        reduccionDanioCombate
    );
}

/** Limpia marcadores temporales de costo (~0 y ~P) al jugarse la carta, preservando ~D y encantamientos */
export function limpiarTodosMarcadoresTemporalesCarta(rawId: string): string {
    const { cartaIdBase, encantamiento, reduccionDanioCombate } = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(cartaIdBase, encantamiento, false, false, reduccionDanioCombate);
}

export function marcarCartaGratisEsteTurno(rawId: string): string {
    const { cartaIdBase, encantamiento, gratisHastaJugar, reduccionDanioCombate } =
        parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(
        cartaIdBase,
        encantamiento,
        true,
        gratisHastaJugar,
        reduccionDanioCombate
    );
}

export function marcarCartaGratisHastaJugar(rawId: string): string {
    const { cartaIdBase, encantamiento, gratisEsteTurno, reduccionDanioCombate } =
        parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(
        cartaIdBase,
        encantamiento,
        gratisEsteTurno,
        true,
        reduccionDanioCombate
    );
}

export function puedeEncantarseCarta(rawId: string): boolean {
    const parsed = parsearCartaInstancia(rawId);
    return Boolean(CATALOGO_CARTAS[parsed.cartaIdBase] && !parsed.encantamiento);
}

export function aplicarEncantamientoCarta(rawId: string, encantamiento: EncantamientoId): string {
    const parsed = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(
        parsed.cartaIdBase,
        encantamiento,
        parsed.gratisEsteTurno,
        parsed.gratisHastaJugar,
        parsed.reduccionDanioCombate
    );
}

export function puedeMejorarseCarta(rawId: string): boolean {
    const data = obtenerDataCarta(rawId);
    return Boolean(data && !data.esMejorada && data.idMejora && CATALOGO_CARTAS[data.idMejora]);
}

export function obtenerCartaMejorada(rawId: string): ICartaData | undefined {
    const data = obtenerDataCarta(rawId);
    if (!data || !data.idMejora) return undefined;
    return CATALOGO_CARTAS[data.idMejora];
}

export function obtenerIdCartaMejoradaPreservandoExtras(rawId: string): string | undefined {
    const parsed = parsearCartaInstancia(rawId);
    const mejorada = obtenerCartaMejorada(rawId);
    if (!mejorada) return undefined;
    return construirIdInstanciaCarta(
        mejorada.id,
        parsed.encantamiento,
        parsed.gratisEsteTurno,
        parsed.gratisHastaJugar,
        parsed.reduccionDanioCombate
    );
}

export function obtenerPrecioCarta(rawId: string): number {
    const data = obtenerDataCarta(rawId);
    if (!data) return 55;
    return data.precioTienda ?? PRECIOS_POR_CALIDAD[data.calidad || "COMUN"];
}

export function obtenerMazoInicial(personajeId: string): string[] {
    const info = PERSONAJES_INFO[personajeId as PersonajeId];
    return info ? [...info.mazoInicial] : [];
}

export function obtenerMaldicionAleatoria(): string {
    const elegibles = CARTAS_MALDICION.filter((c) => c.enPoolEventos !== false);
    if (elegibles.length === 0) return "maldicion_herida";
    const idx = Math.floor(Math.random() * elegibles.length);
    return elegibles[idx].id;
}

export function obtenerPoderAleatorio(
    personajeId: PersonajeId,
    cantidadJugadores: number = 2
): string | undefined {
    const infoPersonaje = PERSONAJES_INFO[personajeId];
    const clasesPermitidas: string[] = infoPersonaje ? [...infoPersonaje.clases] : [];
    const esJuegoSolitario = cantidadJugadores <= 1;

    let candidatas = Object.values(CATALOGO_CARTAS).filter(
        (c) =>
            c.tipo === "PODER" &&
            !c.esMejorada &&
            c.enPoolRecompensa &&
            clasesPermitidas.includes(c.clase) &&
            (!esJuegoSolitario || !c.soloMultijugador)
    );

    if (candidatas.length === 0) {
        candidatas = Object.values(CATALOGO_CARTAS).filter(
            (c) =>
                c.tipo === "PODER" &&
                !c.esMejorada &&
                c.enPoolRecompensa &&
                (!esJuegoSolitario || !c.soloMultijugador)
        );
    }

    if (candidatas.length === 0) return undefined;
    return candidatas[Math.floor(Math.random() * candidatas.length)].id;
}

export function generarCartaPorCalidad(
    personajeId: PersonajeId,
    calidad: CalidadCarta,
    cantidadJugadores: number = 2
): string | undefined {
    const infoPersonaje = PERSONAJES_INFO[personajeId];
    const clasesPermitidas: string[] = infoPersonaje ? [...infoPersonaje.clases] : ["combate"];
    const esJuegoSolitario = cantidadJugadores <= 1;

    let candidatas = Object.values(CATALOGO_CARTAS).filter(
        (c) =>
            c.enPoolRecompensa &&
            !c.esInicial &&
            !c.esMejorada &&
            c.calidad === calidad &&
            clasesPermitidas.includes(c.clase) &&
            (!esJuegoSolitario || !c.soloMultijugador)
    );

    if (candidatas.length === 0) {
        candidatas = Object.values(CATALOGO_CARTAS).filter(
            (c) => c.enPoolRecompensa && !c.esInicial && !c.esMejorada && c.calidad === calidad
        );
    }

    if (candidatas.length === 0) return undefined;
    return candidatas[Math.floor(Math.random() * candidatas.length)].id;
}

function sortearCalidadPorContexto(contexto: ContextoGeneracionCartas): CalidadCarta {
    if (contexto === "JEFE") {
        return "LEGENDARIA";
    }

    const tirada = Math.random() * 100;

    if (contexto === "TIENDA") {
        if (tirada < 5) return "LEGENDARIA";
        if (tirada < 25) return "EPICA";
        return "COMUN";
    }

    if (contexto === "ELITE") {
        if (tirada < 12) return "LEGENDARIA";
        if (tirada < 45) return "EPICA";
        return "COMUN";
    }

    if (tirada < 3) return "LEGENDARIA";
    if (tirada < 23) return "EPICA";
    return "COMUN";
}

export function generarOpcionesRecompensa(
    personajeId: PersonajeId,
    cantidad = 3,
    contexto: ContextoGeneracionCartas = "COMBATE",
    cantidadJugadores: number = 2
): string[] {
    const infoPersonaje = PERSONAJES_INFO[personajeId];
    const clasesPermitidas: string[] = infoPersonaje ? [...infoPersonaje.clases] : ["combate"];
    const esJuegoSolitario = cantidadJugadores <= 1;

    let candidatasValidas = Object.values(CATALOGO_CARTAS).filter((carta) => {
        if (!carta.enPoolRecompensa || carta.esInicial || carta.esMejorada || carta.tipo === "MALDICION") {
            return false;
        }
        if (!clasesPermitidas.includes(carta.clase)) return false;
        if (esJuegoSolitario && carta.soloMultijugador) return false;
        return true;
    });

    if (candidatasValidas.length === 0) {
        candidatasValidas = Object.values(CATALOGO_CARTAS).filter(
            (carta) =>
                carta.enPoolRecompensa &&
                !carta.esInicial &&
                !carta.esMejorada &&
                carta.tipo !== "MALDICION" &&
                (!esJuegoSolitario || !carta.soloMultijugador)
        );
    }

    if (candidatasValidas.length === 0) return [];

    const elegidas: string[] = [];
    const usadas = new Set<string>();

    for (let i = 0; i < cantidad; i++) {
        const calidadBuscada = sortearCalidadPorContexto(contexto);

        let poolCalidad = candidatasValidas.filter(
            (c) => c.calidad === calidadBuscada && !usadas.has(c.id)
        );

        if (poolCalidad.length === 0) {
            poolCalidad = candidatasValidas.filter((c) => !usadas.has(c.id));
        }

        if (poolCalidad.length === 0) {
            poolCalidad = candidatasValidas;
        }

        const idx = Math.floor(Math.random() * poolCalidad.length);
        const seleccionada = poolCalidad[idx];
        elegidas.push(seleccionada.id);
        usadas.add(seleccionada.id);
    }

    return elegidas;
}