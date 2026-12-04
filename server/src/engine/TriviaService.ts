import * as fs from "fs";
import * as path from "path";
import { AmbientacionId } from "../../../assets/cliente/compartido/Enemigos";
import { obtenerCantidadPisosMapa } from "../../../assets/cliente/compartido/Mapa";
import {
    calcularPorcentajeProximidad,
    CATEGORIAS_TRIVIA_GLOBALES,
    CATEGORIAS_TRIVIA_MUNDO,
    CategoriaTrivia,
    DificultadTrivia,
    IOpcionTriviaCliente,
    IPreguntaClienteOpcionMultiple,
    IPreguntaClienteProximidad,
    IPreguntaOpcionMultiple,
    IPreguntaProximidad,
    IPreguntaTrivia,
    IRevelacionPreguntaTrivia,
    TipoPreguntaTrivia
} from "../../../assets/cliente/compartido/TriviaTypes";

export interface IFiltroPreguntaTrivia {
    tipo: TipoPreguntaTrivia;
    dificultad: DificultadTrivia;
    categoriasPermitidas: CategoriaTrivia[];
    idsExcluidos?: ReadonlySet<string>;
}

/**
 * Contrato desacoplado de fuente de preguntas.
 * Permite reemplazar o complementar el banco local JSON con una BD o generación por IA.
 */
export interface ITriviaProvider {
    obtenerTodasLasPreguntas(): IPreguntaTrivia[];
    generarPreguntaDinamica?(filtro: IFiltroPreguntaTrivia): Promise<IPreguntaTrivia | null>;
}

export interface IParametrosSeleccionTrivia {
    ambientacion: AmbientacionId;
    /** Si se omite, se calcula automáticamente según pisoActual y totalPisosMapa/numeroMapa */
    dificultad?: DificultadTrivia;
    pisoActual?: number;
    totalPisosMapa?: number;
    numeroMapa?: number;
    /** Filtro adicional opcional (se intersecta con las categorías permitidas de la ambientación) */
    categoriasEspecificas?: CategoriaTrivia[];
}

export interface IParametrosOpcionMultiple extends IParametrosSeleccionTrivia {
    /** Cantidad total de opciones a mostrar (correcta + distractores). Default: 4 (hasta 10). */
    cantidadOpciones?: number;
}

export interface IPreguntaActivaOpcionMultiple {
    tipo: "OPCION_MULTIPLE";
    preguntaCliente: IPreguntaClienteOpcionMultiple;
    opcionCorrectaId: string;
    respuestaCorrectaTexto: string;
    revelacion: Extract<IRevelacionPreguntaTrivia, { tipo: "OPCION_MULTIPLE" }>;
}

export interface IPreguntaActivaProximidad {
    tipo: "PROXIMIDAD";
    preguntaCliente: IPreguntaClienteProximidad;
    respuestaCorrecta: number;
    margenTolerancia: number;
    revelacion: Extract<IRevelacionPreguntaTrivia, { tipo: "PROXIMIDAD" }>;
}

export type IPreguntaActivaServidor = IPreguntaActivaOpcionMultiple | IPreguntaActivaProximidad;

export interface IResultadoValidacionOpcionMultiple {
    esCorrecta: boolean;
    opcionCorrectaId: string;
}

export interface IResultadoValidacionProximidad {
    porcentaje: number;
    distancia: number;
    esExacta: boolean;
}

const SET_CATEGORIAS_VALIDAS = new Set<string>([
    ...CATEGORIAS_TRIVIA_GLOBALES,
    ...CATEGORIAS_TRIVIA_MUNDO
]);

const SET_DIFICULTADES_VALIDAS = new Set<string>(["FACIL", "NORMAL", "DIFICIL"]);

function esPreguntaOpcionMultipleValida(raw: unknown): raw is IPreguntaOpcionMultiple {
    if (!raw || typeof raw !== "object") return false;
    const obj = raw as Record<string, unknown>;
    return (
        typeof obj.id === "string" &&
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
        obj.opcionesIncorrectas.every((o) => typeof o === "string" && o.trim().length > 0)
    );
}

function esPreguntaProximidadValida(raw: unknown): raw is IPreguntaProximidad {
    if (!raw || typeof raw !== "object") return false;
    const obj = raw as Record<string, unknown>;
    return (
        typeof obj.id === "string" &&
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
        (obj.unidad === undefined || typeof obj.unidad === "string")
    );
}

/**
 * Proveedor basado en archivos .json dentro de `server/src/data/trivia/`.
 * Escanea todos los .json de la carpeta automáticamente.
 */
export class JsonFileTriviaProvider implements ITriviaProvider {
    private preguntasCargadas: IPreguntaTrivia[] = [];
    private directorioResuelto: string;

    constructor(directorioPersonalizado?: string) {
        this.directorioResuelto = this.resolverDirectorioTrivia(directorioPersonalizado);
        this.recargar();
    }

    public obtenerDirectorio(): string {
        return this.directorioResuelto;
    }

    public obtenerTodasLasPreguntas(): IPreguntaTrivia[] {
        return this.preguntasCargadas;
    }

    public recargar(): void {
        const resultado: IPreguntaTrivia[] = [];
        const idsVistos = new Set<string>();

        if (!fs.existsSync(this.directorioResuelto)) {
            console.warn(
                `[TriviaService] No se encontró la carpeta de datos de trivia en: ${this.directorioResuelto}`
            );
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
                const parsed = JSON.parse(contenido) as unknown;
                const listaRaw: unknown[] = Array.isArray(parsed)
                    ? parsed
                    : parsed &&
                      typeof parsed === "object" &&
                      Array.isArray((parsed as { preguntas?: unknown[] }).preguntas)
                    ? (parsed as { preguntas: unknown[] }).preguntas
                    : [];

                for (const item of listaRaw) {
                    if (esPreguntaOpcionMultipleValida(item) || esPreguntaProximidadValida(item)) {
                        if (idsVistos.has(item.id)) {
                            console.warn(
                                `[TriviaService] ID duplicado ignorado ("${item.id}") en ${archivo}.`
                            );
                            continue;
                        }
                        idsVistos.add(item.id);
                        resultado.push(item);
                    } else {
                        console.warn(
                            `[TriviaService] Pregunta con formato inválido ignorada en ${archivo}.`
                        );
                    }
                }
            } catch (err) {
                console.error(`[TriviaService] Error leyendo ${archivo}:`, err);
            }
        }

        this.preguntasCargadas = resultado;
    }

    private resolverDirectorioTrivia(personalizado?: string): string {
        if (personalizado) return path.resolve(personalizado);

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
            if (fs.existsSync(dir)) return dir;
        }
        return candidatos[0];
    }
}

export class TriviaService {
    private provider: ITriviaProvider;
    private historialPorSala: Map<string, Set<string>> = new Map();

    constructor(provider?: ITriviaProvider) {
        this.provider = provider || new JsonFileTriviaProvider();
    }

    public reemplazarProvider(nuevoProvider: ITriviaProvider): void {
        this.provider = nuevoProvider;
    }

    public obtenerTotalPreguntasCargadas(): number {
        return this.provider.obtenerTodasLasPreguntas().length;
    }

    /**
     * Calcula la dificultad según el avance proporcional dentro del mapa actual:
     * - Primer 33%: FACIL
     * - Siguiente 33%: NORMAL
     * - Último 33%: DIFICIL
     */
    public calcularDificultadPorAvance(
        pisoActual: number,
        totalPisosMapa: number
    ): DificultadTrivia {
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

    public calcularDificultadPorMapa(
        pisoActual: number,
        numeroMapa: number = 1
    ): DificultadTrivia {
        const totalPisos = obtenerCantidadPisosMapa(numeroMapa);
        return this.calcularDificultadPorAvance(pisoActual, totalPisos);
    }

    /** Devuelve todas las categorías globales más la categoría temática de la ambientación actual. */
    public obtenerCategoriasPermitidas(ambientacion: AmbientacionId): CategoriaTrivia[] {
        return [...CATEGORIAS_TRIVIA_GLOBALES, ambientacion];
    }

    public obtenerHistorialSala(salaId: string): ReadonlySet<string> {
        return this.asegurarHistorialSala(salaId);
    }

    public limpiarHistorialSala(salaId: string): void {
        this.historialPorSala.delete(salaId);
    }

    public obtenerPreguntaOpcionMultiple(
        salaId: string,
        params: IParametrosOpcionMultiple
    ): IPreguntaActivaOpcionMultiple | null {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);

        const elegida = this.seleccionarPreguntaDePool<IPreguntaOpcionMultiple>(
            salaId,
            "OPCION_MULTIPLE",
            dificultad,
            categoriasPermitidas
        );
        if (!elegida) return null;

        return this.prepararPreguntaOpcionMultiple(elegida, params.cantidadOpciones ?? 4);
    }

    public obtenerPreguntaProximidad(
        salaId: string,
        params: IParametrosSeleccionTrivia
    ): IPreguntaActivaProximidad | null {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);

        const elegida = this.seleccionarPreguntaDePool<IPreguntaProximidad>(
            salaId,
            "PROXIMIDAD",
            dificultad,
            categoriasPermitidas
        );
        if (!elegida) return null;

        return this.prepararPreguntaProximidad(elegida);
    }

    /**
     * Versión asíncrona preparada para proveedores futuros (ej. generación por IA).
     * Si el proveedor implementa `generarPreguntaDinamica` y no hay preguntas locales inéditas,
     * solicita una pregunta nueva antes de reciclar historial.
     */
    public async obtenerPreguntaOpcionMultipleAsync(
        salaId: string,
        params: IParametrosOpcionMultiple
    ): Promise<IPreguntaActivaOpcionMultiple | null> {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);
        const usados = this.asegurarHistorialSala(salaId);

        const disponiblesIneditas = this.filtrarPreguntas<IPreguntaOpcionMultiple>(
            "OPCION_MULTIPLE",
            dificultad,
            categoriasPermitidas
        ).filter((p) => !usados.has(p.id));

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

    public async obtenerPreguntaProximidadAsync(
        salaId: string,
        params: IParametrosSeleccionTrivia
    ): Promise<IPreguntaActivaProximidad | null> {
        const dificultad = this.resolverDificultadParametros(params);
        const categoriasPermitidas = this.resolverCategoriasParametros(params);
        const usados = this.asegurarHistorialSala(salaId);

        const disponiblesIneditas = this.filtrarPreguntas<IPreguntaProximidad>(
            "PROXIMIDAD",
            dificultad,
            categoriasPermitidas
        ).filter((p) => !usados.has(p.id));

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

    public static validarRespuestaOpcionMultiple(
        activa: IPreguntaActivaOpcionMultiple,
        opcionElegidaId: string
    ): IResultadoValidacionOpcionMultiple {
        return {
            esCorrecta: opcionElegidaId === activa.opcionCorrectaId,
            opcionCorrectaId: activa.opcionCorrectaId
        };
    }

    public static validarRespuestaProximidad(
        activa: IPreguntaActivaProximidad,
        respuestaJugador: number
    ): IResultadoValidacionProximidad {
        const esValida = Number.isFinite(respuestaJugador);
        const distancia = esValida
            ? Math.abs(respuestaJugador - activa.respuestaCorrecta)
            : Number.POSITIVE_INFINITY;
        const porcentaje = calcularPorcentajeProximidad(
            respuestaJugador,
            activa.respuestaCorrecta,
            activa.margenTolerancia
        );
        return {
            porcentaje,
            distancia,
            esExacta: distancia === 0
        };
    }

    private resolverDificultadParametros(params: IParametrosSeleccionTrivia): DificultadTrivia {
        if (params.dificultad) return params.dificultad;
        const piso = params.pisoActual ?? 1;
        const totalPisos =
            params.totalPisosMapa ?? obtenerCantidadPisosMapa(params.numeroMapa ?? 1);
        return this.calcularDificultadPorAvance(piso, totalPisos);
    }

    private resolverCategoriasParametros(params: IParametrosSeleccionTrivia): CategoriaTrivia[] {
        const permitidas = this.obtenerCategoriasPermitidas(params.ambientacion);
        if (!params.categoriasEspecificas || params.categoriasEspecificas.length === 0) {
            return permitidas;
        }
        const setPermitidas = new Set<CategoriaTrivia>(permitidas);
        const filtradas = params.categoriasEspecificas.filter((c) => setPermitidas.has(c));
        return filtradas.length > 0 ? filtradas : permitidas;
    }

    private asegurarHistorialSala(salaId: string): Set<string> {
        let historial = this.historialPorSala.get(salaId);
        if (!historial) {
            historial = new Set<string>();
            this.historialPorSala.set(salaId, historial);
        }
        return historial;
    }

    private filtrarPreguntas<T extends IPreguntaTrivia>(
        tipo: T["tipo"],
        dificultad: DificultadTrivia | null,
        categoriasPermitidas: CategoriaTrivia[]
    ): T[] {
        const setCats = new Set<CategoriaTrivia>(categoriasPermitidas);
        return this.provider
            .obtenerTodasLasPreguntas()
            .filter(
                (p): p is T =>
                    p.tipo === tipo &&
                    setCats.has(p.categoria) &&
                    (dificultad === null || p.dificultad === dificultad)
            );
    }

    private seleccionarPreguntaDePool<T extends IPreguntaTrivia>(
        salaId: string,
        tipo: T["tipo"],
        dificultad: DificultadTrivia,
        categoriasPermitidas: CategoriaTrivia[]
    ): T | null {
        const usados = this.asegurarHistorialSala(salaId);

        let poolSubconjunto = this.filtrarPreguntas<T>(tipo, dificultad, categoriasPermitidas);

        // Si no existe ninguna pregunta en JSON para esa dificultad/categoría, fallback a cualquier dificultad del mismo tipo y categorías permitidas
        if (poolSubconjunto.length === 0) {
            poolSubconjunto = this.filtrarPreguntas<T>(tipo, null, categoriasPermitidas);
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

    private prepararPreguntaOpcionMultiple(
        pregunta: IPreguntaOpcionMultiple,
        cantidadOpciones: number
    ): IPreguntaActivaOpcionMultiple {
        const totalDeseado = Math.max(2, Math.floor(cantidadOpciones || 4));
        const cantDistractores = Math.min(
            totalDeseado - 1,
            pregunta.opcionesIncorrectas.length
        );

        const correctaNormalizada = pregunta.respuestaCorrecta.trim().toLowerCase();
        const distractoresUnicos: string[] = [];
        const vistos = new Set<string>([correctaNormalizada]);

        for (const opt of pregunta.opcionesIncorrectas) {
            const norm = opt.trim().toLowerCase();
            if (!vistos.has(norm)) {
                vistos.add(norm);
                distractoresUnicos.push(opt);
            }
        }

        this.mezclarArray(distractoresUnicos);
        const distractoresElegidos = distractoresUnicos.slice(0, cantDistractores);

        const entradas: { texto: string; esCorrecta: boolean }[] = [
            { texto: pregunta.respuestaCorrecta, esCorrecta: true },
            ...distractoresElegidos.map((texto) => ({ texto, esCorrecta: false }))
        ];
        this.mezclarArray(entradas);

        let opcionCorrectaId = "opt_0";
        const opcionesCliente: IOpcionTriviaCliente[] = entradas.map((entrada, idx) => {
            const id = `opt_${idx}`;
            if (entrada.esCorrecta) {
                opcionCorrectaId = id;
            }
            return { id, texto: entrada.texto };
        });

        const preguntaCliente: IPreguntaClienteOpcionMultiple = {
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

    private prepararPreguntaProximidad(
        pregunta: IPreguntaProximidad
    ): IPreguntaActivaProximidad {
        const preguntaCliente: IPreguntaClienteProximidad = {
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

    private mezclarArray<T>(arr: T[]): void {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
}

export const triviaServiceDefault = new TriviaService();
