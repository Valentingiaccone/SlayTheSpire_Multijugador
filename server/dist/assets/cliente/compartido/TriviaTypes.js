"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NOMBRES_DIFICULTAD_TRIVIA = exports.NOMBRES_CATEGORIA_TRIVIA = exports.CATEGORIAS_TRIVIA_MUNDO = exports.CATEGORIAS_TRIVIA_GLOBALES = void 0;
exports.calcularPorcentajeProximidad = calcularPorcentajeProximidad;
exports.CATEGORIAS_TRIVIA_GLOBALES = [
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
];
exports.CATEGORIAS_TRIVIA_MUNDO = [
    "BRAWL_STARS",
    "CLASH_ROYALE",
    "POKEMON"
];
exports.NOMBRES_CATEGORIA_TRIVIA = {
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
exports.NOMBRES_DIFICULTAD_TRIVIA = {
    FACIL: "Fácil",
    NORMAL: "Normal",
    DIFICIL: "Difícil"
};
/**
 * Calcula el porcentaje entero de precisión (0 a 100) para una pregunta de proximidad numérica.
 * - Si la respuesta es exacta (distancia 0), devuelve 100.
 * - Si la distancia es >= margen (o el margen <= 0 o el número no es finito), devuelve 0.
 * - Entre medio, interpola linealmente y redondea al entero más cercano.
 */
function calcularPorcentajeProximidad(respuestaJugador, correcta, margen) {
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
