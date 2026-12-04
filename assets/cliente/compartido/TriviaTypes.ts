import { AmbientacionId } from "./Enemigos";

export type CategoriaTriviaGlobal =
    | "QUIMICA"
    | "MATEMATICAS"
    | "FISICA"
    | "BIOLOGIA"
    | "HISTORIA"
    | "GEOGRAFIA"
    | "BANDERAS"
    | "ANIME"
    | "VIDEOJUEGOS"
    | "CULTURA_GENERAL"
    | "FUTBOL";

export type CategoriaTriviaMundo = AmbientacionId;

export type CategoriaTrivia = CategoriaTriviaGlobal | CategoriaTriviaMundo;

export type DificultadTrivia = "FACIL" | "NORMAL" | "DIFICIL";

export type TipoPreguntaTrivia = "OPCION_MULTIPLE" | "PROXIMIDAD";

export const CATEGORIAS_TRIVIA_GLOBALES: readonly CategoriaTriviaGlobal[] = [
    "QUIMICA",
    "MATEMATICAS",
    "FISICA",
    "BIOLOGIA",
    "HISTORIA",
    "GEOGRAFIA",
    "BANDERAS",
    "ANIME",
    "VIDEOJUEGOS",
    "CULTURA_GENERAL",
    "FUTBOL"
] as const;

export const CATEGORIAS_TRIVIA_MUNDO: readonly CategoriaTriviaMundo[] = [
    "BRAWL_STARS",
    "CLASH_ROYALE",
    "POKEMON"
] as const;

export const NOMBRES_CATEGORIA_TRIVIA: Record<CategoriaTrivia, string> = {
    QUIMICA: "Química",
    MATEMATICAS: "Matemáticas",
    FISICA: "Física",
    BIOLOGIA: "Biología",
    HISTORIA: "Historia",
    GEOGRAFIA: "Geografía",
    BANDERAS: "Banderas",
    ANIME: "Anime",
    VIDEOJUEGOS: "Videojuegos",
    CULTURA_GENERAL: "Cultura General",
    FUTBOL: "Fútbol",
    BRAWL_STARS: "Brawl Stars",
    CLASH_ROYALE: "Clash Royale",
    POKEMON: "Pokémon"
};

export const NOMBRES_DIFICULTAD_TRIVIA: Record<DificultadTrivia, string> = {
    FACIL: "Fácil",
    NORMAL: "Normal",
    DIFICIL: "Difícil"
};

export interface IPreguntaTriviaBase {
    id: string;
    tipo: TipoPreguntaTrivia;
    categoria: CategoriaTrivia;
    dificultad: DificultadTrivia;
    /** En categoría BANDERAS, el enunciado describe la bandera textualmente. */
    enunciado: string;
}

export interface IPreguntaOpcionMultiple extends IPreguntaTriviaBase {
    tipo: "OPCION_MULTIPLE";
    respuestaCorrecta: string;
    /** Preparado para 9 distractores por pregunta (hasta 10 opciones totales con la correcta). */
    opcionesIncorrectas: string[];
}

export interface IPreguntaProximidad extends IPreguntaTriviaBase {
    tipo: "PROXIMIDAD";
    respuestaCorrecta: number;
    /** Distancia a partir de la cual el porcentaje de precisión pasa a ser 0%. */
    margenTolerancia: number;
    unidad?: string;
}

export type IPreguntaTrivia = IPreguntaOpcionMultiple | IPreguntaProximidad;

/** Opción segura enviada al cliente (sin revelar si es correcta ni su posición original). */
export interface IOpcionTriviaCliente {
    id: string;
    texto: string;
}

export interface IPreguntaClienteOpcionMultiple {
    id: string;
    tipo: "OPCION_MULTIPLE";
    categoria: CategoriaTrivia;
    dificultad: DificultadTrivia;
    enunciado: string;
    opciones: IOpcionTriviaCliente[];
}

export interface IPreguntaClienteProximidad {
    id: string;
    tipo: "PROXIMIDAD";
    categoria: CategoriaTrivia;
    dificultad: DificultadTrivia;
    enunciado: string;
    unidad?: string;
}

export type IPreguntaCliente = IPreguntaClienteOpcionMultiple | IPreguntaClienteProximidad;

/** Datos revelados por el servidor recién al finalizar la fase de respuesta. */
export type IRevelacionPreguntaTrivia =
    | {
          preguntaId: string;
          tipo: "OPCION_MULTIPLE";
          opcionCorrectaId: string;
          respuestaCorrecta: string;
      }
    | {
          preguntaId: string;
          tipo: "PROXIMIDAD";
          respuestaCorrecta: number;
          margenTolerancia: number;
          unidad?: string;
      };

/**
 * Calcula el porcentaje entero de precisión (0 a 100) para una pregunta de proximidad numérica.
 * - Si la respuesta es exacta (distancia 0), devuelve 100.
 * - Si la distancia es >= margen (o el margen <= 0 o el número no es finito), devuelve 0.
 * - Entre medio, interpola linealmente y redondea al entero más cercano.
 */
export function calcularPorcentajeProximidad(
    respuestaJugador: number,
    correcta: number,
    margen: number
): number {
    if (!Number.isFinite(respuestaJugador) || !Number.isFinite(correcta)) {
        return 0;
    }

    const distancia = Math.abs(respuestaJugador - correcta);
    if (distancia === 0) {
        return 100;
    }

    if (!Number.isFinite(margen) || margen <= 0 || distancia >= margen) {
        return 0;
    }

    const porcentaje = Math.round((1 - distancia / margen) * 100);
    return Math.max(0, Math.min(100, porcentaje));
}
