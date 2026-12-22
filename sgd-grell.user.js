// ==UserScript==
// @name         Mejoras Informática GRELL - SGD
// @author       Angel Mendoza - Oficina de Cómputo GRELL
// @description  Mejoras visuales y funcionales para optimizar la gestión documental y la experiencia de usuario del SGD GRELL.
// @namespace    grell/informatica/sgd
// @version      1.7.6
// @match        https://sgdgrll.regionlalibertad.gob.pe/sgd/*
// @match        https://sgd.regionlalibertad.gob.pe/sgd/*
// @run-at       document-idle
// @require      https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js
// @homepageURL  https://github.com/amendozacuv2/sgd-grell-funcionesextras
// @updateURL    https://raw.githubusercontent.com/amendozacuv2/sgd-grell-funcionesextras/main/sgd-grell.user.js
// @downloadURL  https://raw.githubusercontent.com/amendozacuv2/sgd-grell-funcionesextras/main/sgd-grell.user.js
// @grant        none
// ==/UserScript==

// FUNCIÓN PARA CEBRA, TABLA, ALINEACIÓN
(() => {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        /* Texto completo, alineado arriba a la izquierda */
        .dataTables_wrapper tbody td,
        .toolTipTabla,
        .toolTipTablaDlg {
            text-align: left !important;
            vertical-align: top !important;
            overflow: visible !important;
            text-overflow: clip !important;
            white-space: normal !important;
        }

        /* Estilo cebra: filas blancas y azul claro */
        .dataTables_wrapper tbody tr:nth-child(even):not(.row_selected):not(.selected) > td {
            background-color: #eef4fa !important;
        }

        /* Ocultar tooltips personalizados */
        .divTipTable {
            display: none !important;
        }
    `;

    document.head.appendChild(style);
})();

// FUNCIÓN: ACCIONES DESPUÉS DE ESTADO (EMISIÓN Y RECEPCIÓN)
(() => {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        /* Recepción */
        #myTableFixed_wrapper table.dataTable tr {
            display: grid !important;
            grid-template-columns: 4% 4% 15% 8% 10% 12% 23% 10% 7% 7%;
        }

        /* Emisión */
        #myTableFixedED_wrapper table.dataTable tr {
            display: grid !important;
            grid-template-columns: 4% 10% 4% 7% 8% 22% 14% 8% 10% 6% 7%;
        }

        /* Acciones al final, después de Estado */
        #myTableFixed_wrapper tr > :nth-child(6),
        #myTableFixedED_wrapper tr > :nth-child(2) {
            order: 1;
        }

        /* Ajustar celdas a las columnas */
        #myTableFixed_wrapper table.dataTable tr > *,
        #myTableFixedED_wrapper table.dataTable tr > * {
            width: auto !important;
            min-width: 0 !important;
            box-sizing: border-box;
            overflow-wrap: anywhere;
        }
    `;

    document.head.appendChild(style);
})();

// FUNCIÓN: HABILITAR SELECCIÓN DE TEXTO Y ATAJOS DE TECLADO EN TODO EL SGD
(() => {
    'use strict';

    const atajos = new Set(['a', 'c', 'v', 'x', 'z', 'y', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'home', 'end']);
    const navegacion = new Set(['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'home', 'end']);
    const campos = 'input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="tel"], input[type="url"], textarea';

    // Permitir la selección de texto mediante el mouse.
    const style = document.createElement('style');
    style.textContent = `
        input, textarea, td, th, label, [contenteditable="true"] {
            user-select: text !important;
            -webkit-user-select: text !important;
        }
    `;
    document.head.appendChild(style);

    // Restaurar los atajos nativos sin cancelar su comportamiento.
    function gestionarAtajos(e) {
        const tecla = e.key.toLowerCase();
        const control = e.ctrlKey || e.metaKey;
        const campo = e.target;
        if (e.altKey || e.isComposing) return;

        // Ctrl + E: seleccionar todo el contenido del campo activo.
        if (control && !e.shiftKey && tecla === 'e' && campo.matches?.(campos) && !campo.disabled) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (e.type === 'keydown') campo.select();
            return;
        }

        // Conservar los atajos de edición, selección y navegación.
        if ((control && atajos.has(tecla)) || (e.shiftKey && navegacion.has(tecla))) {
            e.stopImmediatePropagation();
        }
    }

    // Interceptar los eventos antes de los manejadores internos del SGD.
    ['keydown', 'keypress', 'keyup'].forEach(tipo => {
        window.addEventListener(tipo, gestionarAtajos, true);
    });

    // Permitir las operaciones nativas del portapapeles y selección.
    ['copy', 'paste', 'cut', 'selectstart'].forEach(tipo => {
        window.addEventListener(tipo, e => e.stopImmediatePropagation(), true);
    });
})();

// FUNCIÓN: BLOQUE SUPERIOR FIJO EN EMISIÓN Y RECEPCIÓN
(() => {
    'use strict';

    const selector = '#divTablaRecepDocumenAdm .dataTables_scrollBody, #divTablaEmiDocumenAdm .dataTables_scrollBody';

    const style = document.createElement('style');
    style.textContent = `
        html:has(body.sgd-fijo), body.sgd-fijo {
            overflow: hidden !important;
        }
    `;
    document.head.appendChild(style);

    function ajustar() {
        const tabla = [...document.querySelectorAll(selector)]
            .find(el => el.getClientRects().length);

        document.body.classList.toggle('sgd-fijo', !!tabla);
        if (!tabla) return;

        const margen = tabla.closest('#divTablaRecepDocumenAdm') ? 80 : 30;
        const alto = Math.max(100, window.innerHeight - tabla.getBoundingClientRect().top - margen);

        tabla.style.setProperty('height', alto + 'px', 'important');
        tabla.style.setProperty('overflow-y', 'auto', 'important');
    }

    new MutationObserver(() => requestAnimationFrame(ajustar))
        .observe(document.body, { childList: true, subtree: true });

    window.addEventListener('resize', ajustar);
    document.addEventListener('click', () => requestAnimationFrame(ajustar));
    ajustar();
})();

// FUNCIÓN: ALINEAR COLUMNAS EN EMISIÓN Y RECEPCIÓN
(() => {
    'use strict';

    function alinearTablas() {
        ['myTableFixed', 'myTableFixedED'].forEach(id => {
            const wrapper = document.getElementById(id + '_wrapper');
            if (!wrapper) return;

            const cabecera = wrapper.querySelector('.dataTables_scrollHead table');
            const datos = wrapper.querySelector('.dataTables_scrollBody table');
            if (!cabecera || !datos) return;

            // Igualar el ancho real de ambas tablas.
            const ancho = cabecera.getBoundingClientRect().width;
            if (ancho) datos.style.setProperty('width', ancho + 'px', 'important');
        });
    }

    // Reajustar al cargar documentos o cambiar el tamaño.
    const actualizar = () => requestAnimationFrame(alinearTablas);

    new MutationObserver(actualizar).observe(document.body, {
        childList: true,
        subtree: true
    });

    window.addEventListener('resize', actualizar);
    actualizar();
})();

// FUNCIÓN: EXPORTAR DOCUMENTOS RECEPCIONADOS A EXCEL
(() => {
    'use strict';

    // Configuración del módulo de recepción.
    const CONFIG = {
        tabla: '#divTablaRecepDocumenAdm #myTableFixed',
        formulario: '#buscarDocumentoRecepBean',
        boton: 'sgd-exportar-recepcion',
        hoja: 'Recepción',
        archivo: 'SGD_Recepcion'
    };

    const CABECERAS = [
        'N°', 'F. EMISION', 'REMITENTE', 'TIPO DOC.',
        'N° DOCUMENTO', 'DESTINATARIO', 'ASUNTO',
        'NRO EXPEDIENTE', 'ESTADO', 'PRIORIDAD'
    ];

    const PRIORIDADES = {
        'editar documento': 'Normal',
        'editar documento urgente': 'Urgente',
        'editar documento muy urgente': 'Muy Urgente'
    };

    const limpiar = valor => String(valor ?? '').replace(/\s+/g, ' ').trim();
    const obtenerTabla = () => document.querySelector(CONFIG.tabla);

    // Identificar la prioridad mediante el botón original del SGD.
    function obtenerPrioridad(fila) {
        const boton = fila.cells[5]?.querySelector(
            'button[onclick*="editarDocumentoRecepClick"]'
        );

        if (!boton) return 'No identificada';

        const titulo = limpiar(
            boton.getAttribute('title') ||
            boton.getAttribute('data-original-title')
        ).toLowerCase();

        if (PRIORIDADES[titulo]) return PRIORIDADES[titulo];

        // Respaldo mediante las clases originales del botón.
        if (boton.classList.contains('btn-danger')) return 'Muy Urgente';
        if (boton.classList.contains('btn-warning')) return 'Urgente';
        if (boton.classList.contains('btn-success')) return 'Normal';

        return 'No identificada';
    }

    // Obtener los registros filtrados respetando el orden de DataTables.
    function obtenerFilas(tabla) {
        const settings = Array.from(window.jQuery?.fn?.dataTableSettings || [])
            .find(config => config.nTable === tabla);

        const filas = Array.isArray(settings?.aiDisplay)
            ? settings.aiDisplay.map(i => settings.aoData[i]?.nTr)
            : Array.from(tabla.tBodies[0]?.rows || []);

        return filas.filter(fila => fila?.cells.length >= 15);
    }

    // Generar el archivo Excel con los documentos cargados.
    function exportarExcel() {
        const tabla = obtenerTabla();

        if (!tabla) return alert('No se encontró la tabla de recepción.');
        if (typeof XLSX === 'undefined') return alert('Biblioteca Excel no disponible.');

        const filas = obtenerFilas(tabla);

        if (!filas.length) return alert('No existen documentos para exportar.');

        try {
            // Extraer las columnas originales y agregar la prioridad.
            const registros = filas.map((fila, indice) => [
                indice + 1,
                ...Array.from(fila.cells).slice(7, 15).map((celda, i) => {
                    const texto = limpiar(celda.textContent);
                    return i === 7 ? texto.replace(/^\d+_/, '') : texto;
                }),
                obtenerPrioridad(fila)
            ]);

            // Crear la hoja y aplicar negrita únicamente a las cabeceras.
            const hoja = XLSX.utils.aoa_to_sheet([CABECERAS, ...registros]);

            CABECERAS.forEach((_, c) => {
                hoja[XLSX.utils.encode_cell({ r: 0, c })].s = {
                    font: { bold: true }
                };
            });

            const libro = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(libro, hoja, CONFIG.hoja);

            // Nombre del archivo con fecha y hora local.
            const fecha = new Date();
            const dia = fecha.toLocaleDateString('sv-SE');
            const hora = fecha.toTimeString().slice(0, 8).replace(/:/g, '');

            XLSX.writeFile(libro, `${CONFIG.archivo}_${dia}_${hora}.xlsx`, {
                compression: true
            });

            console.info(`[SGD] ${registros.length} documentos exportados.`);

        } catch (error) {
            console.error('[SGD] Error de exportación:', error);
            alert('No se pudo generar el archivo Excel.');
        }
    }

    // Insertar el botón Exportar después de Seguimiento.
    function agregarBoton() {
        if (document.getElementById(CONFIG.boton)) return;
        if (!obtenerTabla()?.getClientRects().length) return;

        let contenedor = document.querySelector(CONFIG.formulario)?.parentElement;

        while (contenedor && contenedor !== document.body) {
            const seguimiento = Array.from(
                contenedor.querySelectorAll('button, a.btn, input[type="button"]')
            ).find(boton =>
                limpiar(boton.value || boton.textContent).toLowerCase() === 'seguimiento' &&
                boton.getClientRects().length
            );

            if (seguimiento) {
                const boton = document.createElement('button');

                boton.id = CONFIG.boton;
                boton.type = 'button';
                boton.className = seguimiento.className;
                boton.title = 'Exportar documentos recepcionados a Excel';
                boton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em"
         viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 2 4 4h-4zM8 11h2l2 3 2-3h2l-3 4.5 3 4.5h-2l-2-3-2 3H8l3-4.5z"/>
    </svg> Descargar listado
`;

                boton.addEventListener('click', evento => {
                    evento.preventDefault();
                    evento.stopPropagation();
                    exportarExcel();
                });

                // Ubicar el botón Exportar al extremo derecho de la barra original.
                const barra = seguimiento.closest('fieldset');

                if (!barra) return;

                barra.style.setProperty('display', 'flex', 'important');
                barra.style.setProperty('align-items', 'center', 'important');

                boton.style.setProperty('float', 'none', 'important');
                boton.style.setProperty('margin-left', 'auto', 'important');
                boton.style.setProperty('flex-shrink', '0', 'important');

                barra.appendChild(boton);

                return;
            }

            contenedor = contenedor.parentElement;
        }
    }

    // Detectar actualizaciones dinámicas sin duplicar el botón.
    let pendiente = false;

    function actualizar() {
        if (pendiente) return;

        pendiente = true;
        requestAnimationFrame(() => {
            pendiente = false;
            agregarBoton();
        });
    }

    new MutationObserver(actualizar).observe(document.body, {
        childList: true,
        subtree: true
    });

    actualizar();
})();

// FUNCIÓN: EXPORTAR DOCUMENTOS EMITIDOS A EXCEL
(() => {
    'use strict';

    // Configuración exclusiva del módulo de emisión.
    const CONFIG = {
        tabla: '#divTablaEmiDocumenAdm #myTableFixedED',
        boton: 'sgd-exportar-emision',
        hoja: 'Emisión',
        archivo: 'SGD_Emision'
    };

    const CABECERAS = [
        'N°', 'REFERENCIA ORIGEN', 'FECHA', 'TIPO DOC.',
        'N° DOCUMENTO', 'ASUNTO', 'DESTINATARIO',
        'ELABORADO POR', 'NRO EXPEDIENTE', 'ESTADO'
    ];

    const limpiar = valor => String(valor ?? '').replace(/\s+/g, ' ').trim();
    const obtenerTabla = () => document.querySelector(CONFIG.tabla);

    // Obtener los registros filtrados respetando el orden de DataTables.
    function obtenerFilas(tabla) {
        const settings = Array.from(window.jQuery?.fn?.dataTableSettings || [])
            .find(config => config.nTable === tabla);

        const filas = Array.isArray(settings?.aiDisplay)
            ? settings.aiDisplay.map(i => settings.aoData[i]?.nTr)
            : Array.from(tabla.tBodies[0]?.rows || []);

        return filas.filter(fila => fila?.cells.length >= 18);
    }

    // Generar el archivo Excel con los documentos emitidos.
    function exportarExcel() {
        const tabla = obtenerTabla();

        if (!tabla) return alert('No se encontró la tabla de emisión.');
        if (typeof XLSX === 'undefined') return alert('Biblioteca Excel no disponible.');

        const filas = obtenerFilas(tabla);

        if (!filas.length) return alert('No existen documentos para exportar.');

        try {
            // Extraer las 10 columnas visibles, sin acciones ni datos internos.
            const registros = filas.map(fila =>
                Array.from(fila.cells).slice(2, 12)
                    .map(celda => limpiar(celda.textContent))
            );

            // Crear la hoja y aplicar negrita únicamente a las cabeceras.
            const hoja = XLSX.utils.aoa_to_sheet([CABECERAS, ...registros]);

            CABECERAS.forEach((_, c) => {
                hoja[XLSX.utils.encode_cell({ r: 0, c })].s = {
                    font: { bold: true }
                };
            });

            const libro = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(libro, hoja, CONFIG.hoja);

            // Nombre del archivo con fecha y hora local.
            const fecha = new Date();
            const dia = fecha.toLocaleDateString('sv-SE');
            const hora = fecha.toTimeString().slice(0, 8).replace(/:/g, '');

            XLSX.writeFile(libro, `${CONFIG.archivo}_${dia}_${hora}.xlsx`, {
                compression: true
            });

            console.info(`[SGD] ${registros.length} documentos emitidos exportados.`);

        } catch (error) {
            console.error('[SGD] Error de exportación:', error);
            alert('No se pudo generar el archivo Excel.');
        }
    }

    // Insertar el botón Exportar entre Seguimiento y Salir.
    function agregarBoton() {
        if (document.getElementById(CONFIG.boton)) return;

        const tabla = obtenerTabla();

        if (!tabla?.getClientRects().length) return;

        let contenedor = tabla.parentElement;

        while (contenedor && contenedor !== document.body) {
            const botones = Array.from(
                contenedor.querySelectorAll('button, a.btn, input[type="button"]')
            ).filter(boton => boton.getClientRects().length);

            const seguimiento = botones.find(boton =>
                limpiar(boton.value || boton.textContent).toLowerCase() === 'seguimiento'
            );

            const salir = botones.find(boton =>
                limpiar(boton.value || boton.textContent).toLowerCase() === 'salir' &&
                boton.parentElement === seguimiento?.parentElement
            );

            if (seguimiento && salir) {
                const boton = document.createElement('button');

                boton.id = CONFIG.boton;
                boton.type = 'button';
                boton.className = seguimiento.className;
                boton.title = 'Exportar documentos emitidos a Excel';
                boton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em"
         viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 2 4 4h-4zM8 11h2l2 3 2-3h2l-3 4.5 3 4.5h-2l-2-3-2 3H8l3-4.5z"/>
    </svg> Descargar listado
`;

                boton.addEventListener('click', evento => {
                    evento.preventDefault();
                    evento.stopPropagation();
                    exportarExcel();
                });

                // Ubicar el botón Exportar al extremo derecho de la barra original.
                const barra = seguimiento.closest('fieldset');

                if (!barra) return;

                barra.style.setProperty('display', 'flex', 'important');
                barra.style.setProperty('align-items', 'center', 'important');

                boton.style.setProperty('float', 'none', 'important');
                boton.style.setProperty('margin-left', 'auto', 'important');
                boton.style.setProperty('flex-shrink', '0', 'important');

                barra.appendChild(boton);

                return;
            }

            contenedor = contenedor.parentElement;
        }
    }

    // Detectar actualizaciones dinámicas sin duplicar el botón.
    let pendiente = false;

    function actualizar() {
        if (pendiente) return;

        pendiente = true;

        requestAnimationFrame(() => {
            pendiente = false;
            agregarBoton();
        });
    }

    new MutationObserver(actualizar).observe(document.body, {
        childList: true,
        subtree: true
    });

    actualizar();
})();

// FUNCIÓN: BLOQUE SUPERIOR FIJO Y ALTURA DINÁMICA DE TABLAS
(() => {
    'use strict';

    const MODULOS = '#divTablaRecepDocumenAdm, #divTablaEmiDocumenAdm';
    const SELECTOR = ':is(' + MODULOS + ') .dataTables_scrollBody';
    const MARGEN_INFERIOR = 2;
    const raiz = document.documentElement;

    // Establecer una altura estable y eliminar el pie de página.
    const style = document.createElement('style');
    style.textContent = `
        html:has(body.sgd-fijo),
        body.sgd-fijo {
            overflow: hidden !important;
        }

        #bottomPanel {
            display: none !important;
        }

        body.sgd-fijo ${SELECTOR} {
            height: var(--sgd-altura-tabla, 470px) !important;
            max-height: none !important;
            box-sizing: border-box !important;
            overflow-y: auto !important;
        }
    `;
    document.head.appendChild(style);

    let tablaActual = null;
    let pendiente = false;
    let observados = new Set();

    const resizeObserver = new ResizeObserver(actualizar);

    // Eliminar alturas en línea que impidan aplicar nuestra configuración.
    function limpiarAltura() {
        if (tablaActual?.style.getPropertyPriority('height') === 'important') {
            tablaActual.style.removeProperty('height');
        }
    }

    // Vigilar exclusivamente la altura en línea de la tabla activa.
    const styleObserver = new MutationObserver(limpiarAltura);

    // Observar cambios de dimensiones en encabezados y controles.
    function observarControles(tabla) {
        const elementos = new Set(tabla
            ? tabla.closest(MODULOS).querySelectorAll(
                '.dataTables_scrollHead, .dataTables_info, .dataTables_paginate, .dataTables_scrollFoot, .alert'
            )
            : []);

        for (const elemento of observados) {
            if (!elementos.has(elemento)) resizeObserver.unobserve(elemento);
        }

        for (const elemento of elementos) {
            if (!observados.has(elemento)) resizeObserver.observe(elemento);
        }

        observados = elementos;
    }

    // Calcular la altura utilizando el espacio real del panel completo.
    function ajustar() {
        const tabla = [...document.querySelectorAll(SELECTOR)]
            .find(el => el.getClientRects().length > 0) || null;

        document.body.classList.toggle('sgd-fijo', Boolean(tabla));

        if (tablaActual !== tabla) {
            styleObserver.disconnect();
            tablaActual = tabla;

            if (tablaActual) {
                styleObserver.observe(tablaActual, {
                    attributes: true,
                    attributeFilter: ['style']
                });
            }
        }

        observarControles(tablaActual);

        if (!tablaActual) return;

        limpiarAltura();

        const panel = tablaActual.closest('.ui-panel')
            || tablaActual.closest(MODULOS);

        const rectTabla = tablaActual.getBoundingClientRect();
        const rectPanel = panel.getBoundingClientRect();

        // Reservar el espacio real del contador, alertas, bordes y márgenes.
        const espacioInferior = Math.max(0, rectPanel.bottom - rectTabla.bottom);

        const altura = Math.max(100, Math.floor(
            window.innerHeight - rectTabla.top
            - espacioInferior - MARGEN_INFERIOR
        )) + 'px';

        // Modificar únicamente cuando exista una diferencia real.
        if (raiz.style.getPropertyValue('--sgd-altura-tabla') !== altura) {
            raiz.style.setProperty('--sgd-altura-tabla', altura);
        }
    }

    // Agrupar actualizaciones para evitar recálculos innecesarios.
    function actualizar() {
        if (pendiente) return;
        pendiente = true;

        requestAnimationFrame(() => {
            pendiente = false;
            ajustar();
        });
    }

    // Detectar cambios de vista, consultas y eliminación de alertas.
    new MutationObserver(cambios => {
        if (!tablaActual || !tablaActual.isConnected ||
            cambios.some(cambio => !tablaActual.contains(cambio.target))) {
            actualizar();
        }
    }).observe(document.body, {
        childList: true,
        subtree: true
    });

    window.addEventListener('resize', actualizar);
    document.addEventListener('click', actualizar);

    actualizar();
})();

// FUNCIÓN: VERIFICADOR AUTOMÁTICO DE ACTUALIZACIONES
(() => {
    'use strict';

    const VERSION = GM_info.script.version;
    const URL = 'https://raw.githubusercontent.com/amendozacuv2/sgd-grell-funcionesextras/main/sgd-grell.user.js';
    const INTERVALO = 5 * 60 * 1000;
    const ID_AVISO = 'sgd-aviso-actualizacion';

    let consultando = false;
    let versionNotificada = null;

    // Estilos exclusivos de la notificación.
    const style = document.createElement('style');
    style.textContent = `
        #${ID_AVISO} {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 350px;
            max-width: calc(100vw - 40px);
            padding: 16px;
            background: #ffffff;
            border: 1px solid #337ab7;
            border-left: 4px solid #337ab7;
            border-radius: 5px;
            box-shadow: 0 4px 15px rgba(0,0,0,.18);
            z-index: 999999;
            color: #333;
            text-align: left;
            box-sizing: border-box;
        }

        #${ID_AVISO} .sgd-update-titulo {
            font-size: 15px;
            font-weight: bold;
            color: #337ab7;
            margin-bottom: 10px;
        }

        #${ID_AVISO} p {
            margin: 8px 0;
            font-size: 13px;
        }

        #${ID_AVISO} .sgd-update-acciones {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 15px;
        }
    `;

    document.head.appendChild(style);

    // Comparar versiones numéricas.
    function esNuevaVersion(remota, local) {
        const a = remota.split('.').map(Number);
        const b = local.split('.').map(Number);

        for (let i = 0; i < Math.max(a.length, b.length); i++) {
            const diferencia = (a[i] || 0) - (b[i] || 0);

            if (diferencia !== 0) return diferencia > 0;
        }

        return false;
    }

    // Mostrar una notificación por cada nueva versión.
    function mostrarAviso(version) {
        if (versionNotificada === version) return;

        document.getElementById(ID_AVISO)?.remove();
        versionNotificada = version;

        const aviso = document.createElement('div');
        aviso.id = ID_AVISO;
        aviso.setAttribute('role', 'status');

        aviso.innerHTML = `
            <div class="sgd-update-titulo">
                <span class="glyphicon glyphicon-download-alt"></span>
                Actualización disponible
            </div>

            <p>Existe una nueva versión de las funciones extras del SGD GRELL.</p>

            <p>
                Versión instalada: <strong>v${VERSION}</strong><br>
                Nueva versión: <strong>v${version}</strong>
            </p>

            <div class="sgd-update-acciones">
                <button type="button" class="btn btn-default btn-sm">
                    Más tarde
                </button>

                <a href="${URL}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="btn btn-primary btn-sm">
                    <span class="glyphicon glyphicon-refresh"></span>
                    Actualizar
                </a>
            </div>
        `;

        aviso.querySelector('button').addEventListener('click', () => {
            aviso.remove();
        });

        document.body.appendChild(aviso);
    }

    // Consultar directamente el repositorio público.
    async function verificar() {
        if (consultando || document.hidden) return;

        consultando = true;

        try {
            const respuesta = await fetch(URL, {
                method: 'GET',
                cache: 'no-store',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                signal: AbortSignal.timeout(10000)
            });

            if (!respuesta.ok) return;

            const contenido = await respuesta.text();

            const version = contenido.match(
                /^\/\/\s*@version\s+(\d+(?:\.\d+)*)\s*$/m
            )?.[1];

            if (version && esNuevaVersion(version, VERSION)) {
                mostrarAviso(version);
            }

        } catch (error) {
            console.debug('[SGD GRELL] No se pudo verificar la actualización:', error.message);
        } finally {
            consultando = false;
        }
    }

    // Verificación inicial y periódica.
    verificar();
    setInterval(verificar, INTERVALO);

    // Verificar al regresar a la pestaña.
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) verificar();
    });
})();



// FUNCIÓN: EXTRAS Y MEJORAS DEL SGD GRELL
(() => {
    'use strict';

    const VERSION = GM_info.script.version;
    const ID_BOTON = 'sgd-extras';
    const ID_MODAL = 'sgd-extras-modal';

    // Funciones adicionales disponibles.
    const FUNCIONES = [
        'Exportación de documentos emitidos a Excel.',
        'Exportación de documentos recepcionados a Excel, incluyendo su prioridad.',
        'Habilitación de atajos de teclado: copiar, pegar, cortar, seleccionar, deshacer y rehacer.',
        'Encabezados y filtros fijos durante el desplazamiento de los resultados.',
        'Reubicación de botones de acción al extremo derecho de las tablas.',
        'Visualización completa del texto, sin recortes.',
        'Mejor distribución y alineación automática de columnas.',
        'Filas con colores alternados para facilitar la lectura.',
        'Eliminación de ventanas emergentes que dificultaban la visualización.',
        'Compatibilidad con ambos dominios del Sistema de Gestión Documental.',
        'Ocultamiento del panel informativo inferior para mejorar la presentación visual.',
        'Actualizaciones automáticas.'
    ];

    // Estilos exclusivos de la cabecera y el modal.
    const style = document.createElement('style');
    style.textContent = `
        #headPanel_top #titulo_interno {
            width: 35% !important;
        }
        #headPanel_top #txt_nav {
            width: auto !important;
        }
        #headPanel_top td:has(> #${ID_BOTON}) {
            width: 1% !important;
            white-space: nowrap !important;
            vertical-align: middle !important;
            text-align: right !important;
        }
        #headPanel_top td:has(> #${ID_BOTON}) > button {
            display: inline-block !important;
            vertical-align: middle !important;
            white-space: nowrap !important;
            float: none !important;
        }
        #${ID_BOTON} {
            margin: 0 6px 0 0 !important;
        }
        #${ID_MODAL} .modal-dialog {
            width: 680px;
            max-width: calc(100% - 30px);
            margin: 30px auto;
        }
        #${ID_MODAL} .modal-title {
            font-size: 18px;
            font-weight: 600;
        }
        #${ID_MODAL} .modal-body {
            padding: 20px 25px;
            max-height: 55vh;
            overflow-y: auto;
            text-align: left;
        }
        #${ID_MODAL} ul {
            padding-left: 20px;
            margin: 0;
        }
        #${ID_MODAL} li {
            margin-bottom: 10px;
            line-height: 1.5;
        }
        #${ID_MODAL} li:last-child {
            margin-bottom: 0;
        }
        #${ID_MODAL} .sgd-extras-subtitulo {
            margin-top: 5px;
        }
        #${ID_MODAL} .sgd-extras-creditos {
            text-align: center;
            font-size: 12px;
            line-height: 1.6;
            margin-bottom: 12px;
            color: #555;
        }
    `;
    document.head.appendChild(style);

    // Crear el modal informativo.
    function crearModal() {
        const modal = document.createElement('div');
        modal.id = ID_MODAL;
        modal.className = 'modal fade';
        modal.tabIndex = -1;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-labelledby', 'sgd-extras-titulo');
        modal.setAttribute('aria-hidden', 'true');

        modal.innerHTML = `
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <button type="button" class="close" data-dismiss="modal" aria-label="Cerrar">
                            <span aria-hidden="true">&times;</span>
                        </button>
                        <h4 class="modal-title" id="sgd-extras-titulo">
                            <span class="glyphicon glyphicon-info-sign" aria-hidden="true"></span>
                            Funciones añadidas - SGD
                        </h4>
                        <div class="sgd-extras-subtitulo">
                            Gerencia Regional de Educación La Libertad
                        </div>
                    </div>
                    <div class="modal-body">
                        <ul>${FUNCIONES.map(texto => `<li>${texto}</li>`).join('')}</ul>
                    </div>
                    <div class="modal-footer">
                        <div class="sgd-extras-creditos">
                            &copy; <span class="sgd-extras-anio"></span>
                            <strong>GRELL</strong> (v${VERSION}) | Todos los derechos reservados.
                            <br>
                            Tecnología desarrollada por la Oficina de Cómputo
                            de la Gerencia Regional de Educación La Libertad.
                        </div>
                        <button type="button" class="btn btn-primary" data-dismiss="modal">
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        return modal;
    }

    // Abrir el modal mediante Bootstrap original del SGD.
    function abrirModal() {
        const $ = window.jQuery;

        if (typeof $?.fn?.modal !== 'function') {
            return alert('El componente de ventanas del SGD no está disponible.');
        }

        const modal = document.getElementById(ID_MODAL) || crearModal();
        modal.querySelector('.sgd-extras-anio').textContent = new Date().getFullYear();

        $(modal).modal({
            backdrop: true,
            keyboard: true,
            show: true
        });
    }

    // Insertar el botón Extras junto a Cerrar Sesión.
    function agregarBoton() {
        if (document.getElementById(ID_BOTON)) return;

        const fila = document.getElementById('txt_nav')?.closest('tr');
        const salir = fila?.querySelector('button[onclick*="salir("]');
        if (!salir) return;

        const boton = document.createElement('button');
        boton.id = ID_BOTON;
        boton.type = 'button';
        boton.className = salir.className;
        boton.title = 'Consultar las funciones adicionales del SGD';
        boton.setAttribute('aria-haspopup', 'dialog');
        boton.setAttribute('aria-controls', ID_MODAL);
        boton.innerHTML = '<span class="glyphicon glyphicon-plus-sign" aria-hidden="true"></span> Funciones Extras';

        boton.addEventListener('click', evento => {
            evento.preventDefault();
            evento.stopPropagation();
            abrirModal();
        });

        salir.insertAdjacentElement('beforebegin', boton);
    }

    // Detectar cambios dinámicos sin duplicar botones.
    let pendiente = false;

    function actualizar() {
        if (pendiente || document.getElementById(ID_BOTON)) return;
        pendiente = true;

        requestAnimationFrame(() => {
            pendiente = false;
            agregarBoton();
        });
    }

    new MutationObserver(actualizar).observe(document.body, {
        childList: true,
        subtree: true
    });

    agregarBoton();
})();