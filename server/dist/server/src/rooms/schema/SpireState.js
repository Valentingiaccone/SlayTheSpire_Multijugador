"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpireState = exports.PlayerState = exports.EnemyState = exports.MapNodeState = exports.TriviaCombateState = exports.ResultadoDefensaJugadorState = exports.ResultadoProximidadJugadorState = exports.OpcionDefensaState = void 0;
const schema_1 = require("@colyseus/schema");
const GameTypes_1 = require("../../../../assets/cliente/compartido/GameTypes");
class OpcionDefensaState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.id = "";
        this.texto = "";
        this.eliminada = false;
    }
}
exports.OpcionDefensaState = OpcionDefensaState;
__decorate([
    (0, schema_1.type)("string")
], OpcionDefensaState.prototype, "id", void 0);
__decorate([
    (0, schema_1.type)("string")
], OpcionDefensaState.prototype, "texto", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], OpcionDefensaState.prototype, "eliminada", void 0);
class ResultadoProximidadJugadorState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.sessionId = "";
        this.respondio = false;
        this.respuestaNumero = 0;
        this.porcentaje = 0;
        this.danioCalculado = 0;
    }
}
exports.ResultadoProximidadJugadorState = ResultadoProximidadJugadorState;
__decorate([
    (0, schema_1.type)("string")
], ResultadoProximidadJugadorState.prototype, "sessionId", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], ResultadoProximidadJugadorState.prototype, "respondio", void 0);
__decorate([
    (0, schema_1.type)("number")
], ResultadoProximidadJugadorState.prototype, "respuestaNumero", void 0);
__decorate([
    (0, schema_1.type)("number")
], ResultadoProximidadJugadorState.prototype, "porcentaje", void 0);
__decorate([
    (0, schema_1.type)("number")
], ResultadoProximidadJugadorState.prototype, "danioCalculado", void 0);
class ResultadoDefensaJugadorState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.sessionId = "";
        this.respondio = false;
        this.opcionElegidaId = "";
        this.acerto = false;
    }
}
exports.ResultadoDefensaJugadorState = ResultadoDefensaJugadorState;
__decorate([
    (0, schema_1.type)("string")
], ResultadoDefensaJugadorState.prototype, "sessionId", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], ResultadoDefensaJugadorState.prototype, "respondio", void 0);
__decorate([
    (0, schema_1.type)("string")
], ResultadoDefensaJugadorState.prototype, "opcionElegidaId", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], ResultadoDefensaJugadorState.prototype, "acerto", void 0);
class TriviaCombateState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.preguntaId = "";
        this.tipo = "";
        this.categoria = "";
        this.dificultad = "";
        this.enunciado = "";
        this.unidad = "";
        this.opciones = new schema_1.ArraySchema();
        this.revelada = false;
        this.respuestaCorrectaTexto = "";
        this.respuestaCorrectaNumero = 0;
        this.margenTolerancia = 0;
        this.opcionCorrectaId = "";
        this.resultadosProximidad = new schema_1.MapSchema();
        this.resultadosDefensa = new schema_1.MapSchema();
        /** Mapa sincronizado en tiempo real durante PREGUNTA_DEFENSA y RESULTADO_DEFENSA: sessionId -> indiceOpcion (-1 si no votó) */
        this.votosDefensa = new schema_1.MapSchema();
        /** Solo en memoria del servidor (sin @type): nunca se serializa ni envía al cliente antes de revelar */
        this.opcionCorrectaInterna = "";
    }
    limpiar() {
        this.preguntaId = "";
        this.tipo = "";
        this.categoria = "";
        this.dificultad = "";
        this.enunciado = "";
        this.unidad = "";
        this.opciones.clear();
        this.revelada = false;
        this.respuestaCorrectaTexto = "";
        this.respuestaCorrectaNumero = 0;
        this.margenTolerancia = 0;
        this.opcionCorrectaId = "";
        this.resultadosProximidad.clear();
        this.resultadosDefensa.clear();
        this.votosDefensa.clear();
        this.opcionCorrectaInterna = "";
    }
}
exports.TriviaCombateState = TriviaCombateState;
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "preguntaId", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "tipo", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "categoria", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "dificultad", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "enunciado", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "unidad", void 0);
__decorate([
    (0, schema_1.type)([OpcionDefensaState])
], TriviaCombateState.prototype, "opciones", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], TriviaCombateState.prototype, "revelada", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "respuestaCorrectaTexto", void 0);
__decorate([
    (0, schema_1.type)("number")
], TriviaCombateState.prototype, "respuestaCorrectaNumero", void 0);
__decorate([
    (0, schema_1.type)("number")
], TriviaCombateState.prototype, "margenTolerancia", void 0);
__decorate([
    (0, schema_1.type)("string")
], TriviaCombateState.prototype, "opcionCorrectaId", void 0);
__decorate([
    (0, schema_1.type)({ map: ResultadoProximidadJugadorState })
], TriviaCombateState.prototype, "resultadosProximidad", void 0);
__decorate([
    (0, schema_1.type)({ map: ResultadoDefensaJugadorState })
], TriviaCombateState.prototype, "resultadosDefensa", void 0);
__decorate([
    (0, schema_1.type)({ map: "number" })
], TriviaCombateState.prototype, "votosDefensa", void 0);
class MapNodeState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.id = "";
        this.piso = 1;
        this.columna = 0;
        this.tipo = "COMBATE";
        this.estado = "BLOQUEADO";
        this.siguientesIds = new schema_1.ArraySchema();
    }
}
exports.MapNodeState = MapNodeState;
__decorate([
    (0, schema_1.type)("string")
], MapNodeState.prototype, "id", void 0);
__decorate([
    (0, schema_1.type)("number")
], MapNodeState.prototype, "piso", void 0);
__decorate([
    (0, schema_1.type)("number")
], MapNodeState.prototype, "columna", void 0);
__decorate([
    (0, schema_1.type)("string")
], MapNodeState.prototype, "tipo", void 0);
__decorate([
    (0, schema_1.type)("string")
], MapNodeState.prototype, "estado", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], MapNodeState.prototype, "siguientesIds", void 0);
class EnemyState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.uid = "";
        this.enemigoId = "";
        this.nombre = "";
        this.hp = 0;
        this.hpMax = 0;
        this.bloqueo = 0;
        this.intencionValor = 0;
        this.intencionGolpes = 1;
        this.intencionInvocarId = "";
        this.intencionTipo = "ATACAR";
        this.estados = new schema_1.MapSchema();
        this.indicePatron = 0;
        this.intencionBloqueo = 0;
        this.intencionEfectos = [];
    }
}
exports.EnemyState = EnemyState;
__decorate([
    (0, schema_1.type)("string")
], EnemyState.prototype, "uid", void 0);
__decorate([
    (0, schema_1.type)("string")
], EnemyState.prototype, "enemigoId", void 0);
__decorate([
    (0, schema_1.type)("string")
], EnemyState.prototype, "nombre", void 0);
__decorate([
    (0, schema_1.type)("number")
], EnemyState.prototype, "hp", void 0);
__decorate([
    (0, schema_1.type)("number")
], EnemyState.prototype, "hpMax", void 0);
__decorate([
    (0, schema_1.type)("number")
], EnemyState.prototype, "bloqueo", void 0);
__decorate([
    (0, schema_1.type)("number")
], EnemyState.prototype, "intencionValor", void 0);
__decorate([
    (0, schema_1.type)("number")
], EnemyState.prototype, "intencionGolpes", void 0);
__decorate([
    (0, schema_1.type)("string")
], EnemyState.prototype, "intencionInvocarId", void 0);
__decorate([
    (0, schema_1.type)("string")
], EnemyState.prototype, "intencionTipo", void 0);
__decorate([
    (0, schema_1.type)({ map: "number" })
], EnemyState.prototype, "estados", void 0);
class PlayerState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.sessionId = "";
        this.nombre = "";
        this.personajeId = "SHELLY";
        this.listo = false;
        this.hp = 80;
        this.hpMax = 80;
        this.danioBase = 20;
        this.bloqueo = 0;
        this.energia = GameTypes_1.CONFIG_COMBATE_TRIVIA.ENERGIA_INICIAL_COMBATE;
        this.energiaMax = GameTypes_1.CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA;
        this.oro = GameTypes_1.ECONOMIA_CONFIG.ORO_INICIAL;
        this.hpPerdidoCombate = 0;
        this.ataquesJugadosTurno = 0;
        this.cartasDescartadasTurno = 0;
        this.turnoTerminado = false;
        this.respondioTrivia = false;
        this.nodoVotadoId = "";
        this.reliquiaCofreVotadaId = "";
        this.recompensaElegida = false;
        this.opcionesRecompensa = new schema_1.ArraySchema();
        this.reliquiaRecompensa = "";
        this.oroRecompensa = 0;
        this.fogataCompletada = false;
        this.tiendaCompletada = false;
        this.tiendaEliminacionUsada = false;
        this.tiendaCartas = new schema_1.ArraySchema();
        this.tiendaReliquias = new schema_1.ArraySchema();
        this.eventoCompletado = false;
        this.eventoVotoOpcion = -1;
        this.eventoOpcionCartas = new schema_1.ArraySchema();
        this.eventoOpcionReliquias = new schema_1.ArraySchema();
        this.eventoOpcionMaldiciones = new schema_1.ArraySchema();
        this.mano = new schema_1.ArraySchema();
        this.mazoMaestro = new schema_1.ArraySchema();
        this.pilaRobo = new schema_1.ArraySchema();
        this.descarte = new schema_1.ArraySchema();
        this.agotadas = new schema_1.ArraySchema();
        this.reliquias = new schema_1.ArraySchema();
        this.estados = new schema_1.MapSchema();
        this.contadoresReliquias = new schema_1.MapSchema();
        this.accionReliquiaPendienteTipo = "";
        this.accionReliquiaPendienteParam = "";
        this.accionReliquiaPendienteRestantes = 0;
        this.seleccionManoPendienteTipo = "";
        this.seleccionManoPendienteCantidad = 0;
        this.seleccionManoPendienteTitulo = "";
        this.cantPilaRobo = 0;
        this.cantDescarte = 0;
        this.cantAgotadas = 0;
        this.pilaRoboInterna = [];
        this.descarteInterno = [];
        this.agotadasInterno = [];
        this.cartasJugadasTurno = 0;
        this.cartasJugadasCombate = 0;
        this.descartoEnTurno = false;
        this.respuestaProximidadInterna = null;
        this.respuestaDefensaInterna = "";
        this.colaAccionesReliquiaPendientes = [];
        this.seleccionManoPendienteEfectosAlCompletar = [];
        this.seleccionManoPendienteParamNumero = 0;
        this.colaSeleccionesManoPendientes = [];
        this.pesadillasPendientes = [];
    }
    aplicarDatosPersonaje(personajeId) {
        const info = GameTypes_1.PERSONAJES_INFO[personajeId];
        if (!info)
            return;
        this.personajeId = personajeId;
        this.hpMax = info.hpMax;
        this.hp = info.hpMax;
        this.danioBase = info.danioBase;
        this.energiaMax = info.energiaMax;
        this.energia = GameTypes_1.CONFIG_COMBATE_TRIVIA.ENERGIA_INICIAL_COMBATE;
        this.oro = info.oroInicial ?? GameTypes_1.ECONOMIA_CONFIG.ORO_INICIAL;
        this.bloqueo = 0;
    }
}
exports.PlayerState = PlayerState;
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "sessionId", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "nombre", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "personajeId", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "listo", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "hp", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "hpMax", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "danioBase", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "bloqueo", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "energia", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "energiaMax", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "oro", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "hpPerdidoCombate", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "ataquesJugadosTurno", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "cartasDescartadasTurno", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "turnoTerminado", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "respondioTrivia", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "nodoVotadoId", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "reliquiaCofreVotadaId", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "recompensaElegida", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "opcionesRecompensa", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "reliquiaRecompensa", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "oroRecompensa", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "fogataCompletada", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "tiendaCompletada", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "tiendaEliminacionUsada", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "tiendaCartas", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "tiendaReliquias", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], PlayerState.prototype, "eventoCompletado", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "eventoVotoOpcion", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "eventoOpcionCartas", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "eventoOpcionReliquias", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "eventoOpcionMaldiciones", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "mano", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "mazoMaestro", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "pilaRobo", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "descarte", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "agotadas", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], PlayerState.prototype, "reliquias", void 0);
__decorate([
    (0, schema_1.type)({ map: "number" })
], PlayerState.prototype, "estados", void 0);
__decorate([
    (0, schema_1.type)({ map: "number" })
], PlayerState.prototype, "contadoresReliquias", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "accionReliquiaPendienteTipo", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "accionReliquiaPendienteParam", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "accionReliquiaPendienteRestantes", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "seleccionManoPendienteTipo", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "seleccionManoPendienteCantidad", void 0);
__decorate([
    (0, schema_1.type)("string")
], PlayerState.prototype, "seleccionManoPendienteTitulo", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "cantPilaRobo", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "cantDescarte", void 0);
__decorate([
    (0, schema_1.type)("number")
], PlayerState.prototype, "cantAgotadas", void 0);
class SpireState extends schema_1.Schema {
    constructor() {
        super(...arguments);
        this.faseActual = "LOBBY";
        this.subfaseCombate = "FASE_CARTAS";
        this.tiempoRestanteSubfase = 0;
        this.triviaCombate = new TriviaCombateState();
        this.mapaActual = 1;
        this.ambientacionActual = "BRAWL_STARS";
        this.pisoActual = 1;
        this.turnoNumero = 1;
        this.nodoActualId = "";
        this.nodoGanadorMapaId = "";
        this.tiempoCuentaRegresivaMapa = 0;
        this.hayEmpateMapa = false;
        this.esCombateElite = false;
        this.esCombateJefe = false;
        this.cofreAbierto = false;
        this.hayConflictoCofre = false;
        this.tiempoCuentaRegresivaCofre = 0;
        this.reliquiasCofre = new schema_1.ArraySchema();
        this.eventoActualId = "";
        this.hayEmpateEvento = false;
        this.opcionGanadoraEventoIdx = -1;
        this.tiempoCuentaRegresivaEvento = 0;
        this.jugadores = new schema_1.MapSchema();
        this.enemigos = new schema_1.ArraySchema();
        this.nodosMapa = new schema_1.ArraySchema();
        this.ordenAmbientacionesRun = ["BRAWL_STARS", "CLASH_ROYALE", "POKEMON"];
        this.combateFinalizando = false;
    }
}
exports.SpireState = SpireState;
__decorate([
    (0, schema_1.type)("string")
], SpireState.prototype, "faseActual", void 0);
__decorate([
    (0, schema_1.type)("string")
], SpireState.prototype, "subfaseCombate", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "tiempoRestanteSubfase", void 0);
__decorate([
    (0, schema_1.type)(TriviaCombateState)
], SpireState.prototype, "triviaCombate", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "mapaActual", void 0);
__decorate([
    (0, schema_1.type)("string")
], SpireState.prototype, "ambientacionActual", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "pisoActual", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "turnoNumero", void 0);
__decorate([
    (0, schema_1.type)("string")
], SpireState.prototype, "nodoActualId", void 0);
__decorate([
    (0, schema_1.type)("string")
], SpireState.prototype, "nodoGanadorMapaId", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "tiempoCuentaRegresivaMapa", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], SpireState.prototype, "hayEmpateMapa", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], SpireState.prototype, "esCombateElite", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], SpireState.prototype, "esCombateJefe", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], SpireState.prototype, "cofreAbierto", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], SpireState.prototype, "hayConflictoCofre", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "tiempoCuentaRegresivaCofre", void 0);
__decorate([
    (0, schema_1.type)(["string"])
], SpireState.prototype, "reliquiasCofre", void 0);
__decorate([
    (0, schema_1.type)("string")
], SpireState.prototype, "eventoActualId", void 0);
__decorate([
    (0, schema_1.type)("boolean")
], SpireState.prototype, "hayEmpateEvento", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "opcionGanadoraEventoIdx", void 0);
__decorate([
    (0, schema_1.type)("number")
], SpireState.prototype, "tiempoCuentaRegresivaEvento", void 0);
__decorate([
    (0, schema_1.type)({ map: PlayerState })
], SpireState.prototype, "jugadores", void 0);
__decorate([
    (0, schema_1.type)([EnemyState])
], SpireState.prototype, "enemigos", void 0);
__decorate([
    (0, schema_1.type)([MapNodeState])
], SpireState.prototype, "nodosMapa", void 0);
