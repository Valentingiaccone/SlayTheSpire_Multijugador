"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.triviaServiceDefault = exports.TriviaService = exports.JsonFileTriviaProvider = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Mapa_1 = require("../../../assets/cliente/compartido/Mapa");
const TriviaTypes_1 = require("../../../assets/cliente/compartido/TriviaTypes");
const SET_CATEGORIAS_VALIDAS = new Set([
    ...TriviaTypes_1.CATEGORIAS_TRIVIA_GLOBALES,
    ...TriviaTypes_1.CATEGORIAS_TRIVIA_MUNDO
]);
const SET_DIFICULTADES_VALIDAS = new Set(["FACIL", "NORMAL", "DIFICIL"]);
function esPreguntaOpcionMultipleValida(raw) {
    if (!raw || typeof raw !== "object")
        return false;
    const obj = raw;
    return (typeof obj.id === "string" &&
        obj.id.trim().length > 0 &&
        obj.tipo === "OPCION_MULTIPLE" &&
        typeof obj.categoria === "string" &&
        SET_CATEGORIAS_VALIDAS.has(obj.categoria) &&
        typeof obj.dificultad === "string" &&
        SET_DIFICULTADES_VALIDAS.has(obj.dificultad) &&
        typeof obj.enunciado === "string" &&
        obj.enunciado.trim().length > 0 &&
        typeof obj.respuestaCorrecta === "string" &&
        obj.respuestaCorrecta.trim().length > 0 &&
        Array.isArray(obj.opcionesIncorrectas) &&
        obj.opcionesIncorrectas.length > 0 &&
        obj.opcionesIncorrectas.every((o) => typeof o === "string" && o.trim().length > 0));
}
function esPreguntaProximidadValida(raw) {
    if (!raw || typeof raw !== "object")
        return false;
    const obj = raw;
    return (typeof obj.id === "string" &&
        obj.id.trim().length > 0 &&
        obj.tipo === "PROXIMIDAD" &&
        typeof obj.categoria === "string" &&
        SET_CATEGORIAS_VALIDAS.has(obj.categoria) &&
        typeof obj.dificultad === "string" &&
        SET_DIFICULTADES_VALIDAS.has(obj.dificultad) &&
        typeof obj.enunciado === "string" &&
        obj.enunciado.trim().length > 0 &&
        typeof obj.respuestaCorrecta === "number" &&
        Number.isFinite(obj.respuestaCorrecta) &&
        typeof obj.margenTolerancia === "number" &&
        Number.isFinite(obj.margenTolerancia) &&
        obj.margenTolerancia >= 0 &&
        (obj.unidad === undefined || typeof obj.unidad === "string"));
}
/**
 * Proveedor basado en archivos .json dentro de `server/src/data/trivia/`.
 * Escanea todos los .json de la carpeta automáticamente.
 */
class JsonFileTriviaProvider {
    constructor(directorioPersonalizado) {
        this.preguntasCargadas = [];
        this.directorioResuelto = this.resolverDirectorioTrivia(directorioPersonalizado);
        this.recargar();
    }
    obtenerDirectorio() {
        return this.directorioResuelto;
    }
    obtenerTodasLasPreguntas() {
        return this.preguntasCargadas;
    }
    recargar() {
        const resultado = [];
        const idsVistos = new Set();
        if (!fs.existsSync(this.directorioResuelto)) {
            console.warn(`[TriviaService] No se encontró la carpeta de datos de trivia en: ${this.directorioResuelto}`);
            this.preguntasCargadas = [];
            return;
        }
        const archivos = fs
            .readdirSync(this.directorioResuelto)
            .filter((nombre) => nombre.toLowerCase().endsWith(".json"))
            .sort((a, b) => a.localeCompare(b));
        for (const archivo of archivos) {
            const rutaCompleta = path.join(this.directorioResuelto, archivo);
            try {
                const contenido = fs.readFileSync(rutaCompleta, "utf-8");
                const parsed = JSON.parse(contenido);
                const listaRaw = Array.isArray(parsed)
                    ? parsed
                    : parsed &&
                        typeof parsed === "object" &&
                        Array.isArray(parsed.preguntas)
                        ? parsed.preguntas
                        : [];
                for (const item of listaRaw) {
                    if (esPreguntaOpcionMultipleValida(item) || esPreguntaProximidadValida(item)) {
                        if (idsVistos.has(item.id)) {
                            console.warn(`[TriviaService] ID duplicado ignorado ("${item.id}") en ${archivo}.`);
                            continue;
                        }
                        idsVistos.add(item.id);
                        resultado.push(item);
                    }
                    else {
                        console.warn(`[TriviaService] Pregunta con formato inválido ignorada en ${archivo}.`);
                    }
                }
            }
            catch (err) {
                console.error(`[TriviaService] Error leyendo ${archivo}:`, err);
            }
        }
        this.preguntasCargadas = resultado;
    }
    resolverDirectorioTrivia(personalizado) {
        if (personalizado)
            return path.resolve(personalizado);
        const candidatos = [
            // Ejecución directa con ts-node o si los JSON se copiaron a dist
            path.resolve(__dirname, "../data/trivia"),
            // Ejecución compilada desde server/dist/server/src/engine -> server/src/data/trivia
            path.resolve(__dirname, "../../../../src/data/trivia"),
            // Fallback por working directory (server/ o raíz del repo)
            path.resolve(process.cwd(), "src/data/trivia"),
            path.resolve(process.cwd(), "server/src/data/trivia")
        ];
        for (const dir of candidatos) {
            if (fs.existsSync(dir))
                return dir;
        }
        return candidatos[0];
    }
}
exports.JsonFileTriviaProvider = JsonFileTriviaProvider;
class TriviaService {
    constructor(provider) {
        this.historialPorSala = new Map();
        this.provider = provider || new JsonFileTriviaProvider();
    }
    reemplazarProvider(nuevoProvider) {
        this.provider = nuevoProvider;
    }
    obtenerTotalPreguntasCargadas() {
        return this.provider.obtenerTodasLasPreguntas().length;
    }
    /**
     * Calcula la dificultad según el avance proporcional dentro del mapa actual:
     * - Primer 33%: FACIL
     * - Siguiente 33%: NORMAL
     * - Último 33%: DIFICIL
     */
    calcularDificultadPorAvance(pisoActual, totalPisosMapa) {
        const totalSeguro = Math.max(1, Math.floor(totalPisosMapa));
        const pisoSeguro = Math.min(totalSeguro, Math.max(1, Math.floor(pisoActual)));
        if (pisoSeguro * 3 <= totalSeguro) {
            return "FACIL";
        }
        if (pisoSeguro * 3 <= totalSeguro * 2) {
            return "NORMAL";
        }
        return "DIFICIL";
    }
    calcularDificultadPorMapa(pisoActual, numeroMapa = 1) {
        const totalPisos = (0, Mapa_1.obtenerCantidadPisosMapa)(numeroMapa);
        return this.calcularDificultadPorAvance(pisoActual, totalPisos);
    }
    /** Devuelve todas las categorías globales más la categoría temática de la ambientación actual. */
    obtenerCategoriasPermitidas(ambientacion) {
        return [...TriviaTypes_1.CATEGORIAS_TRIVIA_GLOBALES, ambientacion];
    }
    obtenerHistorialSala(salaId) {
        return this.asegurarHistorialSala(salaId);
    }
    limpiarHistorialSala(salaId) {
        this.historialPorSala.delete(salaId);
    }
    obtenerPreguntaOpcionMultiple(salaId, params) {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);
        const elegida = this.seleccionarPreguntaDePool(salaId, "OPCION_MULTIPLE", dificultad, categoriasPermitidas);
        if (!elegida)
            return null;
        return this.prepararPreguntaOpcionMultiple(elegida, params.cantidadOpciones ?? 4);
    }
    obtenerPreguntaProximidad(salaId, params) {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);
        const elegida = this.seleccionarPreguntaDePool(salaId, "PROXIMIDAD", dificultad, categoriasPermitidas);
        if (!elegida)
            return null;
        return this.prepararPreguntaProximidad(elegida);
    }
    /**
     * Versión asíncrona preparada para proveedores futuros (ej. generación por IA).
     * Si el proveedor implementa `generarPreguntaDinamica` y no hay preguntas locales inéditas,
     * solicita una pregunta nueva antes de reciclar historial.
     */
    async obtenerPreguntaOpcionMultipleAsync(salaId, params) {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);
        const usados = this.asegurarHistorialSala(salaId);
        const disponiblesIneditas = this.filtrarPreguntas("OPCION_MULTIPLE", dificultad, categoriasPermitidas).filter((p) => !usados.has(p.id));
        if (disponiblesIneditas.length === 0 && this.provider.generarPreguntaDinamica) {
            const generada = await this.provider.generarPreguntaDinamica({
                tipo: "OPCION_MULTIPLE",
                dificultad,
                categoriasPermitidas,
                idsExcluidos: usados
            });
            if (generada && generada.tipo === "OPCION_MULTIPLE") {
                usados.add(generada.id);
                return this.prepararPreguntaOpcionMultiple(generada, params.cantidadOpciones ?? 4);
            }
        }
        return this.obtenerPreguntaOpcionMultiple(salaId, params);
    }
    async obtenerPreguntaProximidadAsync(salaId, params) {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);
        const usados = this.asegurarHistorialSala(salaId);
        const disponiblesIneditas = this.filtrarPreguntas("PROXIMIDAD", dificultad, categoriasPermitidas).filter((p) => !usados.has(p.id));
        if (disponiblesIneditas.length === 0 && this.provider.generarPreguntaDinamica) {
            const generada = await this.provider.generarPreguntaDinamica({
                tipo: "PROXIMIDAD",
                dificultad,
                categoriasPermitidas,
                idsExcluidos: usados
            });
            if (generada && generada.tipo === "PROXIMIDAD") {
                usados.add(generada.id);
                return this.prepararPreguntaProximidad(generada);
            }
        }
        return this.obtenerPreguntaProximidad(salaId, params);
    }
    static validarRespuestaOpcionMultiple(activa, opcionElegidaId) {
        return {
            esCorrecta: opcionElegidaId === activa.opcionCorrectaId,
            opcionCorrectaId: activa.opcionCorrectaId
        };
    }
    static validarRespuestaProximidad(activa, respuestaJugador) {
        const esValida = Number.isFinite(respuestaJugador);
        const distancia = esValida
            ? Math.abs(respuestaJugador - activa.respuestaCorrecta)
            : Number.POSITIVE_INFINITY;
        const porcentaje = (0, TriviaTypes_1.calcularPorcentajeProximidad)(respuestaJugador, activa.respuestaCorrecta, activa.margenTolerancia);
        return {
            porcentaje,
            distancia,
            esExacta: distancia === 0
        };
    }
    resolverDificultadParametros(params) {
        if (params.dificultad)
            return params.dificultad;
        const piso = params.pisoActual ?? 1;
        const totalPisos = params.totalPisosMapa ?? (0, Mapa_1.obtenerCantidadPisosMapa)(params.numeroMapa ?? 1);
        return this.calcularDificultadPorAvance(piso, totalPisos);
    }
    resolverCategoriasParametros(params) {
        const permitidas = this.obtenerCategoriasPermitidas(params.ambientacion);
        if (!params.categoriasEspecificas || params.categoriasEspecificas.length === 0) {
            return permitidas;
        }
        const setPermitidas = new Set(permitidas);
        const filtradas = params.categoriasEspecificas.filter((c) => setPermitidas.has(c));
        return filtradas.length > 0 ? filtradas : permitidas;
    }
    asegurarHistorialSala(salaId) {
        let historial = this.historialPorSala.get(salaId);
        if (!historial) {
            historial = new Set();
            this.historialPorSala.set(salaId, historial);
        }
        return historial;
    }
    filtrarPreguntas(tipo, dificultad, categoriasPermitidas) {
        const setCats = new Set(categoriasPermitidas);
        return this.provider
            .obtenerTodasLasPreguntas()
            .filter((p) => p.tipo === tipo &&
            setCats.has(p.categoria) &&
            (dificultad === null || p.dificultad === dificultad));
    }
    seleccionarPreguntaDePool(salaId, tipo, dificultad, categoriasPermitidas) {
        const usados = this.asegurarHistorialSala(salaId);
        let poolSubconjunto = this.filtrarPreguntas(tipo, dificultad, categoriasPermitidas);
        // Si no existe ninguna pregunta en JSON para esa dificultad/categoría, fallback a cualquier dificultad del mismo tipo y categorías permitidas
        if (poolSubconjunto.length === 0) {
            poolSubconjunto = this.filtrarPreguntas(tipo, null, categoriasPermitidas);
        }
        if (poolSubconjunto.length === 0) {
            return null;
        }
        let candidatas = poolSubconjunto.filter((p) => !usados.has(p.id));
        // Si se agotaron las preguntas inéditas de este subconjunto (tipo + dificultad),
        // reiniciamos el historial únicamente para los IDs de este subconjunto
        if (candidatas.length === 0) {
            for (const p of poolSubconjunto) {
                usados.delete(p.id);
            }
            candidatas = poolSubconjunto;
        }
        const elegida = candidatas[Math.floor(Math.random() * candidatas.length)];
        usados.add(elegida.id);
        return elegida;
    }
    prepararPreguntaOpcionMultiple(pregunta, cantidadOpciones) {
        const totalDeseado = Math.max(2, Math.floor(cantidadOpciones || 4));
        const cantDistractores = Math.min(totalDeseado - 1, pregunta.opcionesIncorrectas.length);
        const correctaNormalizada = pregunta.respuestaCorrecta.trim().toLowerCase();
        const distractoresUnicos = [];
        const vistos = new Set([correctaNormalizada]);
        for (const opt of pregunta.opcionesIncorrectas) {
            const norm = opt.trim().toLowerCase();
            if (!vistos.has(norm)) {
                vistos.add(norm);
                distractoresUnicos.push(opt);
            }
        }
        this.mezclarArray(distractoresUnicos);
        const distractoresElegidos = distractoresUnicos.slice(0, cantDistractores);
        const entradas = [
            { texto: pregunta.respuestaCorrecta, esCorrecta: true },
            ...distractoresElegidos.map((texto) => ({ texto, esCorrecta: false }))
        ];
        this.mezclarArray(entradas);
        let opcionCorrectaId = "opt_0";
        const opcionesCliente = entradas.map((entrada, idx) => {
            const id = `opt_${idx}`;
            if (entrada.esCorrecta) {
                opcionCorrectaId = id;
            }
            return { id, texto: entrada.texto };
        });
        const preguntaCliente = {
            id: pregunta.id,
            tipo: "OPCION_MULTIPLE",
            categoria: pregunta.categoria,
            dificultad: pregunta.dificultad,
            enunciado: pregunta.enunciado,
            opciones: opcionesCliente
        };
        return {
            tipo: "OPCION_MULTIPLE",
            preguntaCliente,
            opcionCorrectaId,
            respuestaCorrectaTexto: pregunta.respuestaCorrecta,
            revelacion: {
                preguntaId: pregunta.id,
                tipo: "OPCION_MULTIPLE",
                opcionCorrectaId,
                respuestaCorrecta: pregunta.respuestaCorrecta
            }
        };
    }
    prepararPreguntaProximidad(pregunta) {
        const preguntaCliente = {
            id: pregunta.id,
            tipo: "PROXIMIDAD",
            categoria: pregunta.categoria,
            dificultad: pregunta.dificultad,
            enunciado: pregunta.enunciado,
            unidad: pregunta.unidad
        };
        return {
            tipo: "PROXIMIDAD",
            preguntaCliente,
            respuestaCorrecta: pregunta.respuestaCorrecta,
            margenTolerancia: pregunta.margenTolerancia,
            revelacion: {
                preguntaId: pregunta.id,
                tipo: "PROXIMIDAD",
                respuestaCorrecta: pregunta.respuestaCorrecta,
                margenTolerancia: pregunta.margenTolerancia,
                unidad: pregunta.unidad
            }
        };
    }
    mezclarArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
}
exports.TriviaService = TriviaService;
exports.triviaServiceDefault = new TriviaService();
