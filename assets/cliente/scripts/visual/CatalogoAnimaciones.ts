export type NombreAnimacionBase = "idle" | "atacar" | "recibir_danio" | "morir";
// Permite autocompletado de las 4 animaciones base y sumar cualquier animación futura sin romper tipos
export type NombreAnimacion = NombreAnimacionBase | (string & {});

export interface ICoordFrame {
    fila: number; // 0 = fila superior
    col: number;  // 0 = columna izquierda
}

export interface IDefinicionAnimacion {
    /** Opción A (rango simple en una misma fila): */
    fila?: number;
    desdeCol?: number;
    hastaCol?: number;
    /** Opción B (lista libre de frames, ideal si cruza filas o reutiliza cuadros): */
    frames?: ICoordFrame[];
    /** Velocidad en cuadros por segundo (ej: 6 a 12 para pixel art) */
    fps: number;
    /** true para idle; false para atacar, recibir_danio, morir */
    loop?: boolean;
    /** Si es true (ej: morir), al terminar deja el último cuadro fijo en vez de volver a idle */
    mantenerUltimoFrame?: boolean;
}

export interface IConfigSpriteEntidad {
    /** Nombre del PNG dentro de resources/entidades/ (sin .png) */
    archivo: string;
    columnas: number;
    filas: number;
    /** Tamaño final en pantalla (en píxeles de UI) independiente de la resolución del PNG */
    tamano: { ancho: number; alto: number };
    /** true para espejar horizontalmente el sprite */
    voltearX?: boolean;
    /** Diccionario flexible de animaciones */
    animaciones: Partial<Record<NombreAnimacion, IDefinicionAnimacion>>;
}

export const PLACEHOLDER_ENTIDAD = {
    archivo: "placeholder",
    tamanoPorDefecto: { ancho: 120, alto: 120 }
};

/**
 * Catálogo central de spritesheets y tamaños.
 * Clave = PersonajeId ("SHELLY", "CROW") o enemigoId ("robot", "pekka", etc.).
 * Si un ID no está acá (o aún no tiene PNG), se muestra automáticamente `entidades/placeholder`.
 */
export const CATALOGO_ANIMACIONES_ENTIDADES: Record<string, IConfigSpriteEntidad> = {
    // ================= PERSONAJES =================
    SHELLY: {
        archivo: "shelly",
        columnas: 4,
        filas: 3,
        tamano: { ancho: 120, alto: 130 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 2, fps: 5, loop: true },
            atacar: { fila: 1, desdeCol: 0, hastaCol: 1, fps: 8, loop: false },
            recibir_danio: { fila: 2, desdeCol: 0, hastaCol: 0, fps: 4, loop: false },
            morir: { fila: 2, desdeCol: 0, hastaCol: 3, fps: 7, loop: false, mantenerUltimoFrame: true }
        }
    },
    CROW: {
        archivo: "crow",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 120, alto: 130 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 5, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false, mantenerUltimoFrame: true }
        }
    },
    ALLY: {
        archivo: "ally",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 120, alto: 130 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 5, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false, mantenerUltimoFrame: true }
        }
    },
    EDDY_FENDER: {
        archivo: "eddy_fender",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 120, alto: 130 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 5, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 8, loop: false, mantenerUltimoFrame: true }
        }
    },
    robot_pequeno: {
        archivo: "robot_pequeno",
        columnas: 7,
        filas: 3,
        tamano: { ancho: 95, alto: 95 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 3, fps: 6, loop: true },
            atacar: { fila: 1, desdeCol: 0, hastaCol: 3, fps: 10, loop: false },
            recibir_danio: { fila: 2, desdeCol: 0, hastaCol: 1, fps: 8, loop: false },
            morir: { fila: 2, desdeCol: 0, hastaCol: 6, fps: 9, loop: false, mantenerUltimoFrame: true }
        }
    },
    robot_puno: {
        archivo: "robot",
        columnas: 7,
        filas: 4,
        tamano: { ancho: 130, alto: 130 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 4, fps: 6, loop: true },
            atacar: { fila: 1, desdeCol: 0, hastaCol: 5, fps: 10, loop: false },
            recibir_danio: {
                frames: [
                    { fila: 2, col: 0 },
                    { fila: 2, col: 1 },
                    { fila: 2, col: 2 },
                    { fila: 2, col: 3 },
                    { fila: 2, col: 4 },
                    { fila: 2, col: 5 },

                    { fila: 2, col: 5 },
                    { fila: 2, col: 1 },
                    { fila: 2, col: 0 },
                ],
                fps: 11
            },
            morir: {
                frames: [
                    { fila: 2, col: 0 },
                    { fila: 2, col: 1 },
                    { fila: 2, col: 2 },
                    { fila: 2, col: 3 },
                    { fila: 2, col: 4 },
                    { fila: 2, col: 5 },
                    { fila: 3, col: 0 },
                    { fila: 3, col: 1 },
                    { fila: 3, col: 2 },
                    { fila: 3, col: 3 },
                    { fila: 3, col: 4 },
                    { fila: 3, col: 5 },
                    { fila: 3, col: 6 }
                ],
                fps: 11,
                loop: false,
                mantenerUltimoFrame: true
            }
        }
    },
    robot_pistola: {
        archivo: "robot_pistola",
        columnas: 5,
        filas: 3,
        tamano: { ancho: 95, alto: 95 },
        voltearX: false,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 2, fps: 6, loop: true },
            atacar: { fila: 1, desdeCol: 0, hastaCol: 3, fps: 10, loop: false },
            recibir_danio: { fila: 2, desdeCol: 0, hastaCol: 0, fps: 3, loop: false },
            morir: { fila: 2, desdeCol: 0, hastaCol: 4, fps: 9, loop: false, mantenerUltimoFrame: true }
        }
    },

    // Ejemplo de cómo definir tamaño distinto aunque todavía use placeholder o cuando sumes su sheet:
    // CROW: {
    //     archivo: "crow",
    //     columnas: 4,
    //     filas: 3,
    //     tamano: { ancho: 115, alto: 115 },
    //     animaciones: { ... }
    // },
    larry: {
        archivo: "larry",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 80, alto: 80 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    arqueras: {
        archivo: "arqueras",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 120, alto: 120 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    caballero: {
        archivo: "caballero",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 120, alto: 120 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    horno: {
        archivo: "horno",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 135, alto: 135 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },

    bruja: {
        archivo: "bruja",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 150, alto: 150 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },

    pekka: {
        archivo: "pekka",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 170, alto: 170 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },

    torchic: {
        archivo: "torchic",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 90, alto: 90 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    flareon: {
        archivo: "flareon",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 90, alto: 90 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    magikarp: {
        archivo: "magikarp",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 110, alto: 110 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    cinderace: {
        archivo: "cinderace",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 140, alto: 140 },
        voltearX: true,
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    charizard: {
        archivo: "charizard",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 175, alto: 175 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    robot_dorado: {
        archivo: "robot_dorado",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 145, alto: 145 },
        animaciones: {
            idle: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: true },
            atacar: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            recibir_danio: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false },
            morir: { fila: 0, desdeCol: 0, hastaCol: 0, fps: 6, loop: false, mantenerUltimoFrame: true }
        }
    },
    robot_jefe: {
        archivo: "robot_jefe",
        columnas: 1,
        filas: 1,
        tamano: { ancho: 165, alto: 165 },
        animaciones: {}
    }
};

/** Convierte una definición de animación (rango o lista libre) en coordenadas concretas */
export function expandirCoordsAnimacion(def: IDefinicionAnimacion): ICoordFrame[] {
    if (def.frames && def.frames.length > 0) {
        return def.frames;
    }

    const fila = def.fila ?? 0;
    const inicio = def.desdeCol ?? 0;
    const fin = def.hastaCol ?? inicio;
    const resultado: ICoordFrame[] = [];

    if (inicio <= fin) {
        for (let c = inicio; c <= fin; c++) resultado.push({ fila, col: c });
    } else {
        for (let c = inicio; c >= fin; c--) resultado.push({ fila, col: c });
    }
    return resultado;
}