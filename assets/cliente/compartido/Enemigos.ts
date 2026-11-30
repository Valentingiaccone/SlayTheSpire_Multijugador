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
    ESPACIO_MAXIMO_COMBATE: 10,
    ESPACIO_MINIMO_ENEMIGO_PRINCIPAL: 3,
    MAX_ENEMIGOS_SIMULTANEOS_EN_PANTALLA: 10,
    /** Cantidad de primeras filas (pisos) de cada mapa donde los enemigos tienen vida reducida */
    PISOS_INICIALES_REDUCCION_VIDA: 3,
    /** Porcentaje de reducción de vida para esos pisos iniciales (0.10 = -10%) */
    PORCENTAJE_REDUCCION_VIDA_INICIAL: 0.1
};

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
    espacio: number;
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
        espacio: 2,
        hpMin: 14,
        hpMax: 16,
        patron: [
            { tipo: "ATACAR", valorMin: 3, valorMax: 4 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 4,
                valorMax: 5,
                efecto: { estadoId: "DEBIL", objetivo: "TODOS_JUGADORES", valorMin: 1, valorMax: 1 }
            },
            { tipo: "ATACAR", valorMin: 6, valorMax: 7 }
        ]
    },
    robot: {
        id: "robot",
        nombre: "Robot",
        ambientacion: "BRAWL_STARS",
        categoria: "NORMAL",
        espacio: 4,
        hpMin: 41,
        hpMax: 46,
        patron: [
            { tipo: "ATACAR", valorMin: 3, valorMax: 3 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 3, valorMax: 3, bloqueoMin: 5, bloqueoMax: 6 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 3,
                valorMax: 3,
                efecto: { estadoId: "FUERZA", objetivo: "PROPIO", valorMin: 2, valorMax: 2 }
            },
            { tipo: "ATACAR", valorMin: 2, valorMax: 2, golpes: 2 }
        ]
    },
    robot_pistola: {
        id: "robot_pistola",
        nombre: "Robot pistola",
        ambientacion: "BRAWL_STARS",
        categoria: "NORMAL",
        espacio: 4,
        hpMin: 30,
        hpMax: 34,
        patron: [
            { tipo: "ATACAR", valorMin: 3, valorMax: 4 },
            { tipo: "ATACAR", valorMin: 5, valorMax: 6 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 3,
                valorMax: 3,
                efecto: {
                    estadoId: "VULNERABLE",
                    objetivo: "TODOS_JUGADORES",
                    valorMin: 1,
                    valorMax: 1
                }
            },
            { tipo: "ATACAR", valorMin: 8, valorMax: 9 }
        ]
    },
    cactus: {
        id: "cactus",
        nombre: "Cactus",
        ambientacion: "BRAWL_STARS",
        categoria: "NORMAL",
        espacio: 4,
        hpMin: 31,
        hpMax: 34,
        patron: [
            { tipo: "GANAR_ESPINAS", valorMin: 1, valorMax: 1 },
            { tipo: "GANAR_ESPINAS", valorMin: 1, valorMax: 1 },
            { tipo: "GANAR_ESPINAS", valorMin: 1, valorMax: 2 },
            { tipo: "ATACAR", valorMin: 6, valorMax: 6 }
        ]
    },
    robot_dorado: {
        id: "robot_dorado",
        nombre: "👹 Robot dorado",
        ambientacion: "BRAWL_STARS",
        categoria: "ELITE",
        espacio: 7,
        hpMin: 96,
        hpMax: 102,
        patron: [
            { tipo: "ATACAR", valorMin: 7, valorMax: 8 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 5, valorMax: 5, bloqueoMin: 10, bloqueoMax: 12 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 6,
                valorMax: 7,
                efecto: { estadoId: "FUERZA", objetivo: "PROPIO", valorMin: 2, valorMax: 2 }
            },
            { tipo: "ATACAR", valorMin: 5, valorMax: 5, golpes: 2 }
        ]
    },
    robot_jefe: {
        id: "robot_jefe",
        nombre: "💀 Robot jefe",
        ambientacion: "BRAWL_STARS",
        categoria: "JEFE",
        espacio: 10,
        hpMin: 150,
        hpMax: 160,
        estadosIniciales: { HERIR: 1 },
        patron: [
            { tipo: "BLOQUEAR", valorMin: 11, valorMax: 13 },
            { tipo: "ATACAR", valorMin: 14, valorMax: 15 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 9, valorMax: 10, bloqueoMin: 13, bloqueoMax: 14 },
            { tipo: "ATACAR", valorMin: 4, valorMax: 5, golpes: 2 },
            { tipo: "ATACAR", valorMin: 13, valorMax: 14 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 9, valorMax: 9, bloqueoMin: 12, bloqueoMax: 14 },
            {
                tipo: "EFECTO",
                efecto: { estadoId: "HERIR", objetivo: "PROPIO", valorMin: 1, valorMax: 1 }
            }
        ]
    },

    // =========================================================================
    // MUNDO 2: CLASH ROYALE
    // =========================================================================
    larry: {
        id: "larry",
        nombre: "Larry",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 1,
        hpMin: 3,
        hpMax: 5,
        patron: [
            { tipo: "ATACAR", valorMin: 1, valorMax: 2 },
            { tipo: "GANAR_FUERZA", valorMin: 1, valorMax: 2 }
        ]
    },
    espiritu_fuego: {
        id: "espiritu_fuego",
        nombre: "Espíritu de fuego",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 1,
        hpMin: 2,
        hpMax: 4,
        patron: [
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "AGREGAR_CARTA_JUGADORES",
                    cartaId: "maldicion_quemadura",
                    destino: "DESCARTE",
                    cantidad: 1
                }
            },
            { tipo: "ATACAR", valorMin: 1, valorMax: 2 }
        ]
    },
    espiritu_hielo: {
        id: "espiritu_hielo",
        nombre: "Espíritu de hielo",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 1,
        hpMin: 1,
        hpMax: 3,
        patron: [
            { tipo: "APLICAR_VULNERABLE", valorMin: 1, valorMax: 1 },
            { tipo: "APLICAR_DEBIL", valorMin: 1, valorMax: 1 }
        ]
    },
    espiritu_electrico: {
        id: "espiritu_electrico",
        nombre: "Espíritu eléctrico",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 1,
        hpMin: 1,
        hpMax: 3,
        patron: [
            { tipo: "ATACAR", valorMin: 1, valorMax: 1 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "AGOTAR_DESCARTE_AZAR_JUGADORES",
                    cantidad: 1
                }
            }
        ]
    },
    espiritu_sanador: {
        id: "espiritu_sanador",
        nombre: "Espíritu sanador",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 1,
        hpMin: 2,
        hpMax: 4,
        patron: [
            { tipo: "CURAR_ALIADOS", valorMin: 2, valorMax: 4 }
        ]
    },
    arqueras: {
        id: "arqueras",
        nombre: "Arqueras",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 3,
        hpMin: 23,
        hpMax: 26,
        estadosIniciales: { ENFURECER: 1 },
        patron: [
            { tipo: "ATACAR", valorMin: 3, valorMax: 4 },
            { tipo: "ATACAR", valorMin: 4, valorMax: 5 }
        ]
    },
    caballero: {
        id: "caballero",
        nombre: "Caballero",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 4,
        hpMin: 32,
        hpMax: 36,
        estadosIniciales: { ESCUDO_COMPARTIDO: 3 },
        patron: [
            { tipo: "ATACAR", valorMin: 3, valorMax: 3 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 3, valorMax: 4, bloqueoMin: 3, bloqueoMax: 3 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 5, valorMax: 6, bloqueoMin: 3, bloqueoMax: 3 }
        ]
    },
    horno: {
        id: "horno",
        nombre: "Horno",
        ambientacion: "CLASH_ROYALE",
        categoria: "NORMAL",
        espacio: 5,
        hpMin: 44,
        hpMax: 48,
        patron: [
            { tipo: "INVOCAR", valorMin: 1, valorMax: 2, invocarEnemigoId: "espiritu_fuego" },
            { tipo: "INVOCAR", valorMin: 1, valorMax: 2, invocarEnemigoId: "espiritu_hielo" },
            { tipo: "INVOCAR", valorMin: 1, valorMax: 2, invocarEnemigoId: "espiritu_sanador" },
            { tipo: "INVOCAR", valorMin: 1, valorMax: 2, invocarEnemigoId: "espiritu_electrico" },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 7, valorMax: 8, bloqueoMin: 7, bloqueoMax: 8 }
        ]
    },
    bruja: {
        id: "bruja",
        nombre: "👹 Bruja",
        ambientacion: "CLASH_ROYALE",
        categoria: "ELITE",
        espacio: 6,
        hpMin: 75,
        hpMax: 85,
        estadosIniciales: { INVOCAR_LARRY_AL_DANIO: 1 },
        patron: [
            { tipo: "INVOCAR", valorMin: 2, valorMax: 3, invocarEnemigoId: "larry" },
            { tipo: "ATACAR", valorMin: 3, valorMax: 3, golpes: 2 },
            { tipo: "BLOQUEAR", valorMin: 15, valorMax: 15 },
            { tipo: "INVOCAR", valorMin: 4, valorMax: 5, invocarEnemigoId: "larry" },
            { tipo: "GANAR_FUERZA", valorMin: 2, valorMax: 2 },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 5, valorMax: 5 }
        ]
    },
    pekka: {
        id: "pekka",
        nombre: "💀 P.E.K.K.A",
        ambientacion: "CLASH_ROYALE",
        categoria: "JEFE",
        espacio: 10,
        hpMin: 250,
        hpMax: 265,
        estadosIniciales: { CAPARAZON: { valor: 3, escalarPorJugadores: true } },
        patron: [
            { tipo: "BLOQUEAR", valorMin: 14, valorMax: 16 },
            { tipo: "GANAR_FUERZA", valorMin: 4, valorMax: 6 },
            { tipo: "BLOQUEAR", valorMin: 14, valorMax: 16 },
            { tipo: "ATACAR", valorMin: 20, valorMax: 20 }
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
        espacio: 4,
        hpMin: 30,
        hpMax: 34,
        estadosIniciales: { VUELO: { valor: 4, escalarPorJugadores: true } },
        patron: [
            { tipo: "ATACAR", valorMin: 3, valorMax: 4 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 1,
                    valorMax: 2
                }
            },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 5, valorMax: 5, bloqueoMin: 6, bloqueoMax: 6 }
        ]
    },
    flareon: {
        id: "flareon",
        nombre: "Flareon",
        ambientacion: "POKEMON",
        categoria: "NORMAL",
        espacio: 6,
        hpMin: 36,
        hpMax: 40,
        estadosIniciales: { QUEMAR: 1 },
        patron: [
            { tipo: "ATACAR", valorMin: 1, valorMax: 1, golpes: 2 },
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
            { tipo: "ATACAR", valorMin: 3, valorMax: 4 }
        ]
    },
    magikarp: {
        id: "magikarp",
        nombre: "Magikarp",
        ambientacion: "POKEMON",
        categoria: "NORMAL",
        espacio: 5,
        hpMin: 29,
        hpMax: 33,
        estadosIniciales: { BLINDAJE: 7 },
        patron: [
            { tipo: "BLOQUEAR", valorMin: 3, valorMax: 5 },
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
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 7,
                valorMax: 7,
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 1,
                    valorMax: 1
                }
            }
        ]
    },
    cinderace: {
        id: "cinderace",
        nombre: "👹 Cinderace",
        ambientacion: "POKEMON",
        categoria: "ELITE",
        espacio: 10,
        hpMin: 78,
        hpMax: 84,
        patron: [
            { tipo: "ATACAR", valorMin: 13, valorMax: 13 }
        ]
    },
    charizard: {
        id: "charizard",
        nombre: "💀 Charizard",
        ambientacion: "POKEMON",
        categoria: "JEFE",
        espacio: 10,
        hpMin: 180,
        hpMax: 190,
        patron: [
            {
                tipo: "EFECTO",
                efectos: [
                    {
                        tipo: "AGREGAR_CARTA_JUGADORES",
                        cartaId: "maldicion_quemadura",
                        destino: "PILA_ROBO",
                        cantidad: 4
                    },
                    {
                        tipo: "AGREGAR_CARTA_JUGADORES",
                        cartaId: "maldicion_quemadura",
                        destino: "DESCARTE",
                        cantidad: 4
                    }
                ]
            },
            { tipo: "ATACAR", valorMin: 3, valorMax: 3, golpes: 4 },
            {
                tipo: "EFECTO",
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "FUERZA",
                    objetivo: "PROPIO",
                    valorMin: 2,
                    valorMax: 2
                }
            },
            { tipo: "ATACAR_Y_BLOQUEAR", valorMin: 11, valorMax: 13, bloqueoMin: 14, bloqueoMax: 16 },
            {
                tipo: "ATACAR_Y_EFECTO",
                valorMin: 7,
                valorMax: 8,
                efecto: {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "VULNERABLE",
                    objetivo: "TODOS_JUGADORES",
                    valorMin: 4,
                    valorMax: 4
                }
            }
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
 * Genera un encuentro llenando hasta 10 de espacio con enemigos de la ambientación actual.
 * - COMBATE: garantiza mínimo 1 enemigo de espacio >= 3 y rellena el espacio restante con enemigos normales.
 * - ELITE: solo usa enemigos de categoría ELITE de esa ambientación (sin rellenar con normales).
 * - JEFE: coloca al jefe de esa ambientación.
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

    if (poolMundo.length === 0) return ["robot"];

    let espacioRestante = CONFIG_ENEMIGOS.ESPACIO_MAXIMO_COMBATE;
    const resultado: string[] = [];

    if (tipoCombate === "COMBATE") {
        // 1. Asegurar al menos un enemigo de espacio >= 3
        const principales = poolMundo.filter(
            (e) =>
                e.espacio >= CONFIG_ENEMIGOS.ESPACIO_MINIMO_ENEMIGO_PRINCIPAL &&
                e.espacio <= espacioRestante
        );

        if (principales.length > 0) {
            const primero = principales[Math.floor(Math.random() * principales.length)];
            resultado.push(primero.id);
            espacioRestante -= primero.espacio;
        }

        // 2. Rellenar el espacio restante aleatoriamente con enemigos normales que quepan
        while (
            espacioRestante > 0 &&
            resultado.length < CONFIG_ENEMIGOS.MAX_ENEMIGOS_SIMULTANEOS_EN_PANTALLA
        ) {
            const candidatos = poolMundo.filter((e) => e.espacio <= espacioRestante);
            if (candidatos.length === 0) break;

            const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
            resultado.push(elegido.id);
            espacioRestante -= elegido.espacio;
        }

        return resultado;
    }

    // ELITE o JEFE: rellenar únicamente con candidatos de su propia categoría sin repetir el mismo élite
    const usados = new Set<string>();
    while (espacioRestante > 0) {
        const candidatos = poolMundo.filter(
            (e) => e.espacio <= espacioRestante && !usados.has(e.id)
        );
        if (candidatos.length === 0) break;

        const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
        resultado.push(elegido.id);
        usados.add(elegido.id);
        espacioRestante -= elegido.espacio;
    }

    if (resultado.length === 0) {
        const fallback = poolMundo[Math.floor(Math.random() * poolMundo.length)];
        resultado.push(fallback.id);
    }

    return resultado;
}