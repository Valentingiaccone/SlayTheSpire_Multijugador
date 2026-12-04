import { EstadoId } from "./CondicionesYEfectos";

export type AmbientacionId = "BRAWL_STARS" | "CLASH_ROYALE" | "POKEMON";
export type CategoriaEnemigo = "NORMAL" | "ELITE" | "JEFE";

export type TipoIntencion =
    | "ATACAR"
    | "BLOQUEAR"
    | "ATACAR_Y_BLOQUEAR"
    | "ATACAR_Y_EFECTO"
    | "EFECTO"
    | "ESTUNEADO"
    | "GANAR_FUERZA"
    | "GANAR_ESPINAS"
    | "APLICAR_VULNERABLE"
    | "APLICAR_DEBIL"
    | "CURAR_ALIADOS"
    | "INVOCAR";

export type ObjetivoEfectoEnemigo = "PROPIO" | "TODOS_ENEMIGOS" | "TODOS_JUGADORES";
export type DestinoCartaEnemigo = "PILA_ROBO" | "DESCARTE" | "MANO_O_DESCARTE";

export type ValorEstadoInicialEnemigo =
    | number
    | {
          valor: number;
          escalarPorJugadores?: boolean;
      };

export type IEfectoIntencionPatron =
    | {
          tipo?: "APLICAR_ESTADO";
          estadoId: EstadoId;
          objetivo: ObjetivoEfectoEnemigo;
          valorMin: number;
          valorMax: number;
      }
    | {
          tipo: "AGREGAR_CARTA_JUGADORES";
          cartaId: string;
          destino: DestinoCartaEnemigo;
          cantidad: number;
      }
    | {
          tipo: "AGOTAR_DESCARTE_AZAR_JUGADORES";
          cantidad: number;
      };

export type IEfectoIntencionResuelto =
    | {
          tipo: "APLICAR_ESTADO";
          estadoId: EstadoId;
          objetivo: ObjetivoEfectoEnemigo;
          valor: number;
      }
    | {
          tipo: "AGREGAR_CARTA_JUGADORES";
          cartaId: string;
          destino: DestinoCartaEnemigo;
          cantidad: number;
      }
    | {
          tipo: "AGOTAR_DESCARTE_AZAR_JUGADORES";
          cantidad: number;
      };

export const NOMBRES_AMBIENTACION: Record<AmbientacionId, string> = {
    BRAWL_STARS: "Brawl Stars",
    CLASH_ROYALE: "Clash Royale",
    POKEMON: "Pokémon"
};

export const TODAS_LAS_AMBIENTACIONES: AmbientacionId[] = [
    "BRAWL_STARS",
    "CLASH_ROYALE",
    "POKEMON"
];

// ================= VARIABLES DE BALANCEO =================
export const CONFIG_ENEMIGOS = {
    MAX_ENEMIGOS_SIMULTANEOS_EN_PANTALLA: 1,
    /** Cantidad de primeras filas (pisos) de cada mapa donde los enemigos tienen vida reducida */
    PISOS_INICIALES_REDUCCION_VIDA: 3,
    /** Porcentaje de reducción de vida para esos pisos iniciales (0.10 = -10%) */
    PORCENTAJE_REDUCCION_VIDA_INICIAL: 0.1
};

export function esIntencionDeAtaque(tipo: TipoIntencion): boolean {
    return tipo === "ATACAR" || tipo === "ATACAR_Y_BLOQUEAR" || tipo === "ATACAR_Y_EFECTO";
}

export interface IConfigEscaladoMapa {
    porcentajeVidaExtra: number;
    aumentoMinimoVida: number;
    porcentajeAccionExtra: number;
    aumentoMinimoAccion: number;
}

/**
 * Escalado por número de mapa (1, 2 y 3).
 * Todos los aumentos redondean hacia abajo (Math.floor) respetando el aumento mínimo.
 */
export const ESCALADO_ENEMIGOS_POR_MAPA: Record<number, IConfigEscaladoMapa> = {
    1: {
        porcentajeVidaExtra: 0,
        aumentoMinimoVida: 0,
        porcentajeAccionExtra: 0,
        aumentoMinimoAccion: 0
    },
    2: {
        porcentajeVidaExtra: 0.70, // +70% vida
        aumentoMinimoVida: 2,
        porcentajeAccionExtra: 0.5, // +50% daño, bloqueo, fuerza, espinas y curación
        aumentoMinimoAccion: 2
    },
    3: {
        porcentajeVidaExtra: 1.50, // +150% vida
        aumentoMinimoVida: 4,
        porcentajeAccionExtra: 1, // +100% daño, bloqueo, fuerza, espinas y curación
        aumentoMinimoAccion: 4
    }
};

export interface IIntencionPatron {
    tipo: TipoIntencion;
    valorMin?: number;
    valorMax?: number;
    /** Bloqueo independiente para ATACAR_Y_BLOQUEAR (si se omite, usa valorMin/valorMax) */
    bloqueoMin?: number;
    bloqueoMax?: number;
    golpes?: number; // Para ataques multi-golpe (ej: 2x2 -> valorMin: 2, valorMax: 2, golpes: 2)
    invocarEnemigoId?: string; // ID del enemigo a invocar cuando tipo === "INVOCAR"
    /** Efecto oculto asociado a ATACAR_Y_EFECTO o EFECTO */
    efecto?: IEfectoIntencionPatron;
    /** Lista de efectos ocultos asociados a ATACAR_Y_EFECTO o EFECTO */
    efectos?: IEfectoIntencionPatron[];
}

export interface IEnemigoInfo {
    id: string;
    nombre: string;
    ambientacion: AmbientacionId;
    categoria: CategoriaEnemigo;
    hpMin: number;
    hpMax: number;
    /** Estados pasivos con los que el enemigo inicia el combate */
    estadosIniciales?: Partial<Record<EstadoId, ValorEstadoInicialEnemigo>>;
    patron: IIntencionPatron[];
}

export interface IIntencionResuelta {
    tipo: TipoIntencion;
    valor: number;
    bloqueo: number;
    golpes: number;
    invocarEnemigoId: string;
    efectos: IEfectoIntencionResuelto[];
}

export const ENEMIGOS_INFO: Record<string, IEnemigoInfo> = {
    // =========================================================================
    // MUNDO 1: BRAWL STARS
    // =========================================================================
    robot_pequeno: {
        id: "robot_pequeno",
        nombre: "Robot pequeño",
        ambientacion: "BRAWL_STARS",
        categoria: "NORMAL",
        hpMin: 100,
        hpMax: 100,
        patron: [
            { tipo: "ATACAR", valorMin: 7, valorMax: 9 },
            { tipo: "ATACAR", valorMin: 9, valorMax: 11 },
            { tipo: "ATACAR", valorMin: 11, valorMax: 13 }
        ]
    },
    robot_pistola: {
        id: "robot_pistola",
        nombre: "Robot pistola",
        ambientacion: "BRAWL_STARS",
        categoria: "NORMAL",
        hpMin: 150,
        hpMax: 150,
        estadosIniciales: { PRECISION: 20 },
        patron: [
            { tipo: "ATACAR", valorMin: 6, valorMax: 7 },
            { tipo: "ATACAR", valorMin: 10, valorMax: 12 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "PRECISION",
                    objetivo: "PROPIO",
                    valorMin: 5,
                    valorMax: 5
                }
            },
            { tipo: "ATACAR", valorMin: 14, valorMax: 15 }
        ]
    },
    robot_puno: {
        id: "robot_puno",
        nombre: "Robot puño",
        ambientacion: "BRAWL_STARS",
        categoria: "NORMAL",
        hpMin: 200,
        hpMax: 200,
        patron: [
            { tipo: "ATACAR", valorMin: 4, valorMax: 5 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 3,
                    valorMax: 3
                }
            },
            { tipo: "ATACAR", valorMin: 2, valorMax: 2, golpes: 2 },
            { tipo: "ATACAR", valorMin: 4, valorMax: 5 }
        ]
    },
    robot_dorado: {
        id: "robot_dorado",
        nombre: "👹 Robot dorado",
        ambientacion: "BRAWL_STARS",
        categoria: "ELITE",
        hpMin: 110,
        hpMax: 120,
        patron: [
            { tipo: "ATACAR", valorMin: 8, valorMax: 10 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 6,
                valorMax: 8,
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 2,
                    valorMax: 2
                }
            },
            { tipo: "BLOQUEAR", valorMin: 10, valorMax: 12 },
            { tipo: "ATACAR", valorMin: 3, valorMax: 3, golpes: 2 }
        ]
    },
    robot_jefe: {
        id: "robot_jefe",
        nombre: "💀 Robot jefe",
        ambientacion: "BRAWL_STARS",
        categoria: "JEFE",
        hpMin: 140,
        hpMax: 150,
        patron: [
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "OPCIONES_EXTRA",
                    objetivo: "PROPIO",
                    valorMin: 1,
                    valorMax: 1
                }
            },
            { tipo: "ATACAR", valorMin: 10, valorMax: 14 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 10,
                valorMax: 14,
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 3,
                    valorMax: 3
                }
            }
        ]
    },

    // =========================================================================
    // MUNDO 2: CLASH ROYALE
    // =========================================================================
    arqueras: {
        id: "arqueras",
        nombre: "Arqueras",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        hpMin: 55,
        hpMax: 65,
        estadosIniciales: { PRECISION: 33 },
        patron: [
            { tipo: "ATACAR", valorMin: 4, valorMax: 6 },
            { tipo: "ATACAR", valorMin: 5, valorMax: 7 },
            { tipo: "ATACAR", valorMin: 6, valorMax: 8 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "PRECISION",
                    objetivo: "PROPIO",
                    valorMin: 7,
                    valorMax: 7
                }
            }
        ]
    },
    caballero: {
        id: "caballero",
        nombre: "Caballero",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        hpMin: 30,
        hpMax: 40,
        patron: [
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 5, valorMax: 6, bloqueoMin: 7, bloqueoMax: 8 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 6, valorMax: 7, bloqueoMin: 9, bloqueoMax: 10 },
            { tipo: "BLOQUEAR", valorMin: 9, valorMax: 10 }
        ]
    },
    horno: {
        id: "horno",
        nombre: "Horno",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        hpMin: 50,
        hpMax: 60,
        patron: [
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 4,
                valorMax: 6,
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "MANO_DE_FUEGO",
                    objetivo: "TODOS_JUGADORES",
                    valorMin: 2,
                    valorMax: 2
                }
            },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 7, valorMax: 9, bloqueoMin: 7, bloqueoMax: 8 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 10,
                valorMax: 11,
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "MANO_DE_FUEGO",
                    objetivo: "TODOS_JUGADORES",
                    valorMin: 3,
                    valorMax: 3
                }
            }
        ]
    },
    bruja: {
        id: "bruja",
        nombre: "👹 Bruja",
        ambientacion: "CLASH_ROYALE",
        categoria: "ELITE",
        hpMin: 90,
        hpMax: 100,
        estadosIniciales: { FURIA: 1 },
        patron: [
            { tipo: "ATACAR", valorMin: 10, valorMax: 10 },
            { tipo: "ATACAR", valorMin: 2, valorMax: 2, golpes: 2 },
            { tipo: "ATACAR", valorMin: 2, valorMax: 2, golpes: 4 },
            { tipo: "ATACAR", valorMin: 1, valorMax: 1, golpes: 6 }
        ]
    },
    pekka: {
        id: "pekka",
        nombre: "💀 P.E.K.K.A",
        ambientacion: "CLASH_ROYALE",
        categoria: "JEFE",
        hpMin: 130,
        hpMax: 140,
        estadosIniciales: { OPCIONES_EXTRA: 2 },
        patron: [
            { tipo: "BLOQUEAR", valorMin: 10, valorMax: 12 },
            { tipo: "BLOQUEAR", valorMin: 13, valorMax: 14 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 4,
                    valorMax: 4
                }
            },
            { tipo: "ATACAR", valorMin: 24, valorMax: 24 }
        ]
    },

    // =========================================================================
    // MUNDO 3: POKÉMON
    // =========================================================================
    torchic: {
        id: "torchic",
        nombre: "Torchic",
        ambientacion: "POKEMON",
        categoria: "NORMAL",
        hpMin: 10,
        hpMax: 20,
        estadosIniciales: {
            RESBALADIZO: { valor: 6, escalarPorJugadores: true }
        },
        patron: [
            { tipo: "ATACAR", valorMin: 4, valorMax: 6 },
            { tipo: "ATACAR", valorMin: 4, valorMax: 6 },
            { tipo: "ATACAR", valorMin: 8, valorMax: 10 }
        ]
    },
    flareon: {
        id: "flareon",
        nombre: "Flareon",
        ambientacion: "POKEMON",
        categoria: "NORMAL",
        hpMin: 50,
        hpMax: 60,
        estadosIniciales: { QUEMAR: 2 },
        patron: [
            { tipo: "ATACAR", valorMin: 4, valorMax: 6 },
            { tipo: "ATACAR", valorMin: 2, valorMax: 2, golpes: 2 },
            { tipo: "ATACAR", valorMin: 1, valorMax: 1, golpes: 4 },
            { tipo: "ATACAR", valorMin: 8, valorMax: 10 }
        ]
    },
    magikarp: {
        id: "magikarp",
        nombre: "Magikarp",
        ambientacion: "POKEMON",
        categoria: "NORMAL",
        hpMin: 20,
        hpMax: 30,
        estadosIniciales: {
            BLINDAJE: { valor: 12, escalarPorJugadores: true }
        },
        patron: [
            { tipo: "ATACAR", valorMin: 5, valorMax: 5 },
            { tipo: "ATACAR", valorMin: 7, valorMax: 7 },
            { tipo: "ATACAR", valorMin: 9, valorMax: 9 }
        ]
    },
    cinderace: {
        id: "cinderace",
        nombre: "👹 Cinderace",
        ambientacion: "POKEMON",
        categoria: "ELITE",
        hpMin: 95,
        hpMax: 105,
        patron: [{ tipo: "ATACAR", valorMin: 15, valorMax: 15 }]
    },
    charizard: {
        id: "charizard",
        nombre: "💀 Charizard",
        ambientacion: "POKEMON",
        categoria: "JEFE",
        hpMin: 120,
        hpMax: 130,
        estadosIniciales: { QUEMAR: 4 },
        patron: [
            { tipo: "ATACAR", valorMin: 12, valorMax: 12 },
            { tipo: "ATACAR", valorMin: 4, valorMax: 4, golpes: 3 },
            { tipo: "ATACAR", valorMin: 3, valorMax: 3, golpes: 4 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 1,
                    valorMax: 1
                }
            },
            { tipo: "BLOQUEAR", valorMin: 7, valorMax: 10 }
        ]
    }
};

/** Sortea un entero aleatorio entre min y max (ambos inclusive) */
export function sortearRangoEntero(min: number, max: number): number {
    if (max <= min) return min;
    return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * Aplica el escalado de vida del mapa actual (redondeando hacia abajo y respetando el mínimo)
 * y la reducción de vida en las primeras filas de cada mapa según CONFIG_ENEMIGOS.
 */
export function escalarVidaEnemigo(
    hpBase: number,
    numeroMapa: number,
    pisoActual?: number
): number {
    const cfg = ESCALADO_ENEMIGOS_POR_MAPA[numeroMapa];
    let hp = hpBase;

    if (cfg && (cfg.porcentajeVidaExtra > 0 || cfg.aumentoMinimoVida > 0)) {
        const aumento = Math.max(cfg.aumentoMinimoVida, Math.floor(hpBase * cfg.porcentajeVidaExtra));
        hp = hpBase + aumento;
    }

    if (
        pisoActual !== undefined &&
        pisoActual >= 1 &&
        pisoActual <= CONFIG_ENEMIGOS.PISOS_INICIALES_REDUCCION_VIDA &&
        CONFIG_ENEMIGOS.PORCENTAJE_REDUCCION_VIDA_INICIAL > 0
    ) {
        const factor = Math.max(0, 1 - CONFIG_ENEMIGOS.PORCENTAJE_REDUCCION_VIDA_INICIAL);
        hp = Math.max(1, Math.floor(hp * factor));
    }

    return hp;
}

/** Aplica el escalado de acción (daño por golpe, bloqueo, fuerza, espinas, curación) según el mapa */
export function escalarAccionEnemigo(valorBase: number, tipo: TipoIntencion, numeroMapa: number): number {
    const escalaEsteTipo =
        tipo === "ATACAR" ||
        tipo === "BLOQUEAR" ||
        tipo === "ATACAR_Y_BLOQUEAR" ||
        tipo === "ATACAR_Y_EFECTO" ||
        tipo === "GANAR_FUERZA" ||
        tipo === "GANAR_ESPINAS" ||
        tipo === "CURAR_ALIADOS";

    if (!escalaEsteTipo) return valorBase;

    const cfg = ESCALADO_ENEMIGOS_POR_MAPA[numeroMapa];
    if (!cfg || (cfg.porcentajeAccionExtra <= 0 && cfg.aumentoMinimoAccion <= 0)) {
        return valorBase;
    }
    const aumento = Math.max(cfg.aumentoMinimoAccion, Math.floor(valorBase * cfg.porcentajeAccionExtra));
    return valorBase + aumento;
}

/** Aplica el escalado por mapa a efectos de estado dentro de ATACAR_Y_EFECTO / EFECTO */
export function escalarEstadoEfectoEnemigo(
    valorBase: number,
    estadoId: EstadoId,
    numeroMapa: number
): number {
    if (estadoId === "FUERZA") {
        return escalarAccionEnemigo(valorBase, "GANAR_FUERZA", numeroMapa);
    }
    if (estadoId === "ESPINAS") {
        return escalarAccionEnemigo(valorBase, "GANAR_ESPINAS", numeroMapa);
    }
    return valorBase;
}

/** Resuelve el paso del patrón sorteando el rango interno y aplicando el escalado del mapa */
export function resolverIntencionPatron(
    info: IEnemigoInfo,
    indicePatron: number,
    numeroMapa: number
): IIntencionResuelta {
    const paso = info.patron[indicePatron % info.patron.length];
    const valorMin = paso.valorMin ?? 0;
    const valorMax = paso.valorMax ?? valorMin;
    const valorSorteado = sortearRangoEntero(valorMin, valorMax);
    const valorFinal = escalarAccionEnemigo(valorSorteado, paso.tipo, numeroMapa);

    let bloqueoFinal = 0;
    if (paso.tipo === "ATACAR_Y_BLOQUEAR") {
        const bMin = paso.bloqueoMin ?? valorMin;
        const bMax = paso.bloqueoMax ?? (paso.bloqueoMin !== undefined ? bMin : valorMax);
        const bloqueoSorteado = sortearRangoEntero(bMin, bMax);
        bloqueoFinal = escalarAccionEnemigo(bloqueoSorteado, "BLOQUEAR", numeroMapa);
    }

    const efectosPatron: IEfectoIntencionPatron[] = [];
    if (paso.efecto) efectosPatron.push(paso.efecto);
    if (paso.efectos) efectosPatron.push(...paso.efectos);

    const efectosResueltos: IEfectoIntencionResuelto[] = efectosPatron.map((ef) => {
        if (ef.tipo === "AGREGAR_CARTA_JUGADORES") {
            return {
                tipo: "AGREGAR_CARTA_JUGADORES",
                cartaId: ef.cartaId,
                destino: ef.destino,
                cantidad: ef.cantidad
            };
        }
        if (ef.tipo === "AGOTAR_DESCARTE_AZAR_JUGADORES") {
            return {
                tipo: "AGOTAR_DESCARTE_AZAR_JUGADORES",
                cantidad: ef.cantidad
            };
        }
        const efSorteado = sortearRangoEntero(ef.valorMin, ef.valorMax);
        return {
            tipo: "APLICAR_ESTADO",
            estadoId: ef.estadoId,
            objetivo: ef.objetivo,
            valor: escalarEstadoEfectoEnemigo(efSorteado, ef.estadoId, numeroMapa)
        };
    });

    return {
        tipo: paso.tipo,
        valor: valorFinal,
        bloqueo: bloqueoFinal,
        golpes: Math.max(1, paso.golpes || 1),
        invocarEnemigoId: paso.invocarEnemigoId || "",
        efectos: efectosResueltos
    };
}

/**
 * Genera un encuentro de 1 solo enemigo de la ambientación actual (regla de enemigo único por combate).
 * - COMBATE: elige 1 enemigo NORMAL.
 * - ELITE: elige 1 enemigo de categoría ELITE.
 * - JEFE: elige al jefe de esa ambientación.
 */
export function obtenerEncuentroAleatorio(
    tipoCombate: "COMBATE" | "ELITE" | "JEFE",
    ambientacion: AmbientacionId = "BRAWL_STARS"
): string[] {
    const categoriaBuscada: CategoriaEnemigo =
        tipoCombate === "JEFE" ? "JEFE" : tipoCombate === "ELITE" ? "ELITE" : "NORMAL";

    const poolMundo = Object.values(ENEMIGOS_INFO).filter(
        (e) => e.ambientacion === ambientacion && e.categoria === categoriaBuscada
    );

    if (poolMundo.length === 0) return ["robot_puno"];

    const elegido = poolMundo[Math.floor(Math.random() * poolMundo.length)];
    return [elegido.id];
}