"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccionVerificarFinCombate = exports.AccionProcesarMuerte = exports.AccionEliminarOpcionesIncorrectasDefensa = exports.AccionRobarCartas = exports.AccionAgotarCartaDescarteAzar = exports.AccionAgregarCartaAManoODescarte = exports.AccionAgregarCartaADescarte = exports.AccionAgregarCartaAPilaRobo = exports.AccionGanarEnergia = exports.AccionCurarHp = exports.AccionAplicarEstado = exports.AccionGanarBloqueo = exports.AccionAplicarDanio = exports.AccionPerderHp = exports.AccionModificarOro = void 0;
exports.obtenerIdEntidad = obtenerIdEntidad;
const SpireState_1 = require("../rooms/schema/SpireState");
const CalculadoraCombate_1 = require("../../../assets/cliente/compartido/CalculadoraCombate");
const Cartas_1 = require("../../../assets/cliente/compartido/Cartas");
const Mapa_1 = require("../../../assets/cliente/compartido/Mapa");
const GameTypes_1 = require("../../../assets/cliente/compartido/GameTypes");
const PlayerStatsHelper_1 = require("./PlayerStatsHelper");
function obtenerIdEntidad(entidad) {
    return entidad instanceof SpireState_1.PlayerState ? entidad.sessionId : entidad.uid;
}
function sincronizarArraySchemaLocal(schemaArr, nuevoContenido) {
    while (schemaArr.length > nuevoContenido.length) {
        schemaArr.pop();
    }
    for (let i = 0; i < nuevoContenido.length; i++) {
        if (i < schemaArr.length) {
            if (schemaArr[i] !== nuevoContenido[i]) {
                schemaArr[i] = nuevoContenido[i];
            }
        }
        else {
            schemaArr.push(nuevoContenido[i]);
        }
    }
}
class AccionModificarOro {
    constructor(jugador, delta) {
        this.jugador = jugador;
        this.delta = delta;
    }
    ejecutar(_state, cola) {
        PlayerStatsHelper_1.PlayerStatsHelper.modificarOro(this.jugador, this.delta, cola);
    }
}
exports.AccionModificarOro = AccionModificarOro;
class AccionPerderHp {
    constructor(objetivo, cantidad, autor) {
        this.objetivo = objetivo;
        this.cantidad = cantidad;
        this.autor = autor;
    }
    ejecutar(state, cola, bus) {
        if (this.objetivo.hp <= 0 || this.cantidad <= 0)
            return;
        let cantidadFinal = this.cantidad;
        const cargasResbaladizo = this.objetivo.estados.get("RESBALADIZO") || 0;
        if (cargasResbaladizo > 0 && cantidadFinal >= 1) {
            cantidadFinal = 1;
            if (cargasResbaladizo > 1) {
                this.objetivo.estados.set("RESBALADIZO", cargasResbaladizo - 1);
            }
            else {
                this.objetivo.estados.delete("RESBALADIZO");
            }
        }
        const cargasCaparazon = this.objetivo.estados.get("CAPARAZON") || 0;
        if (cargasCaparazon > 0 && cantidadFinal >= 1) {
            cantidadFinal = 1;
            if (cargasCaparazon > 1) {
                this.objetivo.estados.set("CAPARAZON", cargasCaparazon - 1);
            }
            else {
                this.objetivo.estados.delete("CAPARAZON");
            }
        }
        if ((this.objetivo.estados.get("INTANGIBLE") || 0) > 0 && cantidadFinal >= 1) {
            cantidadFinal = 1;
        }
        let perdidoReal = 0;
        if (this.objetivo instanceof SpireState_1.PlayerState) {
            const res = PlayerStatsHelper_1.PlayerStatsHelper.aplicarPerdidaHpJugador(state, this.objetivo, cantidadFinal, {
                permitirMuerte: true,
                cola
            });
            perdidoReal = res.hpPerdidoReal;
        }
        else {
            const antes = this.objetivo.hp;
            this.objetivo.hp = Math.max(0, this.objetivo.hp - cantidadFinal);
            perdidoReal = antes - this.objetivo.hp;
        }
        cola.emitirVisual({
            tipo: "IMPACTO_DANIO",
            objetivoId: obtenerIdEntidad(this.objetivo),
            atacanteId: this.autor ? obtenerIdEntidad(this.autor) : undefined,
            danioAlHp: perdidoReal,
            danioBloqueado: 0,
            hpRestante: this.objetivo.hp,
            bloqueoRestante: this.objetivo.bloqueo,
            fuente: "EFECTO_DIRECTO"
        });
        if (this.objetivo instanceof SpireState_1.EnemyState && perdidoReal > 0 && this.objetivo.hp > 0) {
            bus.emitir("AL_ENEMIGO_RECIBIR_DANIO", {
                state,
                cola,
                enemigo: this.objetivo,
                atacante: this.autor,
                danioRecibido: perdidoReal,
                fuente: "EFECTO_DIRECTO"
            });
        }
        if (this.objetivo.hp <= 0) {
            cola.encolarAlInicio(new AccionProcesarMuerte(this.objetivo, this.autor));
        }
    }
}
exports.AccionPerderHp = AccionPerderHp;
class AccionAplicarDanio {
    constructor(atacante, defensor, danioBase, fuente = "ATAQUE_CARTA", extra = {}) {
        this.atacante = atacante;
        this.defensor = defensor;
        this.danioBase = danioBase;
        this.fuente = fuente;
        this.extra = extra;
    }
    ejecutar(state, cola, bus) {
        if (this.defensor.hp <= 0 || state.faseActual !== "COMBAT")
            return;
        const esAtaqueJugador = this.fuente === "ATAQUE_CARTA" || this.fuente === "ATAQUE_PROXIMIDAD";
        const esAtaque = esAtaqueJugador || this.fuente === "ATAQUE_ENEMIGO";
        if (esAtaque && this.atacante && this.atacante.hp <= 0) {
            return;
        }
        let baseConBonos = this.danioBase;
        if (this.extra.esDaga && this.atacante) {
            baseConBonos +=
                CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante.estados, "PRECISION_DAGAS") +
                    CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante.estados, "DAGA_FILOSA");
        }
        const multFuerza = this.extra.multiplicadorFuerza ?? 1;
        let monto;
        let activoVuelo = false;
        if (this.fuente === "ATAQUE_PROXIMIDAD") {
            const porcentaje = Math.max(0, Math.min(100, this.extra.porcentajeProximidad ?? 0));
            if (porcentaje <= 0)
                return;
            const fuerza = CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante?.estados, "FUERZA");
            const baseConFuerza = Math.max(0, baseConBonos + fuerza);
            let montoSinDefensaPasiva = Math.round(baseConFuerza * (porcentaje / 100));
            if (montoSinDefensaPasiva <= 0)
                return;
            if (CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante?.estados, "DEBIL") > 0) {
                montoSinDefensaPasiva = Math.floor(montoSinDefensaPasiva * 0.75);
            }
            if (CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.defensor.estados, "VULNERABLE") > 0) {
                montoSinDefensaPasiva = Math.floor(montoSinDefensaPasiva * 1.5);
            }
            if (CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante?.estados, "DOBLE_DANIO_TURNO") > 0) {
                montoSinDefensaPasiva = montoSinDefensaPasiva * 2;
            }
            montoSinDefensaPasiva = Math.max(0, montoSinDefensaPasiva);
            const cargasVuelo = this.defensor.estados.get("VUELO") || 0;
            if (cargasVuelo > 0 && montoSinDefensaPasiva > 0) {
                activoVuelo = true;
                monto = Math.floor(montoSinDefensaPasiva * 0.5);
            }
            else {
                monto = montoSinDefensaPasiva;
            }
        }
        else if (esAtaque) {
            const fuerza = CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante?.estados, "FUERZA") * multFuerza;
            let montoSinDefensaPasiva = baseConBonos + fuerza;
            if (CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante?.estados, "DEBIL") > 0) {
                montoSinDefensaPasiva = Math.floor(montoSinDefensaPasiva * 0.75);
            }
            if (CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.defensor.estados, "VULNERABLE") > 0) {
                montoSinDefensaPasiva = Math.floor(montoSinDefensaPasiva * 1.5);
            }
            if (CalculadoraCombate_1.CalculadoraCombate.leerEstado(this.atacante?.estados, "DOBLE_DANIO_TURNO") > 0) {
                montoSinDefensaPasiva = montoSinDefensaPasiva * 2;
            }
            montoSinDefensaPasiva = Math.max(0, montoSinDefensaPasiva);
            const cargasVuelo = this.defensor.estados.get("VUELO") || 0;
            if (cargasVuelo > 0 && montoSinDefensaPasiva > 0) {
                activoVuelo = true;
                monto = Math.floor(montoSinDefensaPasiva * 0.5);
            }
            else {
                monto = montoSinDefensaPasiva;
            }
        }
        else {
            monto = Math.max(0, baseConBonos);
        }
        if (activoVuelo) {
            const cargasVuelo = this.defensor.estados.get("VUELO") || 0;
            const restantes = cargasVuelo - 1;
            if (restantes > 0) {
                this.defensor.estados.set("VUELO", restantes);
            }
            else {
                this.defensor.estados.delete("VUELO");
                if (this.defensor instanceof SpireState_1.EnemyState) {
                    this.defensor.intencionTipo = "ESTUNEADO";
                    this.defensor.intencionValor = 0;
                    this.defensor.intencionBloqueo = 0;
                    this.defensor.intencionGolpes = 1;
                    this.defensor.intencionInvocarId = "";
                    this.defensor.intencionEfectos = [];
                }
            }
        }
        const cargasResbaladizo = this.defensor.estados.get("RESBALADIZO") || 0;
        if (cargasResbaladizo > 0 && monto >= 1) {
            monto = 1;
            if (cargasResbaladizo > 1) {
                this.defensor.estados.set("RESBALADIZO", cargasResbaladizo - 1);
            }
            else {
                this.defensor.estados.delete("RESBALADIZO");
            }
        }
        const cargasCaparazon = this.defensor.estados.get("CAPARAZON") || 0;
        if (cargasCaparazon > 0 && monto >= 1) {
            monto = 1;
            if (cargasCaparazon > 1) {
                this.defensor.estados.set("CAPARAZON", cargasCaparazon - 1);
            }
            else {
                this.defensor.estados.delete("CAPARAZON");
            }
        }
        if ((this.defensor.estados.get("INTANGIBLE") || 0) > 0 && monto >= 1) {
            monto = 1;
        }
        const ignoraBloqueo = this.fuente === "VENENO";
        const danioBloqueado = ignoraBloqueo ? 0 : Math.min(this.defensor.bloqueo, monto);
        const danioRestante = Math.max(0, monto - danioBloqueado);
        this.defensor.bloqueo = Math.max(0, this.defensor.bloqueo - danioBloqueado);
        let hpPerdidoReal = 0;
        if (this.defensor instanceof SpireState_1.PlayerState) {
            const res = PlayerStatsHelper_1.PlayerStatsHelper.aplicarPerdidaHpJugador(state, this.defensor, danioRestante, {
                permitirMuerte: true,
                cola
            });
            hpPerdidoReal = res.hpPerdidoReal;
        }
        else {
            const hpAntes = this.defensor.hp;
            this.defensor.hp = Math.max(0, this.defensor.hp - danioRestante);
            hpPerdidoReal = hpAntes - this.defensor.hp;
        }
        cola.emitirVisual({
            tipo: "IMPACTO_DANIO",
            objetivoId: obtenerIdEntidad(this.defensor),
            atacanteId: this.atacante ? obtenerIdEntidad(this.atacante) : undefined,
            danioAlHp: hpPerdidoReal,
            danioBloqueado,
            hpRestante: this.defensor.hp,
            bloqueoRestante: this.defensor.bloqueo,
            fuente: this.fuente
        });
        if (this.atacante instanceof SpireState_1.PlayerState && this.defensor instanceof SpireState_1.EnemyState) {
            if (hpPerdidoReal > 0 && this.extra.oroPorGolpeAlHp && this.extra.oroPorGolpeAlHp > 0) {
                cola.encolarAlInicio(new AccionModificarOro(this.atacante, this.extra.oroPorGolpeAlHp));
            }
            if (this.defensor.hp <= 0 && this.extra.oroSiMata && this.extra.oroSiMata > 0) {
                cola.encolarAlInicio(new AccionModificarOro(this.atacante, this.extra.oroSiMata));
            }
        }
        if (this.defensor instanceof SpireState_1.PlayerState &&
            this.atacante instanceof SpireState_1.EnemyState &&
            this.fuente === "ATAQUE_ENEMIGO") {
            if (hpPerdidoReal > 0) {
                bus.emitir("AL_RECIBIR_DANIO", {
                    state,
                    cola,
                    defensor: this.defensor,
                    atacante: this.atacante,
                    danioRecibido: hpPerdidoReal,
                    fuente: this.fuente
                });
                const cargasHerir = this.atacante.estados.get("HERIR") || 0;
                if (cargasHerir > 0 && this.defensor.hp > 0) {
                    cola.encolarAlInicio(new AccionAgregarCartaAPilaRobo(this.defensor, "maldicion_herida", cargasHerir));
                }
            }
            const cargasQuemar = this.atacante.estados.get("QUEMAR") || 0;
            if (cargasQuemar > 0 && this.defensor.hp > 0) {
                cola.encolarAlInicio(new AccionAgregarCartaAPilaRobo(this.defensor, "maldicion_quemadura", cargasQuemar));
            }
            const espinas = this.defensor.estados.get("ESPINAS") || 0;
            if (espinas > 0 && this.atacante.hp > 0) {
                cola.encolarAlInicio(new AccionAplicarDanio(this.defensor, this.atacante, espinas, "ESPINAS"));
            }
        }
        if (this.defensor instanceof SpireState_1.EnemyState && hpPerdidoReal > 0 && this.defensor.hp > 0) {
            bus.emitir("AL_ENEMIGO_RECIBIR_DANIO", {
                state,
                cola,
                enemigo: this.defensor,
                atacante: this.atacante,
                danioRecibido: hpPerdidoReal,
                fuente: this.fuente
            });
        }
        if (this.atacante instanceof SpireState_1.PlayerState &&
            this.defensor instanceof SpireState_1.EnemyState &&
            esAtaqueJugador) {
            if (hpPerdidoReal > 0 && this.defensor.hp > 0) {
                bus.emitir("AL_INFLIGIR_DANIO", {
                    state,
                    cola,
                    atacante: this.atacante,
                    defensor: this.defensor,
                    danioInfligido: hpPerdidoReal,
                    fuente: this.fuente
                });
                if (this.extra.esDaga) {
                    const dagasVenenosas = this.atacante.estados.get("DAGAS_VENENOSAS") || 0;
                    if (dagasVenenosas > 0) {
                        cola.encolarAlInicio(new AccionAplicarEstado(this.defensor, "VENENO", dagasVenenosas));
                    }
                }
            }
            const espinasEnemigo = this.defensor.estados.get("ESPINAS") || 0;
            if (espinasEnemigo > 0 && this.atacante.hp > 0) {
                cola.encolarAlInicio(new AccionAplicarDanio(this.defensor, this.atacante, espinasEnemigo, "ESPINAS"));
            }
        }
        if (this.defensor.hp <= 0) {
            cola.encolarAlInicio(new AccionProcesarMuerte(this.defensor, this.atacante));
        }
    }
}
exports.AccionAplicarDanio = AccionAplicarDanio;
class AccionGanarBloqueo {
    constructor(objetivo, valor, lanzadorParaDestreza, esBloqueoCompartido = false) {
        this.objetivo = objetivo;
        this.valor = valor;
        this.lanzadorParaDestreza = lanzadorParaDestreza;
        this.esBloqueoCompartido = esBloqueoCompartido;
    }
    ejecutar(state, cola) {
        if (this.objetivo.hp <= 0)
            return;
        let montoFinal = this.lanzadorParaDestreza
            ? CalculadoraCombate_1.CalculadoraCombate.calcularBloqueo(this.valor, this.lanzadorParaDestreza.estados)
            : Math.max(0, this.valor);
        if (!this.lanzadorParaDestreza && this.objetivo instanceof SpireState_1.EnemyState) {
            if ((this.objetivo.estados.get("FRAGIL") || 0) > 0) {
                montoFinal = Math.floor(montoFinal * 0.75);
            }
        }
        if (montoFinal <= 0)
            return;
        this.objetivo.bloqueo += montoFinal;
        cola.emitirVisual({
            tipo: "BLOQUEO_GANADO",
            entidadId: obtenerIdEntidad(this.objetivo),
            cantidad: montoFinal,
            bloqueoTotal: this.objetivo.bloqueo
        });
        if (!this.esBloqueoCompartido &&
            this.objetivo instanceof SpireState_1.EnemyState &&
            state.faseActual === "COMBAT") {
            const enemigoOrigen = this.objetivo;
            const escudoCompartido = enemigoOrigen.estados.get("ESCUDO_COMPARTIDO") || 0;
            if (escudoCompartido > 0) {
                state.enemigos.forEach((otroEnemigo) => {
                    if (otroEnemigo.hp > 0 && otroEnemigo.uid !== enemigoOrigen.uid) {
                        cola.encolarAlFinal(new AccionGanarBloqueo(otroEnemigo, escudoCompartido, undefined, true));
                    }
                });
            }
        }
    }
}
exports.AccionGanarBloqueo = AccionGanarBloqueo;
class AccionAplicarEstado {
    constructor(objetivo, estadoId, valor) {
        this.objetivo = objetivo;
        this.estadoId = estadoId;
        this.valor = valor;
    }
    ejecutar(_state, cola) {
        if (this.objetivo.hp <= 0 || this.valor === 0)
            return;
        const actual = this.objetivo.estados.get(this.estadoId) || 0;
        const nuevoTotal = actual + this.valor;
        if (nuevoTotal === 0) {
            this.objetivo.estados.delete(this.estadoId);
        }
        else {
            this.objetivo.estados.set(this.estadoId, nuevoTotal);
        }
        cola.emitirVisual({
            tipo: "ESTADO_APLICADO",
            entidadId: obtenerIdEntidad(this.objetivo),
            estadoId: this.estadoId,
            valorAgregado: this.valor,
            valorTotal: nuevoTotal
        });
    }
}
exports.AccionAplicarEstado = AccionAplicarEstado;
class AccionCurarHp {
    constructor(objetivo, valor) {
        this.objetivo = objetivo;
        this.valor = valor;
    }
    ejecutar(_state, cola) {
        if (this.objetivo.hp <= 0 || this.valor <= 0)
            return;
        const antes = this.objetivo.hp;
        this.objetivo.hp = Math.min(this.objetivo.hpMax, this.objetivo.hp + this.valor);
        const curado = this.objetivo.hp - antes;
        if (curado > 0) {
            cola.emitirVisual({
                tipo: "CURACION_RECIBIDA",
                entidadId: obtenerIdEntidad(this.objetivo),
                cantidad: curado,
                hpActual: this.objetivo.hp
            });
        }
    }
}
exports.AccionCurarHp = AccionCurarHp;
class AccionGanarEnergia {
    constructor(jugador, valor) {
        this.jugador = jugador;
        this.valor = valor;
    }
    ejecutar() {
        if (this.jugador.hp <= 0 || this.valor === 0)
            return;
        const tope = this.jugador.energiaMax || GameTypes_1.CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA;
        this.jugador.energia = Math.max(0, Math.min(tope, this.jugador.energia + this.valor));
    }
}
exports.AccionGanarEnergia = AccionGanarEnergia;
class AccionAgregarCartaAPilaRobo {
    constructor(jugador, cartaId, cantidad = 1) {
        this.jugador = jugador;
        this.cartaId = cartaId;
        this.cantidad = cantidad;
    }
    ejecutar(_state, cola) {
        if (this.jugador.hp <= 0 || this.cantidad <= 0)
            return;
        for (let i = 0; i < this.cantidad; i++) {
            const indiceAleatorio = Math.floor(Math.random() * (this.jugador.pilaRoboInterna.length + 1));
            this.jugador.pilaRoboInterna.splice(indiceAleatorio, 0, this.cartaId);
        }
        this.jugador.cantPilaRobo = this.jugador.pilaRoboInterna.length;
        sincronizarArraySchemaLocal(this.jugador.pilaRobo, this.jugador.pilaRoboInterna);
        cola.emitirVisual({
            tipo: "CARTA_AGREGADA_PILA_ROBO",
            jugadorId: this.jugador.sessionId,
            cartaId: this.cartaId,
            cantidad: this.cantidad
        });
    }
}
exports.AccionAgregarCartaAPilaRobo = AccionAgregarCartaAPilaRobo;
class AccionAgregarCartaADescarte {
    constructor(jugador, cartaId, cantidad = 1) {
        this.jugador = jugador;
        this.cartaId = cartaId;
        this.cantidad = cantidad;
    }
    ejecutar(_state, cola) {
        if (this.jugador.hp <= 0 || this.cantidad <= 0)
            return;
        for (let i = 0; i < this.cantidad; i++) {
            this.jugador.descarteInterno.push(this.cartaId);
        }
        this.jugador.cantDescarte = this.jugador.descarteInterno.length;
        sincronizarArraySchemaLocal(this.jugador.descarte, this.jugador.descarteInterno);
        cola.emitirVisual({
            tipo: "CARTA_AGREGADA_DESCARTE",
            jugadorId: this.jugador.sessionId,
            cartaId: this.cartaId,
            cantidad: this.cantidad
        });
    }
}
exports.AccionAgregarCartaADescarte = AccionAgregarCartaADescarte;
class AccionAgregarCartaAManoODescarte {
    constructor(jugador, cartaId, cantidad = 1) {
        this.jugador = jugador;
        this.cartaId = cartaId;
        this.cantidad = cantidad;
    }
    ejecutar(_state, cola) {
        if (this.jugador.hp <= 0 || this.cantidad <= 0)
            return;
        let agregadasMano = 0;
        let agregadasDescarte = 0;
        for (let i = 0; i < this.cantidad; i++) {
            if (this.jugador.mano.length < GameTypes_1.CONFIG_COMBATE_TRIVIA.MANO_MAXIMA) {
                this.jugador.mano.push(this.cartaId);
                agregadasMano++;
            }
            else {
                this.jugador.descarteInterno.push(this.cartaId);
                agregadasDescarte++;
            }
        }
        if (agregadasDescarte > 0) {
            this.jugador.cantDescarte = this.jugador.descarteInterno.length;
            sincronizarArraySchemaLocal(this.jugador.descarte, this.jugador.descarteInterno);
        }
        if (agregadasMano > 0) {
            cola.emitirVisual({
                tipo: "CARTA_AGREGADA_MANO",
                jugadorId: this.jugador.sessionId,
                cartaId: this.cartaId,
                cantidad: agregadasMano
            });
        }
        if (agregadasDescarte > 0) {
            cola.emitirVisual({
                tipo: "CARTA_AGREGADA_DESCARTE",
                jugadorId: this.jugador.sessionId,
                cartaId: this.cartaId,
                cantidad: agregadasDescarte
            });
        }
    }
}
exports.AccionAgregarCartaAManoODescarte = AccionAgregarCartaAManoODescarte;
class AccionAgotarCartaDescarteAzar {
    constructor(jugador, cantidad = 1) {
        this.jugador = jugador;
        this.cantidad = cantidad;
    }
    ejecutar(_state, cola) {
        if (this.jugador.hp <= 0 || this.cantidad <= 0)
            return;
        const agotadasAhora = [];
        for (let i = 0; i < this.cantidad; i++) {
            if (this.jugador.descarteInterno.length === 0)
                break;
            const idx = Math.floor(Math.random() * this.jugador.descarteInterno.length);
            const [carta] = this.jugador.descarteInterno.splice(idx, 1);
            if (carta) {
                this.jugador.agotadasInterno.push(carta);
                agotadasAhora.push(carta);
            }
        }
        if (agotadasAhora.length === 0)
            return;
        this.jugador.cantDescarte = this.jugador.descarteInterno.length;
        this.jugador.cantAgotadas = this.jugador.agotadasInterno.length;
        sincronizarArraySchemaLocal(this.jugador.descarte, this.jugador.descarteInterno);
        sincronizarArraySchemaLocal(this.jugador.agotadas, this.jugador.agotadasInterno);
        for (const cartaId of agotadasAhora) {
            cola.emitirVisual({
                tipo: "CARTA_AGOTADA_DESCARTE",
                jugadorId: this.jugador.sessionId,
                cartaId,
                cantidad: 1
            });
        }
    }
}
exports.AccionAgotarCartaDescarteAzar = AccionAgotarCartaDescarteAzar;
class AccionRobarCartas {
    constructor(jugador, cantidad, mezclarCallback, actualizarContadoresCallback) {
        this.jugador = jugador;
        this.cantidad = cantidad;
        this.mezclarCallback = mezclarCallback;
        this.actualizarContadoresCallback = actualizarContadoresCallback;
    }
    ejecutar(_state, cola) {
        if (this.jugador.hp <= 0 || this.cantidad <= 0)
            return;
        if ((this.jugador.estados.get("SIN_ROBO") || 0) > 0)
            return;
        let loteRobadas = [];
        const emitirLoteRobadas = () => {
            if (loteRobadas.length > 0) {
                cola?.emitirVisual({
                    tipo: "CARTAS_ROBADAS",
                    jugadorId: this.jugador.sessionId,
                    cantidad: loteRobadas.length,
                    cartasIds: [...loteRobadas]
                });
                loteRobadas = [];
            }
        };
        for (let i = 0; i < this.cantidad; i++) {
            if (this.jugador.mano.length >= GameTypes_1.CONFIG_COMBATE_TRIVIA.MANO_MAXIMA)
                break;
            if (this.jugador.pilaRoboInterna.length === 0) {
                if (this.jugador.descarteInterno.length === 0)
                    break;
                emitirLoteRobadas();
                const cantMezclada = this.jugador.descarteInterno.length;
                this.jugador.pilaRoboInterna = [...this.jugador.descarteInterno];
                this.jugador.descarteInterno = [];
                this.mezclarCallback(this.jugador.pilaRoboInterna);
                cola?.emitirVisual({
                    tipo: "MAZO_MEZCLADO",
                    jugadorId: this.jugador.sessionId,
                    cantidadCartas: cantMezclada
                });
            }
            const cartaRobada = this.jugador.pilaRoboInterna.pop();
            if (cartaRobada) {
                this.jugador.mano.push(cartaRobada);
                loteRobadas.push(cartaRobada);
                // Agonía interminable: al robar esta carta, añade una copia a tu mano (o descarte si está llena)
                const data = (0, Cartas_1.obtenerDataCarta)(cartaRobada);
                if (data?.duplicarAlRobar) {
                    const copia = (0, Cartas_1.limpiarMarcadoresTemporalesCarta)(cartaRobada);
                    if (this.jugador.mano.length < GameTypes_1.CONFIG_COMBATE_TRIVIA.MANO_MAXIMA) {
                        this.jugador.mano.push(copia);
                        loteRobadas.push(copia);
                    }
                    else {
                        this.jugador.descarteInterno.push(copia);
                    }
                }
            }
        }
        emitirLoteRobadas();
        this.actualizarContadoresCallback(this.jugador);
    }
}
exports.AccionRobarCartas = AccionRobarCartas;
class AccionEliminarOpcionesIncorrectasDefensa {
    constructor(lanzador, cantidad) {
        this.lanzador = lanzador;
        this.cantidad = cantidad;
    }
    ejecutar(state, cola) {
        if (state.faseActual !== "COMBAT" ||
            state.subfaseCombate !== "PREGUNTA_DEFENSA" ||
            state.triviaCombate.revelada ||
            this.cantidad <= 0) {
            return;
        }
        const correctaId = state.triviaCombate.opcionCorrectaInterna;
        const candidatasIndices = [];
        for (let i = 0; i < state.triviaCombate.opciones.length; i++) {
            const op = state.triviaCombate.opciones[i];
            if (op && !op.eliminada && op.id !== correctaId) {
                candidatasIndices.push(i);
            }
        }
        if (candidatasIndices.length === 0)
            return;
        for (let i = candidatasIndices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidatasIndices[i], candidatasIndices[j]] = [
                candidatasIndices[j],
                candidatasIndices[i]
            ];
        }
        const limite = Math.min(this.cantidad, candidatasIndices.length);
        const eliminadasIds = [];
        const eliminadasSet = new Set();
        for (let k = 0; k < limite; k++) {
            const op = state.triviaCombate.opciones[candidatasIndices[k]];
            if (!op)
                continue;
            op.eliminada = true;
            eliminadasIds.push(op.id);
            eliminadasSet.add(op.id);
        }
        if (eliminadasIds.length === 0)
            return;
        // Si un aliado (o el propio lanzador) había elegido una opción recién eliminada, limpiar su elección y su voto sincronizado
        const jugadoresReiniciadosIds = [];
        state.jugadores.forEach((j) => {
            if (j.hp <= 0)
                return;
            if (j.respuestaDefensaInterna && eliminadasSet.has(j.respuestaDefensaInterna)) {
                j.respuestaDefensaInterna = "";
                j.respondioTrivia = false;
                state.triviaCombate.votosDefensa.set(j.sessionId, -1);
                jugadoresReiniciadosIds.push(j.sessionId);
            }
        });
        cola.emitirVisual({
            tipo: "OPCIONES_DEFENSA_ELIMINADAS",
            jugadorId: this.lanzador.sessionId,
            opcionesIds: eliminadasIds,
            jugadoresReiniciadosIds
        });
    }
}
exports.AccionEliminarOpcionesIncorrectasDefensa = AccionEliminarOpcionesIncorrectasDefensa;
class AccionProcesarMuerte {
    constructor(entidadMuerta, autorMuerte) {
        this.entidadMuerta = entidadMuerta;
        this.autorMuerte = autorMuerte;
    }
    ejecutar(state, cola, bus) {
        if (this.entidadMuerta.hp > 0)
            return;
        this.entidadMuerta.bloqueo = 0;
        if (this.entidadMuerta instanceof SpireState_1.PlayerState) {
            this.entidadMuerta.turnoTerminado = true;
            this.entidadMuerta.respondioTrivia = true;
            this.entidadMuerta.respuestaDefensaInterna = "";
            this.entidadMuerta.respuestaProximidadInterna = null;
            if (state.subfaseCombate === "PREGUNTA_DEFENSA") {
                state.triviaCombate.votosDefensa.delete(this.entidadMuerta.sessionId);
            }
        }
        cola.emitirVisual({
            tipo: "ENTIDAD_MURIO",
            entidadId: obtenerIdEntidad(this.entidadMuerta),
            esEnemigo: this.entidadMuerta instanceof SpireState_1.EnemyState
        });
        bus.emitir("AL_MORIR_ENTIDAD", {
            state,
            cola,
            entidadMuerta: this.entidadMuerta,
            autorMuerte: this.autorMuerte
        });
        cola.encolarAlFinal(new AccionVerificarFinCombate());
    }
}
exports.AccionProcesarMuerte = AccionProcesarMuerte;
class AccionFinalizarFaseCombate {
    constructor(faseDestino) {
        this.faseDestino = faseDestino;
    }
    ejecutar(state) {
        state.combateFinalizando = false;
        state.faseActual = this.faseDestino;
    }
}
class AccionVerificarFinCombate {
    ejecutar(state, cola, bus) {
        if (state.faseActual !== "COMBAT" || state.combateFinalizando)
            return;
        const quedaEnemigoVivo = state.enemigos.some((e) => e.hp > 0);
        if (!quedaEnemigoVivo) {
            state.combateFinalizando = true;
            bus.emitir("AL_FINALIZAR_COMBATE", { state, cola });
            const esJefeFinalRun = state.esCombateJefe && state.mapaActual >= Mapa_1.CONFIG_MAPA.TOTAL_MAPAS;
            cola.encolarAlFinal(new AccionFinalizarFaseCombate(esJefeFinalRun ? "VICTORY" : "REWARD"));
            return;
        }
        let quedaJugadorVivo = false;
        state.jugadores.forEach((j) => {
            if (j.hp > 0)
                quedaJugadorVivo = true;
        });
        if (!quedaJugadorVivo) {
            state.faseActual = "DEFEAT";
        }
    }
}
exports.AccionVerificarFinCombate = AccionVerificarFinCombate;
