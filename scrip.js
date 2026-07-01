const CODIGO_INICIAL = "12345A";
const CODIGOS_COLUMNAS = {
    1: "98765B",
    2: "87654C",
    3: "76543D",
    4: "65432E",
    5: "54321F"
};

const estrellasDatos = [
    { x: 0.08, y: 0.65, audioId: 'audio1', desbloqueada: false, columna: 1 }, 
    { x: 0.26, y: 0.46, audioId: 'audio2', desbloqueada: false, columna: 2 }, 
    { x: 0.41, y: 0.48, audioId: 'audio3', desbloqueada: false, columna: 3 }, 
    { x: 0.58, y: 0.50, audioId: 'audio4', desbloqueada: false, columna: 4 }, 
    { x: 0.65, y: 0.70, audioId: 'audio5', desbloqueada: false, columna: 4 }, 
    { x: 0.85, y: 0.57, audioId: 'audio6', desbloqueada: false, columna: 5 }, 
    { x: 0.89, y: 0.30, audioId: 'audio7', desbloqueada: false, columna: 5 }  
];

const canvas = document.getElementById('espacioCanvas');
const ctx = canvas.getContext('2d');
let fondoEstrellas = [];
let lineasProgreso = []; 

const columnasDesbloqueadas = { 1: false, 2: false, 3: false, 4: false, 5: false };

let audioCtx;
let analyser;
let dataArray;
let fuentesAudio = {}; 

const coloresPrincipales = [
    {r: 255, g: 215, b: 0},   
    {r: 255, g: 50, b: 50},   
    {r: 164, g: 69, b: 255},  
    {r: 255, g: 105, b: 180}, 
    {r: 255, g: 140, b: 0},   
    {r: 0, g: 191, b: 255}    
];

// =========================================================================
// VARIABLES DE CONTROL PARA LA CINEMÁTICA FINAL
// =========================================================================
let FASE_ACTUAL = "INTERACTIVA"; // Estados: INTERACTIVA, CORAZON_LINEA, CORAZON_LLENO, EXPLOSION, GALAXIA
let progresoCorazonLinea = 0;
let progresoCorazonLleno = 0;
let opacidadFondoOriginal = 1;
let opacidadGalaxia = 0;
let polvoGalaxia = [];

// =========================================================================
// NUEVA CONFIGURACIÓN INTEGRADA DE MENSAJES Y RECOLECCIÓN DE TROFEOS
// =========================================================================
const MENSAJES_APARTADOS = {
    1: {
        texto: "¡Felicidades mi amor! Hoy das el primer paso en el camino de éxitos que te espera en el futuro, hoy celebramos no solo que te gradúas, también el reflejo de tu esfuerzo y perseverancia, diste tanto y lograste llegar tan lejos y se que seguirá siendo así, nunca dejes de creer en ti, ni dudes de quien eres o lo que puedes hacer, porque siempre logras derribar cada obstáculo de forma exitosa y fácil, te amo más de lo que te imaginas, nunca dudes de eso.",
        items: [{ id: 1, normal: "IMAGEN1.png", sombra: "IMAGEN1S.png" }]
    },
    2: {
        texto: "Hoy cumplimos un año más juntos y es motivo de celebración, gracias por llegar a mi vida para hacer un gran cambio, hemos vivido tantas experiencias juntos, llenas de aprendizajes, alegría y amor, eres gran parte importante de mi, gracias por demostrarme lo que es el verdadero amor y lo que se siente ser amado de una forma tan pura, linda e incondicional, espero seguir a tu lado un gran tiempo y seguir formando un gran futuro juntos, te amo y nunca dejaré de hacerlo.",
        items: [{ id: 2, normal: "IMAGEN2.png", sombra: "IMAGEN2S.png" }]
    },
    3: {
        texto: "¡Feliz navidad mi niña! Me siento tan feliz por pasar mi festividad favorita a lado de mi persona favorita, espero que siga siendo así porque de verdad te amo como no te lo imaginas, quiero seguir haciéndote feliz, ahora y siempre. Gracias por seguir en mi vida, por siempre escucharme, entenderme, por estar ahí para mi y nunca dejarme solo y sobre todo amarme de la forma más bella posible, el único regalo que quiero es poder seguir a tu lado por tanto tiempo, espero que se me pueda cumplir, te amo mi cachetoncita linda.",
        items: [{ id: 3, normal: "IMAGEN3.png", sombra: "IMAGEN3S.png" }]
    },
    4: {
        texto: "¡FELIZ CUMPLEAÑOS MI CACHETONCITA LINDA! Me siento tan feliz y agradecido por poder estar en tu vida viéndote crecer, es todo un privilegio ser tu novio y acompañarte en cada paso que das, hoy cumples un año más de vida y es algo que me emociona tanto porque adoro acompañarte en cada momento importante y feliz que vives, eres una persona tan hermosa, espectacular, amable y bella, seguiré a tu lado en cada paso que des, apoyándote cuando más lo necesites y felicitandote y celebrando cada logro porque te amo y amo verte feliz y realizada.",
        items: [
            { id: 4, normal: "IMAGEN4.png", sombra: "IMAGEN4S.png" },
            { id: 5, normal: "IMAGEN5.png", sombra: "IMAGEN5S.png" }
        ]
    },
    5: {
        texto: "¡Feliz día del amor y la amistad preciosa! Me siento tan feliz porque la vida nos permitió estar un 14 de Febrero más juntos, hoy es recordatorio que nuestro amor es inmenso, puro y lindo, espero que siga creciendo y haciéndose más fuerte cada vez más, te amoooo tantooooooo.",
        items: [
            { id: 6, normal: "IMAGEN6.png", sombra: "IMAGEN6S.png" },
            { id: 7, normal: "IMAGEN7.png", sombra: "IMAGEN7S.png" }
        ]
    }
};

// Historial para el estado de las sombras y activación de logros
let estadoTrofeos = { 1: 'normal', 2: 'normal', 3: 'normal', 4: 'normal', 5: 'normal', 6: 'normal', 7: 'normal' };
let yaMostroBotonLogros = false;

function ajustarCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', ajustarCanvas);
ajustarCanvas();

for (let i = 0; i < 200; i++) {
    let colorIndex = Math.floor(Math.random() * coloresPrincipales.length);
    let c = coloresPrincipales[colorIndex];

    fondoEstrellas.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        tamano: Math.random() * 1.5 + 0.5,
        velocidadBrillo: Math.random() * 0.005 + 0.001, 
        alfa: 0.2 + Math.random() * 0.5, 
        direccionBrillo: Math.random() > 0.5 ? 1 : -1,
        velX: (Math.random() - 0.5) * 0.1, 
        velY: (Math.random() - 0.5) * 0.1,
        colorBase: c,
        cambioColor: Math.random() * 0.001 + 0.0005, 
        colorFactor: Math.random() 
    });
}

loopAnimacion();

function verificarFase1() {
    let input = document.getElementById('codigo-inicial').value.toUpperCase();
    if (input === CODIGO_INICIAL) {
        inicializarAudioContext();

        document.getElementById('fase1').classList.remove('activa');
        document.getElementById('fase1').classList.add('oculta');
        
        let escenario = document.getElementById('escenario-principal');
        if (escenario) {
            escenario.classList.remove('oculta');
            escenario.classList.add('activa');
        }

        let contenedorColumnas = document.querySelector('.contenedor-columnas');
        if (contenedorColumnas) {
            contenedorColumnas.style.pointerEvents = "none";
        }
    } else {
        alert("Código de inicio incorrecto");
    }
}

function inicializarAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64; 
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
    }
}

function verificarColumna(numCol, inputElement) {
    let codigoIntroducido = inputElement.value.toUpperCase();
    if (columnasDesbloqueadas[numCol]) return;

    if (codigoIntroducido === CODIGOS_COLUMNAS[numCol]) {
        columnasDesbloqueadas[numCol] = true;
        inputElement.disabled = true; 
        
        let columnaElement = document.getElementById(`col${numCol}`);
        if(columnaElement) {
            columnaElement.classList.add('desbloqueada');
        }

        setTimeout(() => {
            activarEstrellasPorColumna(numCol);
        }, 1500);
    }
}

function activarEstrellasPorColumna(numCol) {
    if (numCol === 1) {
        estrellasDatos[0].desbloqueada = true; 
        // Aparece progresivamente el signo de interrogación al desbloquearse
        aparecerInterrogacionProgresivo(1);
    } 
    else if (numCol === 2) {
        estrellasDatos[1].desbloqueada = true; 
        aparecerInterrogacionProgresivo(2);
        if (estrellasDatos[0].desbloqueada) iniciarAnimacionLinea(0, 1); 
    } 
    else if (numCol === 3) {
        estrellasDatos[2].desbloqueada = true; 
        aparecerInterrogacionProgresivo(3);
        if (estrellasDatos[1].desbloqueada) iniciarAnimacionLinea(1, 2); 
    } 
    else if (numCol === 4) {
        estrellasDatos[3].desbloqueada = true; 
        estrellasDatos[4].desbloqueada = true; 
        aparecerInterrogacionProgresivo(4);

        if (estrellasDatos[2].desbloqueada) iniciarAnimacionLinea(2, 3); 

        setTimeout(() => {
            iniciarAnimacionLinea(3, 4);
        }, 2000);
    } 
    else if (numCol === 5) {
        estrellasDatos[5].desbloqueada = true; 
        estrellasDatos[6].desbloqueada = true; 
        aparecerInterrogacionProgresivo(5);

        if (estrellasDatos[4].desbloqueada) iniciarAnimacionLinea(4, 5); 
        
        setTimeout(() => {
            iniciarAnimacionLinea(5, 6);
        }, 2000);

        setTimeout(() => {
            iniciarAnimacionLinea(6, 3); 
            
            setTimeout(() => {
                dispararSecuenciaCorazon();
            }, 1500);
        }, 4000);
    }
}

// Hace visible de manera fluida el signo "?" correspondiente
function aparecerInterrogacionProgresivo(id) {
    let circulo = document.getElementById(`duda-${id}`);
    if (circulo) {
        circulo.style.opacity = "1";
    }
}

function iniciarAnimacionLinea(indiceOrigen, indiceDestino) {
    const existe = lineasProgreso.some(l => l.origen === estrellasDatos[indiceOrigen] && l.destino === estrellasDatos[indiceDestino]);
    if (!existe) {
        lineasProgreso.push({
            origen: estrellasDatos[indiceOrigen],
            destino: estrellasDatos[indiceDestino],
            pct: 0
        });
    }
}

function loopAnimacion() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let intensidadRitmo = 0; 
    let intensidadMedia = 0;
    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        
        let sumaBajos = dataArray[0] + dataArray[1] + dataArray[2] + dataArray[3];
        intensidadRitmo = sumaBajos / 4; 
        
        let sumaMedia = 0;
        for(let i = 0; i < analyser.frequencyBinCount; i++) {
            sumaMedia += dataArray[i];
        }
        intensidadMedia = sumaMedia / analyser.frequencyBinCount;
    }

    let musicaSonando = intensidadMedia > 2;
    let factorRitmo = musicaSonando ? (1 + (intensidadRitmo / 110)) : 1; 

    // 1. DIBUJAR FONDO DE ESTRELLAS ORIGINALES
    if (FASE_ACTUAL !== "GALAXIA" && FASE_ACTUAL !== "EXPLOSION") {
        fondoEstrellas.forEach(est => {
            est.alfa += est.velocidadBrillo * est.direccionBrillo;
            if (est.alfa >= 0.7 || est.alfa <= 0.1) est.direccionBrillo *= -1; 

            if (musicaSonando) {
                est.x += est.velX;
                est.y += est.velY;
                if (est.x < 0 || est.x > canvas.width) est.velX *= -1;
                if (est.y < 0 || est.y > canvas.height) est.velY *= -1;

                est.colorFactor += est.cambioColor * (1 + intensidadMedia / 50);
                if (est.colorFactor > 1) est.colorFactor = 0;
                
                let colIndex = Math.floor(est.colorFactor * coloresPrincipales.length);
                let c = coloresPrincipales[colIndex];
                ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${est.alfa * opacidadFondoOriginal})`;
            } else {
                ctx.fillStyle = `rgba(255, 255, 255, ${est.alfa * opacidadFondoOriginal})`;
            }
            
            ctx.beginPath();
            ctx.arc(est.x, est.y, est.tamano, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Dibujar la Nueva Galaxia Suave y Centrada en Tonos Morados
    if (FASE_ACTUAL === "GALAXIA") {
        dibujarNuevaGalaxia(musicaSonando, intensidadMedia, intensidadRitmo);
    }

    // 2. DIBUJAR LÍNEAS DE LA CONSTELACIÓN
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#fff";

    lineasProgreso.forEach(linea => {
        if (linea.pct < 1) {
            linea.pct += 0.01; 
            if (linea.pct >= 1) {
                linea.pct = 1;
            }
        }
        
        let xRealOrigen = linea.origen.x * canvas.width;
        let yRealOrigen = linea.origen.y * canvas.height;
        let xRealDestino = linea.destino.x * canvas.width;
        let yRealDestino = linea.destino.y * canvas.height;

        let xActual = xRealOrigen + (xRealDestino - xRealOrigen) * linea.pct;
        let yActual = yRealOrigen + (yRealDestino - yRealOrigen) * linea.pct;

        ctx.beginPath();
        ctx.moveTo(xRealOrigen, yRealOrigen);
        ctx.lineTo(xActual, yActual);
        ctx.stroke();
    });

    ctx.shadowBlur = 0; 

    maniobrarCinematicaCorazon();

    // 3. DIBUJAR ESTRELLAS PRINCIPALES (OSA MAYOR)
    estrellasDatos.forEach((est, index) => {
        if (est.desbloqueada) {
            let xReal = est.x * canvas.width;
            let yReal = est.y * canvas.height;

            let factorBrillo = (0.7 + Math.sin(Date.now() * 0.002 + index * 0.5) * 0.2) * factorRitmo;
            if (factorBrillo > 1) factorBrillo = 1;

            let colorEstrella;
            let radioDestello = 22 * factorRitmo;

            if (musicaSonando) {
                let offsetColor = (index * 20) + (intensidadMedia * 1.5);
                let colorIndex = Math.floor(offsetColor % coloresPrincipales.length);
                let c = coloresPrincipales[colorIndex];
                
                if (intensidadRitmo > 140 && (colorIndex == 0 || colorIndex == 1 || colorIndex == 4)) {
                    colorIndex = (colorIndex + 2) % coloresPrincipales.length; 
                    c = coloresPrincipales[colorIndex];
                }
                colorEstrella = `rgba(${c.r}, ${c.g}, ${c.b},`;
            } else {
                colorEstrella = `rgba(255, 255, 255,`;
                radioDestello = 16; 
            }

            let gradiente = ctx.createRadialGradient(xReal, yReal, 2, xReal, yReal, radioDestello);
            gradiente.addColorStop(0, `${colorEstrella} ${factorBrillo})`);
            gradiente.addColorStop(0.3, `${colorEstrella} ${factorBrillo * 0.4})`);
            gradiente.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = gradiente;
            ctx.beginPath();
            ctx.arc(xReal, yReal, radioDestello, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(xReal, yReal, musicaSonando ? 4 * (factorRitmo * 0.9) : 4, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    requestAnimationFrame(loopAnimacion);
}

function verificarInteraccionEstrella(clientX, clientY) {
    // Evitar que se reproduzca música si se hace click sobre algún modal interactivo activo
    if(document.getElementById("overlay-mensaje").style.display === "flex" || 
       document.getElementById("overlay-logros").style.display === "flex") {
        return;
    }

    estrellasDatos.forEach(est => {
        if (!est.desbloqueada) return;

        let xReal = est.x * canvas.width;
        let yReal = est.y * canvas.height;
        let distancia = Math.sqrt((clientX - xReal) ** 2 + (clientY - yReal) ** 2);
        
        if (distancia < 35) {
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            estrellasDatos.forEach(e => {
                let aud = document.getElementById(e.audioId);
                if(aud) { aud.pause(); aud.currentTime = 0; }
            });
            
            let audioNode = document.getElementById(est.audioId);
            if (audioNode) {
                if (!fuentesAudio[est.audioId]) {
                    try {
                        let source = audioCtx.createMediaElementSource(audioNode);
                        source.connect(analyser);
                        analyser.connect(audioCtx.destination);
                        fuentesAudio[est.audioId] = true; 
                    } catch (err) {
                        fuentesAudio[est.audioId] = true;
                    }
                }
                audioNode.play().catch(err => console.log("Error de reproducción: ", err));
            }
        }
    });
}

window.addEventListener('click', (e) => verificarInteraccionEstrella(e.clientX, e.clientY));
window.addEventListener('touchstart', (e) => {
    if(e.touches.length > 0) {
        verificarInteraccionEstrella(e.touches[0].clientX, e.touches[0].clientY);
    }
});


// =========================================================================
// LÓGICA DE INTERACTIVOS: MODALES, TROFEOS Y PERSISTENCIA DE SOMBRAS
// =========================================================================

function abrirMensaje(apartado) {
    let datos = MENSAJES_APARTADOS[apartado];
    document.getElementById("texto-mensaje").innerText = datos.texto;
    
    let contenedor = document.getElementById("contenedor-imagenes-trofeo");
    contenedor.innerHTML = ""; // Limpiar antes de renderizar
    
    datos.items.forEach(item => {
        let img = document.createElement("img");
        img.classList.add("trofeo-item");
        
        // Verifica si la imagen ya fue recolectada previamente para dejar fijada la Sombra
        if(estadoTrofeos[item.id] === 'sombra') {
            img.src = item.sombra;
        } else {
            img.src = item.normal;
            // Solo si está normal se le puede dar click para iniciar el evento
            img.onclick = function() {
                recolectarTrofeo(item.id, item.normal, item.sombra, img);
            };
        }
        contenedor.appendChild(img);
    });

    document.getElementById("overlay-mensaje").style.display = "flex";
}

function cerrarMensaje() {
    document.getElementById("overlay-mensaje").style.display = "none";
}

function recolectarTrofeo(id, rutaNormal, rutaSombra, elementoImgOriginal) {
    let overlayEfecto = document.getElementById("efecto-trofeo-pantalla");
    let imgAnimada = document.getElementById("imagen-trofeo-animada");
    
    imgAnimada.src = rutaNormal;
    overlayEfecto.style.display = "flex"; // Se muestra a pantalla completa

    // El trofeo se agranda y el destello brilla durante 4 segundos exactos
    setTimeout(() => {
        overlayEfecto.style.display = "none"; 
        
        // La imagen cambia a su sombra inmediatamente en el mismo tamaño y posición
        elementoImgOriginal.src = rutaSombra;
        elementoImgOriginal.onclick = null; // Desactivar futuros clicks
        
        estadoTrofeos[id] = 'sombra'; // Guardar estado de manera fija
        
        // Si es la primera imagen recolectada del primer apartado, aparece el botón flotante blanco
        if (!yaMostroBotonLogros) {
            yaMostroBotonLogros = true;
            document.getElementById("boton-logros-flotante").classList.remove("oculto-total");
        }
        
        // Agregar de forma automática la versión normal al casillero de Logros correspondientes
        let slot = document.getElementById(`logro-slot-${id}`);
        if(slot) {
            slot.innerHTML = `<img src="${rutaNormal}" alt="Logro ${id}">`;
        }
    }, 4000);
}

function abrirLogros() {
    document.getElementById("overlay-logros").style.display = "flex";
}

function cerrarLogros() {
    document.getElementById("overlay-logros").style.display = "none";
}

// =========================================================================
// FUNCIONES EXCLUSIVAS PARA LA CINEMÁTICA FINAL (CORAZÓN Y GALAXIA)
// =========================================================================

function dispararSecuenciaCorazon() {
    FASE_ACTUAL = "CORAZON_LINEA";
    
    let barraColumnas = document.querySelector('.contenedor-columnas');
    if (barraColumnas) {
        barraColumnas.classList.add('ocultar-suave');
    }
    
    inicializarDatosGalaxia();
}

function obtenerCoordenadaCorazon(t) {
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    return { x: x, y: -y };
}

function maniobrarCinematicaCorazon() {
    if (FASE_ACTUAL !== "CORAZON_LINEA" && FASE_ACTUAL !== "CORAZON_LLENO") return;

    let centroX = canvas.width / 2;
    let centroY = canvas.height / 2;
    let escala = Math.min(canvas.width, canvas.height) * 0.022; 

    if (FASE_ACTUAL === "CORAZON_LINEA") {
        progresoCorazonLinea += 0.005; 
        if (progresoCorazonLinea >= 1) {
            progresoCorazonLinea = 1;
            FASE_ACTUAL = "CORAZON_LLENO";
        }
    } else if (FASE_ACTUAL === "CORAZON_LLENO") {
        progresoCorazonLleno += 0.004; 
        if (progresoCorazonLleno >= 1) {
            progresoCorazonLleno = 1;
            ejecutarExplosionBlanca();
        }
    }

    ctx.save();
    ctx.shadowBlur = 25;
    ctx.shadowColor = "#ff69b4"; 
    ctx.strokeStyle = "rgba(255, 105, 180, 0.9)";
    ctx.lineWidth = 4;

    ctx.beginPath();
    let pasos = 200;
    let limitePasos = pasos * progresoCorazonLinea;

    for (let i = 0; i <= limitePasos; i++) {
        let t = -Math.PI + (Math.PI * 2 * (i / pasos));
        let pos = obtenerCoordenadaCorazon(t);
        let rx = centroX + pos.x * escala;
        let ry = centroY + pos.y * escala;

        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
    ctx.restore();

    if (progresoCorazonLleno > 0) {
        ctx.save();
        let gradienteInterno = ctx.createRadialGradient(centroX, centroY, 2, centroX, centroY, escala * 18);
        gradienteInterno.addColorStop(0, `rgba(255, 192, 203, ${progresoCorazonLleno * 0.95})`);
        gradienteInterno.addColorStop(0.4, `rgba(255, 105, 180, ${progresoCorazonLleno * 0.5})`);
        gradienteInterno.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradienteInterno;
        ctx.beginPath();
        for (let i = 0; i <= pasos; i++) {
            let t = -Math.PI + (Math.PI * 2 * (i / pasos));
            let pos = obtenerCoordenadaCorazon(t);
            ctx.lineTo(centroX + pos.x * escala, centroY + pos.y * escala);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

function ejecutarExplosionBlanca() {
    FASE_ACTUAL = "EXPLOSION";
    let flash = document.getElementById('capa-explosion');
    
    flash.classList.add('activa');

    setTimeout(() => {
        FASE_ACTUAL = "GALAXIA";
        opacidadFondoOriginal = 0; 
        
        flash.classList.remove('activa');
        flash.classList.add('desvanecer');
    }, 250);
}

function inicializarDatosGalaxia() {
    polvoGalaxia = [];
    
    let coloresNebulosa = [
        {r: 120, g: 40, b: 210},   
        {r: 155, g: 60, b: 235},   
        {r: 75, g: 25, b: 160},    
        {r: 35, g: 15, b: 90},     
        {r: 210, g: 130, b: 240},  
        {r: 245, g: 235, b: 255}   
    ];

    for (let i = 0; i < 550; i++) {
        let angulo = Math.random() * Math.PI * 2;
        let distancia = Math.pow(Math.random(), 1.8) * (Math.max(canvas.width, canvas.height) * 0.55);
        let colorElegido = coloresNebulosa[Math.floor(Math.random() * coloresNebulosa.length)];

        polvoGalaxia.push({
            angulo: angulo,
            distancia: distancia,
            anguloBase: angulo,
            distanciaBase: distancia,
            distanciaObjetivo: distancia,
            anguloObjetivo: angulo,
            tamano: Math.random() * 2.2 + 0.4,
            velocidadRotacionBase: Math.random() * 0.0003 + 0.0001, 
            direccionRotacion: Math.random() > 0.5 ? 1 : -1,
            alfa: Math.random() * 0.6 + 0.2,
            brilloFactor: Math.random() * 0.004 + 0.001, 
            direccionBrillo: Math.random() > 0.5 ? 1 : -1,
            colorOriginal: colorElegido,
            colorActual: { ...colorElegido }
        });
    }
}

function dibujarNuevaGalaxia(musicaSonando, intensidadMedia, intensidadRitmo) {
    let centroX = canvas.width / 2;
    let centroY = canvas.height / 2;

    if (opacidadGalaxia < 1) opacidadGalaxia += 0.005;

    polvoGalaxia.forEach(p => {
        p.alfa += p.brilloFactor * p.direccionBrillo;
        if (p.alfa >= 0.88 || p.alfa <= 0.12) p.direccionBrillo *= -1;

        p.anguloObjetivo += p.velocidadRotacionBase * p.direccionRotacion;

        if (musicaSonando) {
            let factorExpansion = Math.sin(Date.now() * 0.0015 + p.distanciaBase) * (intensidadRitmo * 0.08);
            p.distanciaObjetivo = p.distanciaBase + factorExpansion;

            p.colorActual.r = p.colorActual.r * 0.95 + (p.colorOriginal.r + Math.sin(Date.now() * 0.001) * (intensidadMedia * 0.25)) * 0.05;
            p.colorActual.g = p.colorActual.g * 0.95 + (p.colorOriginal.g + Math.cos(Date.now() * 0.001) * (intensidadMedia * 0.15)) * 0.05;
            p.colorActual.b = p.colorActual.b * 0.95 + (p.colorOriginal.b + Math.sin(Date.now() * 0.002) * (intensidadMedia * 0.25)) * 0.05;
        } else {
            p.distanciaObjetivo = p.distanciaObjetivo * 0.98 + p.distanciaBase * 0.02;
            
            p.colorActual.r = p.colorActual.r * 0.98 + p.colorOriginal.r * 0.02;
            p.colorActual.g = p.colorActual.g * 0.98 + p.colorOriginal.g * 0.02;
            p.colorActual.b = p.colorActual.b * 0.98 + p.colorOriginal.b * 0.02;
        }

        p.angulo += (p.anguloObjetivo - p.angulo) * 0.08;
        p.distancia += (p.distanciaObjetivo - p.distancia) * 0.08;

        let x = centroX + Math.cos(p.angulo) * p.distancia;
        let y = centroY + Math.sin(p.angulo) * p.distancia;

        let r = Math.max(0, Math.min(255, p.colorActual.r));
        let g = Math.max(0, Math.min(255, p.colorActual.g));
        let b = Math.max(0, Math.min(255, p.colorActual.b));

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alfa * opacidadGalaxia})`;
        ctx.beginPath();
        ctx.arc(x, y, p.tamano, 0, Math.PI * 2);
        ctx.fill();
    });
}