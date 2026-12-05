"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CATALOGO_CARTAS = void 0;
exports.parsearCartaInstancia = parsearCartaInstancia;
exports.construirIdInstanciaCarta = construirIdInstanciaCarta;
exports.obtenerDataCarta = obtenerDataCarta;
exports.obtenerEncantamientoCarta = obtenerEncantamientoCarta;
exports.esCartaGratisEsteTurno = esCartaGratisEsteTurno;
exports.esCartaGratisHastaJugar = esCartaGratisHastaJugar;
exports.obtenerReduccionDanioCombateCarta = obtenerReduccionDanioCombateCarta;
exports.obtenerReduccionCostoCombateCarta = obtenerReduccionCostoCombateCarta;
exports.incrementarReduccionDanioCarta = incrementarReduccionDanioCarta;
exports.incrementarReduccionCostoCarta = incrementarReduccionCostoCarta;
exports.limpiarMarcadoresTemporalesCarta = limpiarMarcadoresTemporalesCarta;
exports.limpiarTodosMarcadoresTemporalesCarta = limpiarTodosMarcadoresTemporalesCarta;
exports.marcarCartaGratisEsteTurno = marcarCartaGratisEsteTurno;
exports.marcarCartaGratisHastaJugar = marcarCartaGratisHastaJugar;
exports.puedeEncantarseCarta = puedeEncantarseCarta;
exports.aplicarEncantamientoCarta = aplicarEncantamientoCarta;
exports.puedeMejorarseCarta = puedeMejorarseCarta;
exports.obtenerCartaMejorada = obtenerCartaMejorada;
exports.obtenerIdCartaMejoradaPreservandoExtras = obtenerIdCartaMejoradaPreservandoExtras;
exports.obtenerPrecioCarta = obtenerPrecioCarta;
exports.obtenerMazoInicial = obtenerMazoInicial;
exports.obtenerMaldicionAleatoria = obtenerMaldicionAleatoria;
exports.obtenerPoderAleatorio = obtenerPoderAleatorio;
exports.generarCartaPorCalidad = generarCartaPorCalidad;
exports.generarOpcionesRecompensa = generarOpcionesRecompensa;
const CartasCombate_1 = require("./AlmacenCartas/CartasCombate");
const CartasVeneno_1 = require("./AlmacenCartas/CartasVeneno");
const CartasLadron_1 = require("./AlmacenCartas/CartasLadron");
const CartasAsesino_1 = require("./AlmacenCartas/CartasAsesino");
const CartasDefensor_1 = require("./AlmacenCartas/CartasDefensor");
const CartasMaldicion_1 = require("./AlmacenCartas/CartasMaldicion");
const GameTypes_1 = require("./GameTypes");
const PRECIOS_POR_CALIDAD = {
    BASICA: 45,
    COMUN: 55,
    EPICA: 95,
    LEGENDARIA: 150,
    MALDICION: 0
};
const TODAS_LAS_CARTAS_BASE = [
    ...CartasCombate_1.CARTAS_COMBATE,
    ...CartasVeneno_1.CARTAS_VENENO,
    ...CartasLadron_1.CARTAS_LADRON,
    ...CartasAsesino_1.CARTAS_ASESINO,
    ...CartasDefensor_1.CARTAS_DEFENSOR,
    ...CartasMaldicion_1.CARTAS_MALDICION
];
exports.CATALOGO_CARTAS = {};
for (const base of TODAS_LAS_CARTAS_BASE) {
    if (exports.CATALOGO_CARTAS[base.id]) {
        console.error(`[Cartas] ¡ID duplicado detectado!: "${base.id}"`);
    }
    const esInicial = Boolean(base.esInicial);
    const enPoolRecompensaFinal = esInicial ? false : base.enPoolRecompensa;
    const calidadFinal = base.calidad ||
        (base.tipo === "MALDICION"
            ? "MALDICION"
            : enPoolRecompensaFinal
                ? "COMUN"
                : "BASICA");
    const precioBase = base.precioTienda ?? PRECIOS_POR_CALIDAD[calidadFinal];
    const esSoloMulti = Boolean(base.soloMultijugador || base.objetivoSeleccion === "ALIADO");
    const tieneMejora = Boolean(base.mejora);
    const idMejorada = tieneMejora ? `${base.id}+` : undefined;
    const cartaNormal = {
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
    exports.CATALOGO_CARTAS[cartaNormal.id] = cartaNormal;
    if (base.mejora && idMejorada) {
        const cartaMejorada = {
            ...base,
            id: idMejorada,
            nombre: base.mejora.nombre || `${base.nombre}+`,
            costo: base.mejora.costo ?? base.costo,
            costoOro: base.mejora.costoOro ?? base.costoOro,
            agotar: base.mejora.agotar ?? base.agotar,
            innato: base.mejora.innato ?? base.innato,
            minimoOtrasCartasEnMano: base.mejora.minimoOtrasCartasEnMano ?? base.minimoOtrasCartasEnMano,
            reduccionCostoPorDescarteTurno: base.mejora.reduccionCostoPorDescarteTurno ?? base.reduccionCostoPorDescarteTurno,
            reduccionCostoPorTurnoEnMano: base.mejora.reduccionCostoPorTurnoEnMano ?? base.reduccionCostoPorTurnoEnMano,
            requiereEnemigoHpMaximo: base.mejora.requiereEnemigoHpMaximo ?? base.requiereEnemigoHpMaximo,
            requiereEnemigoHpPorcentajeMaximo: base.mejora.requiereEnemigoHpPorcentajeMaximo ??
                base.requiereEnemigoHpPorcentajeMaximo,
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
        exports.CATALOGO_CARTAS[cartaMejorada.id] = cartaMejorada;
    }
}
function parsearCartaInstancia(rawId) {
    if (!rawId) {
        return {
            cartaIdBase: "",
            gratisEsteTurno: false,
            gratisHastaJugar: false,
            reduccionDanioCombate: 0,
            reduccionCostoCombate: 0
        };
    }
    let texto = rawId;
    let gratisEsteTurno = false;
    let gratisHastaJugar = false;
    let reduccionDanioCombate = 0;
    let reduccionCostoCombate = 0;
    let cambio = true;
    while (cambio) {
        cambio = false;
        if (texto.endsWith("~0")) {
            gratisEsteTurno = true;
            texto = texto.slice(0, -2);
            cambio = true;
        }
        else if (texto.endsWith("~P")) {
            gratisHastaJugar = true;
            texto = texto.slice(0, -2);
            cambio = true;
        }
        else {
            const matchDanio = /~D(\d+)$/.exec(texto);
            if (matchDanio) {
                reduccionDanioCombate = parseInt(matchDanio[1], 10) || 0;
                texto = texto.slice(0, -matchDanio[0].length);
                cambio = true;
                continue;
            }
            const matchCosto = /~C(\d+)$/.exec(texto);
            if (matchCosto) {
                reduccionCostoCombate = parseInt(matchCosto[1], 10) || 0;
                texto = texto.slice(0, -matchCosto[0].length);
                cambio = true;
            }
        }
    }
    const idxArroba = texto.indexOf("@");
    if (idxArroba !== -1) {
        return {
            cartaIdBase: texto.slice(0, idxArroba),
            encantamiento: texto.slice(idxArroba + 1),
            gratisEsteTurno,
            gratisHastaJugar,
            reduccionDanioCombate,
            reduccionCostoCombate
        };
    }
    return {
        cartaIdBase: texto,
        gratisEsteTurno,
        gratisHastaJugar,
        reduccionDanioCombate,
        reduccionCostoCombate
    };
}
function construirIdInstanciaCarta(cartaIdBase, encantamiento, gratisEsteTurno = false, gratisHastaJugar = false, reduccionDanioCombate = 0, reduccionCostoCombate = 0) {
    let res = cartaIdBase;
    if (encantamiento)
        res += `@${encantamiento}`;
    if (reduccionDanioCombate > 0)
        res += `~D${Math.floor(reduccionDanioCombate)}`;
    if (reduccionCostoCombate > 0)
        res += `~C${Math.floor(reduccionCostoCombate)}`;
    if (gratisHastaJugar)
        res += "~P";
    if (gratisEsteTurno)
        res += "~0";
    return res;
}
function obtenerDataCarta(rawId) {
    const { cartaIdBase } = parsearCartaInstancia(rawId);
    return exports.CATALOGO_CARTAS[cartaIdBase];
}
function obtenerEncantamientoCarta(rawId) {
    return parsearCartaInstancia(rawId).encantamiento;
}
function esCartaGratisEsteTurno(rawId) {
    return parsearCartaInstancia(rawId).gratisEsteTurno;
}
function esCartaGratisHastaJugar(rawId) {
    return parsearCartaInstancia(rawId).gratisHastaJugar;
}
function obtenerReduccionDanioCombateCarta(rawId) {
    return parsearCartaInstancia(rawId).reduccionDanioCombate;
}
function obtenerReduccionCostoCombateCarta(rawId) {
    return parsearCartaInstancia(rawId).reduccionCostoCombate;
}
function incrementarReduccionDanioCarta(rawId, delta) {
    const parsed = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(parsed.cartaIdBase, parsed.encantamiento, parsed.gratisEsteTurno, parsed.gratisHastaJugar, Math.max(0, parsed.reduccionDanioCombate + delta), parsed.reduccionCostoCombate);
}
function incrementarReduccionCostoCarta(rawId, delta) {
    const parsed = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(parsed.cartaIdBase, parsed.encantamiento, parsed.gratisEsteTurno, parsed.gratisHastaJugar, parsed.reduccionDanioCombate, Math.max(0, parsed.reduccionCostoCombate + delta));
}
/** Limpia marcadores que expiran al terminar el turno (~0), preservando ~P, ~D, ~C y encantamientos */
function limpiarMarcadoresTemporalesCarta(rawId) {
    const { cartaIdBase, encantamiento, gratisHastaJugar, reduccionDanioCombate, reduccionCostoCombate } = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(cartaIdBase, encantamiento, false, gratisHastaJugar, reduccionDanioCombate, reduccionCostoCombate);
}
/** Limpia marcadores temporales de costo (~0 y ~P) al jugarse la carta, preservando ~D, ~C y encantamientos */
function limpiarTodosMarcadoresTemporalesCarta(rawId) {
    const { cartaIdBase, encantamiento, reduccionDanioCombate, reduccionCostoCombate } = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(cartaIdBase, encantamiento, false, false, reduccionDanioCombate, reduccionCostoCombate);
}
function marcarCartaGratisEsteTurno(rawId) {
    const { cartaIdBase, encantamiento, gratisHastaJugar, reduccionDanioCombate, reduccionCostoCombate } = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(cartaIdBase, encantamiento, true, gratisHastaJugar, reduccionDanioCombate, reduccionCostoCombate);
}
function marcarCartaGratisHastaJugar(rawId) {
    const { cartaIdBase, encantamiento, gratisEsteTurno, reduccionDanioCombate, reduccionCostoCombate } = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(cartaIdBase, encantamiento, gratisEsteTurno, true, reduccionDanioCombate, reduccionCostoCombate);
}
function puedeEncantarseCarta(rawId) {
    const parsed = parsearCartaInstancia(rawId);
    return Boolean(exports.CATALOGO_CARTAS[parsed.cartaIdBase] && !parsed.encantamiento);
}
function aplicarEncantamientoCarta(rawId, encantamiento) {
    const parsed = parsearCartaInstancia(rawId);
    return construirIdInstanciaCarta(parsed.cartaIdBase, encantamiento, parsed.gratisEsteTurno, parsed.gratisHastaJugar, parsed.reduccionDanioCombate, parsed.reduccionCostoCombate);
}
function puedeMejorarseCarta(rawId) {
    const data = obtenerDataCarta(rawId);
    return Boolean(data && !data.esMejorada && data.idMejora && exports.CATALOGO_CARTAS[data.idMejora]);
}
function obtenerCartaMejorada(rawId) {
    const data = obtenerDataCarta(rawId);
    if (!data || !data.idMejora)
        return undefined;
    return exports.CATALOGO_CARTAS[data.idMejora];
}
function obtenerIdCartaMejoradaPreservandoExtras(rawId) {
    const parsed = parsearCartaInstancia(rawId);
    const mejorada = obtenerCartaMejorada(rawId);
    if (!mejorada)
        return undefined;
    return construirIdInstanciaCarta(mejorada.id, parsed.encantamiento, parsed.gratisEsteTurno, parsed.gratisHastaJugar, parsed.reduccionDanioCombate, parsed.reduccionCostoCombate);
}
function obtenerPrecioCarta(rawId) {
    const data = obtenerDataCarta(rawId);
    if (!data)
        return 55;
    return data.precioTienda ?? PRECIOS_POR_CALIDAD[data.calidad || "COMUN"];
}
function obtenerMazoInicial(personajeId) {
    const info = GameTypes_1.PERSONAJES_INFO[personajeId];
    return info ? [...info.mazoInicial] : [];
}
function obtenerMaldicionAleatoria() {
    const elegibles = CartasMaldicion_1.CARTAS_MALDICION.filter((c) => c.enPoolEventos !== false);
    if (elegibles.length === 0)
        return "maldicion_herida";
    const idx = Math.floor(Math.random() * elegibles.length);
    return elegibles[idx].id;
}
function esCartaPermitidaParaPersonaje(carta, personajeId, clasesPermitidas) {
    if (carta.personajeUnico) {
        return carta.personajeUnico === personajeId;
    }
    return clasesPermitidas.includes(carta.clase);
}
function esCartaNoExclusivaDeOtroPersonaje(carta, personajeId) {
    return !carta.personajeUnico || carta.personajeUnico === personajeId;
}
function obtenerPoderAleatorio(personajeId, cantidadJugadores = 2) {
    const infoPersonaje = GameTypes_1.PERSONAJES_INFO[personajeId];
    const clasesPermitidas = infoPersonaje ? [...infoPersonaje.clases] : [];
    const esJuegoSolitario = cantidadJugadores <= 1;
    let candidatas = Object.values(exports.CATALOGO_CARTAS).filter((c) => c.tipo === "PODER" &&
        !c.esMejorada &&
        c.enPoolRecompensa &&
        esCartaPermitidaParaPersonaje(c, personajeId, clasesPermitidas) &&
        (!esJuegoSolitario || !c.soloMultijugador));
    if (candidatas.length === 0) {
        candidatas = Object.values(exports.CATALOGO_CARTAS).filter((c) => c.tipo === "PODER" &&
            !c.esMejorada &&
            c.enPoolRecompensa &&
            esCartaNoExclusivaDeOtroPersonaje(c, personajeId) &&
            (!esJuegoSolitario || !c.soloMultijugador));
    }
    if (candidatas.length === 0)
        return undefined;
    return candidatas[Math.floor(Math.random() * candidatas.length)].id;
}
function generarCartaPorCalidad(personajeId, calidad, cantidadJugadores = 2) {
    const infoPersonaje = GameTypes_1.PERSONAJES_INFO[personajeId];
    const clasesPermitidas = infoPersonaje ? [...infoPersonaje.clases] : ["combate"];
    const esJuegoSolitario = cantidadJugadores <= 1;
    let candidatas = Object.values(exports.CATALOGO_CARTAS).filter((c) => c.enPoolRecompensa &&
        !c.esInicial &&
        !c.esMejorada &&
        c.calidad === calidad &&
        esCartaPermitidaParaPersonaje(c, personajeId, clasesPermitidas) &&
        (!esJuegoSolitario || !c.soloMultijugador));
    if (candidatas.length === 0) {
        candidatas = Object.values(exports.CATALOGO_CARTAS).filter((c) => c.enPoolRecompensa &&
            !c.esInicial &&
            !c.esMejorada &&
            c.calidad === calidad &&
            esCartaNoExclusivaDeOtroPersonaje(c, personajeId));
    }
    if (candidatas.length === 0)
        return undefined;
    return candidatas[Math.floor(Math.random() * candidatas.length)].id;
}
function sortearCalidadPorContexto(contexto) {
    if (contexto === "JEFE") {
        return "LEGENDARIA";
    }
    const tirada = Math.random() * 100;
    if (contexto === "TIENDA") {
        if (tirada < 5)
            return "LEGENDARIA";
        if (tirada < 25)
            return "EPICA";
        return "COMUN";
    }
    if (contexto === "ELITE") {
        if (tirada < 12)
            return "LEGENDARIA";
        if (tirada < 45)
            return "EPICA";
        return "COMUN";
    }
    if (tirada < 3)
        return "LEGENDARIA";
    if (tirada < 23)
        return "EPICA";
    return "COMUN";
}
function generarOpcionesRecompensa(personajeId, cantidad = 3, contexto = "COMBATE", cantidadJugadores = 2) {
    const infoPersonaje = GameTypes_1.PERSONAJES_INFO[personajeId];
    const clasesPermitidas = infoPersonaje ? [...infoPersonaje.clases] : ["combate"];
    const esJuegoSolitario = cantidadJugadores <= 1;
    let candidatasValidas = Object.values(exports.CATALOGO_CARTAS).filter((carta) => {
        if (!carta.enPoolRecompensa || carta.esInicial || carta.esMejorada || carta.tipo === "MALDICION") {
            return false;
        }
        if (!esCartaPermitidaParaPersonaje(carta, personajeId, clasesPermitidas))
            return false;
        if (esJuegoSolitario && carta.soloMultijugador)
            return false;
        return true;
    });
    if (candidatasValidas.length === 0) {
        candidatasValidas = Object.values(exports.CATALOGO_CARTAS).filter((carta) => carta.enPoolRecompensa &&
            !carta.esInicial &&
            !carta.esMejorada &&
            carta.tipo !== "MALDICION" &&
            esCartaNoExclusivaDeOtroPersonaje(carta, personajeId) &&
            (!esJuegoSolitario || !carta.soloMultijugador));
    }
    if (candidatasValidas.length === 0)
        return [];
    const elegidas = [];
    const usadas = new Set();
    for (let i = 0; i < cantidad; i++) {
        const calidadBuscada = sortearCalidadPorContexto(contexto);
        let poolCalidad = candidatasValidas.filter((c) => c.calidad === calidadBuscada && !usadas.has(c.id));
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
