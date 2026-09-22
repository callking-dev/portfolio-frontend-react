import { useMemo, useState } from 'react'
import './App.css'

type ModuleKey = 'overview' | 'mm' | 'qm' | 'pp' | 'ewm' | 'sd' | 'fi'

type ModuleView = {
  code: string
  label: string
  title: string
  subtitle: string
  icon: string
  accent: string
  process: string
  objects: string[]
  next: ModuleKey
}

type LessonStep = {
  title: string
  action: string
  check: string
  result: string
}

type StageInterface = {
  transaction: string
  title: string
  description: string
  fields: [string, string][]
  action: string
  result: string
}

type Scenario = {
  id: number
  title: string
  area: string
  module: ModuleKey
  modules: string
  problem: string
  analystGoal: string
  outcome: string
}

const screenByModule: Record<string, { transaction: string; pageTitle: string; subtitle: string; fields: [string, string][]; tabs: string[]; flow: string[] }> = {
  MM: { transaction: 'ME53N', pageTitle: 'Visualizar solicitud de pedido', subtitle: 'SOLPED 100045 · Principio activo PA-2408', fields: [['Solicitante', 'Abastecimiento farmacéutico'], ['Centro', 'R001 · Planta Renca'], ['Material', 'PA-2408 · Principio activo'], ['Cantidad', '250 KG'], ['Fecha de entrega', '30.09.2026'], ['Grupo de compras', 'G01 · Materias primas']], tabs: ['Datos básicos', 'Asignación', 'Estrategia de liberación', 'Textos'], flow: ['SOLPED creada', 'Datos maestros validados', 'Aprobación de compra', 'Orden de compra creada', 'OC enviada al proveedor', 'Entrada de mercancías', 'Inspección QM', 'Factura verificada', 'Documento FI', 'Pago al proveedor'] },
  QM: { transaction: 'QA03', pageTitle: 'Visualizar lote de inspección', subtitle: 'Lote 40001234 · PA-2408 · Recepción 49000043', fields: [['Material', 'PA-2408 · Principio activo'], ['Lote proveedor', 'PA-2408-09'], ['Centro', 'R001 · Planta Renca'], ['Tipo de inspección', '01 · Recepción de mercancía'], ['Stock actual', '250 KG · Calidad'], ['Vencimiento', '30.09.2028']], tabs: ['Resumen', 'Características', 'Resultados', 'Decisión de empleo'], flow: ['Recepción registrada', 'Lote de inspección creado', 'Stock en calidad', 'Muestras planificadas', 'Resultados registrados', 'Resultados evaluados', 'Decisión de empleo', 'Stock liberado o rechazado', 'Aviso a MM, PP y EWM'] },
  PP: { transaction: 'CO03', pageTitle: 'Visualizar orden de producción', subtitle: 'Orden 1000789 · Producto terminado PT-100', fields: [['Material', 'PT-100 · Comprimidos 500 mg'], ['Centro', 'R001 · Planta Renca'], ['Cantidad objetivo', '10.000 UN'], ['Versión fabricación', 'VF-03 · Vigente'], ['Fecha inicio', '01.10.2026'], ['Estado', 'Liberada · REL']], tabs: ['Cabecera', 'Componentes', 'Operaciones', 'Costos'], flow: ['Demanda identificada', 'Planificación MRP', 'Orden planificada', 'Orden de producción creada', 'BOM y disponibilidad validadas', 'Orden liberada', 'Salida de componentes', 'Operaciones confirmadas', 'Entrada de producto terminado', 'Control QM y cierre CO'] },
  EWM: { transaction: '/SCWM/MON', pageTitle: 'Monitor de almacén', subtitle: 'Almacén R001 · Flujo de recepción PA-2408', fields: [['Almacén', 'R001 · Materias primas'], ['Tipo de stock', 'Calidad'], ['Ubicación origen', 'RECEIVING'], ['Ubicación destino', 'MP-A-03-02'], ['Lote', 'PA-2408-09'], ['Cantidad', '250 KG']], tabs: ['Resumen', 'Tareas de almacén', 'Stock', 'Unidades de manipulación'], flow: ['Entrega entrante recibida', 'Unidad de manipulación creada', 'Tarea de ubicación', 'Ubicación confirmada', 'Stock en calidad', 'Lote liberado por QM', 'Orden de picking', 'Picking confirmado', 'Salida de mercancías', 'Inventario actualizado'] },
  SD: { transaction: 'VA03', pageTitle: 'Visualizar pedido de cliente', subtitle: 'Pedido 2000345 · Distribuidora Farmacias Chile', fields: [['Cliente', '100045 · Distribuidora FC'], ['Área de ventas', 'CL01 · Farmacéutica'], ['Material', 'PT-100 · Comprimidos 500 mg'], ['Cantidad', '1.200 UN'], ['Fecha entrega', '08.10.2026'], ['Condición entrega', 'Estándar · Z1']], tabs: ['Resumen', 'Posiciones', 'Embalaje', 'Condiciones', 'Flujo de documentos'], flow: ['Pedido creado', 'Datos de cliente validados', 'Disponibilidad ATP', 'Fecha confirmada', 'Entrega creada', 'Picking en EWM', 'Salida de mercancías', 'Factura emitida', 'Documento FI', 'Cobro y cierre'] },
  'FI/CO': { transaction: 'FB03', pageTitle: 'Visualizar documento contable', subtitle: 'Documento 1900004567 · Sociedad CL01 · Ejercicio 2026', fields: [['Sociedad', 'CL01 · Saval Chile'], ['Fecha documento', '22.09.2026'], ['Clase documento', 'RE · Factura proveedor'], ['Moneda', 'CLP'], ['Referencia', '45000041 · OC'], ['Centro de costo', 'CC-410 · Operaciones']], tabs: ['Resumen', 'Posiciones', 'Impuestos', 'Moneda local', 'Entorno'], flow: ['Documento logístico', 'Factura recibida', 'Verificación de factura', 'Asiento FI generado', 'Partida abierta de proveedor', 'Pago ejecutado', 'Costos imputados a CO', 'Conciliación MM-FI', 'Cierre contable'] },
}

const stageTransactions: Record<string, string[]> = {
  MM: ['ME51N', 'MM03', 'ME54N', 'ME21N', 'ME22N', 'MIGO', 'QA32', 'MIRO', 'FB03', 'F110'],
  QM: ['MIGO', 'QA03', 'MMBE', 'QP01', 'QE51N', 'QE01', 'QA11', 'MIGO', 'IQ03'],
  PP: ['MD04', 'MD01', 'MD12', 'CO01', 'CS03', 'CO02', 'MIGO', 'CO11N', 'MIGO', 'KKS2'],
  EWM: ['/SCWM/PRDI', '/SCWM/PRDI', '/SCWM/MON', '/SCWM/MON', 'QA11', '/SCWM/MON', '/SCWM/PRDO', '/SCWM/TO_CONF', 'VL02N', '/SCWM/MON'],
  SD: ['VA01', 'XD03', 'CO09', 'VA02', 'VL01N', '/SCWM/MON', 'VL02N', 'VF01', 'FB03', 'FBL5N'],
  'FI/CO': ['MIGO', 'MIRO', 'MRBR', 'FB03', 'FBL1N', 'F110', 'KO03', 'F.13', 'F.16'],
}

function getStageInterface(code: string, index: number, label: string): StageInterface {
  const moduleFields: Record<string, [string, string][]> = {
    MM: [['Documento', index < 3 ? 'SOLPED 100045' : 'OC 45000041'], ['Material', 'PA-2408 · Principio activo'], ['Centro', 'R001 · Planta Renca'], ['Estado', index === 2 ? 'Pendiente de aprobación' : 'En proceso']],
    QM: [['Lote', 'PA-2408-09'], ['Material', 'PA-2408 · Principio activo'], ['Centro', 'R001 · Planta Renca'], ['Estado', index > 6 ? 'Liberado' : 'En inspección']],
    PP: [['Orden', '1000789'], ['Material', 'PT-100 · Comprimidos 500 mg'], ['Centro', 'R001 · Planta Renca'], ['Estado', index > 8 ? 'Terminada' : 'En ejecución']],
    EWM: [['Almacén', 'R001 · Materias primas'], ['Lote', 'PA-2408-09'], ['Ubicación', index > 5 ? 'MP-A-03-02' : 'RECEIVING'], ['Estado', index > 8 ? 'Confirmado' : 'Pendiente']],
    SD: [['Pedido', '2000345'], ['Cliente', '100045 · Distribuidora FC'], ['Material', 'PT-100 · Comprimidos 500 mg'], ['Estado', index > 8 ? 'Cerrado' : 'En proceso']],
    'FI/CO': [['Documento', '1900004567'], ['Sociedad', 'CL01 · Saval Chile'], ['Referencia', '45000041 · OC'], ['Estado', index > 7 ? 'Conciliado' : 'Pendiente']],
  }
  return {
    transaction: stageTransactions[code]?.[index] ?? 'S4HANA',
    title: label,
    description: `Pantalla simulada para ejecutar y comprobar la etapa “${label}”.`,
    fields: moduleFields[code] ?? [['Módulo', code], ['Etapa', label], ['Documento', 'Simulado'], ['Estado', 'En proceso']],
    action: index === 0 ? 'Abrir el documento origen y verificar los datos maestros antes de continuar.' : 'Revisar los campos, ejecutar la acción disponible y comprobar el documento generado.',
    result: index === 0 ? 'Documento identificado y listo para la siguiente validación.' : `La etapa “${label}” queda registrada y alimenta la siguiente etapa del flujo.`,
  }
}

function getTabDetails(code: string, tab: string) {
  const details: Record<string, Record<string, { title: string; description: string; items: string[] }>> = {
    MM: {
      'Datos básicos': { title: 'Datos básicos de la SOLPED', description: 'Información principal que origina la necesidad de compra.', items: ['Material PA-2408', 'Cantidad 250 KG', 'Centro R001', 'Solicitante: Abastecimiento'] },
      Asignación: { title: 'Asignación contable y logística', description: 'Define dónde se consume la compra y cómo se imputará.', items: ['Centro de costo CC-410', 'Almacén MP-01', 'Cuenta de mayor 610100', 'Categoría de imputación K'] },
      'Estrategia de liberación': { title: 'Aprobaciones del documento', description: 'La SOLPED no avanza hasta completar la estrategia configurada.', items: ['Nivel 1 · Jefatura de Compras · Pendiente', 'Monto: CLP 8.750.000', 'Regla: compras sobre CLP 5.000.000', 'Siguiente acción: solicitar liberación'] },
      Textos: { title: 'Textos y observaciones', description: 'Notas que acompañan el requerimiento y orientan al proveedor.', items: ['Uso: fabricación de PT-100', 'Certificado de análisis requerido', 'Entrega en bodega de materias primas', 'Adjuntos: ficha técnica'] },
    },
    QM: {
      Resumen: { title: 'Resumen del lote de inspección', description: 'Vista general del material recibido y su condición actual.', items: ['Lote PA-2408-09', 'Stock actual: 250 KG en calidad', 'Proveedor: Laboratorios Andinos', 'Inspección abierta'] },
      Características: { title: 'Características de inspección', description: 'Controles que deben ejecutarse antes de liberar el lote.', items: ['Identidad · Obligatorio', 'Pureza · Obligatorio', 'Humedad · Tolerancia 2%', 'Microbiología · Laboratorio externo'] },
      Resultados: { title: 'Resultados registrados', description: 'Evidencia analítica capturada por el área de Calidad.', items: ['Identidad: Conforme', 'Pureza: Pendiente', 'Humedad: Conforme', 'Última muestra: 22.09.2026'] },
      'Decisión de empleo': { title: 'Decisión de empleo', description: 'Determina si el lote queda disponible para producción.', items: ['Estado: Pendiente de aprobación', 'Destino: Stock libre o rechazo', 'Responsable: Jefe de Calidad', 'Impacto: MM · PP · EWM'] },
    },
    PP: {
      Cabecera: { title: 'Cabecera de orden', description: 'Datos generales para planificar y controlar la fabricación.', items: ['Producto PT-100', 'Cantidad 10.000 UN', 'Centro R001', 'Estado: REL · Liberada'] },
      Componentes: { title: 'Componentes de la BOM', description: 'Materiales que la orden debe consumir para fabricar el producto.', items: ['PA-2408 · 250 KG', 'EXC-100 · 18 KG', 'ENV-500 · 10.000 UN', 'Componente PA-2408: stock en QM'] },
      Operaciones: { title: 'Operaciones y confirmaciones', description: 'Secuencia de actividades y tiempos de fabricación.', items: ['10 · Pesaje', '20 · Mezcla', '30 · Compresión', '40 · Acondicionamiento'] },
      Costos: { title: 'Costos de la orden', description: 'Comparación entre estándar, consumo real y desviaciones.', items: ['Costo estándar: CLP 4.850.000', 'Costo real: pendiente', 'Centro de costo: CC-410', 'Variación: revisar al cierre'] },
    },
  }
  const fallback = { title: `${tab} del módulo ${code}`, description: 'Información simulada para analizar el documento y sus integraciones.', items: ['Datos disponibles para consulta', 'Estado del documento', 'Responsable del proceso', 'Siguiente validación'] }
  const tabDetails = details[code]?.[tab] ?? fallback
  const guidanceLabels = ['IDENTIFICAR', 'VALIDAR', 'IMPACTO', 'SIGUIENTE']
  return { ...tabDetails, items: tabDetails.items.map((item, index) => `${guidanceLabels[index] ?? 'REVISAR'} · ${item}`) }
}

const modules: ModuleView[] = [
  {
    code: 'MM',
    label: 'Compras',
    title: 'Material Management',
    subtitle: 'Abastecimiento, recepción e inventario',
    icon: 'bi-cart3',
    accent: 'teal',
    process: 'Procure to Pay',
    objects: ['Solicitud de pedido', 'Orden de compra', 'Entrada de mercancías', 'Factura'],
    next: 'qm',
  },
  {
    code: 'QM',
    label: 'Calidad',
    title: 'Quality Management',
    subtitle: 'Inspección y liberación de lotes',
    icon: 'bi-shield-check',
    accent: 'amber',
    process: 'Quality',
    objects: ['Lote de inspección', 'Resultados', 'Stock de calidad', 'Decisión de empleo'],
    next: 'ewm',
  },
  {
    code: 'PP',
    label: 'Producción',
    title: 'Production Planning',
    subtitle: 'Fabricación y consumo de componentes',
    icon: 'bi-box-seam',
    accent: 'coral',
    process: 'Plan to Produce',
    objects: ['Orden de producción', 'Lista de materiales', 'Consumo', 'Producto terminado'],
    next: 'qm',
  },
  {
    code: 'EWM',
    label: 'Bodega',
    title: 'Extended Warehouse',
    subtitle: 'Ubicación, picking y trazabilidad física',
    icon: 'bi-boxes',
    accent: 'blue',
    process: 'Warehouse',
    objects: ['Almacén', 'Ubicación', 'Movimiento', 'Picking'],
    next: 'pp',
  },
  {
    code: 'SD',
    label: 'Ventas',
    title: 'Sales & Distribution',
    subtitle: 'Pedido, despacho y facturación comercial',
    icon: 'bi-truck',
    accent: 'violet',
    process: 'Order to Cash',
    objects: ['Pedido de cliente', 'Entrega', 'Picking', 'Factura'],
    next: 'fi',
  },
  {
    code: 'FI/CO',
    label: 'Finanzas',
    title: 'Financial Accounting',
    subtitle: 'Documentos contables y costos',
    icon: 'bi-calculator',
    accent: 'green',
    process: 'Record to Report',
    objects: ['Documento contable', 'Cuenta por pagar', 'Centro de costo', 'Costo de producto'],
    next: 'overview',
  },
]

const flow = [
  { key: 'mm', code: 'MM', label: 'Comprar', icon: 'bi-cart3' },
  { key: 'qm', code: 'QM', label: 'Inspeccionar', icon: 'bi-shield-check' },
  { key: 'ewm', code: 'EWM', label: 'Almacenar', icon: 'bi-boxes' },
  { key: 'pp', code: 'PP', label: 'Producir', icon: 'bi-box-seam' },
  { key: 'sd', code: 'SD', label: 'Despachar', icon: 'bi-truck' },
  { key: 'fi', code: 'FI/CO', label: 'Contabilizar', icon: 'bi-calculator' },
]

const keyTerms = [
  { term: 'SOLPED', label: 'Solicitud de pedido', module: 'MM', detail: 'Necesidad interna que inicia el abastecimiento antes de la orden de compra.' },
  { term: 'OC / PO', label: 'Orden de compra', module: 'MM', detail: 'Documento formal enviado al proveedor y sujeto a aprobación.' },
  { term: 'EM / GR', label: 'Entrada de mercancías', module: 'MM · FI', detail: 'Recepción física que puede actualizar stock, QM y contabilidad.' },
  { term: 'Lote', label: 'Trazabilidad', module: 'QM · EWM', detail: 'Identifica una partida y permite controlar calidad, vencimiento y movimientos.' },
  { term: 'BOM', label: 'Lista de materiales', module: 'PP', detail: 'Componentes necesarios para fabricar un producto terminado.' },
  { term: 'Stock calidad', label: 'Estado de stock', module: 'QM', detail: 'Material recibido que aún no puede utilizarse hasta su liberación.' },
]

const scenarios: Scenario[] = [
  { id: 1, title: 'SOLPED sin aprobación', area: 'Abastecimiento', module: 'mm', modules: 'MM · FI', problem: 'Una solicitud de principio activo supera el monto permitido y permanece pendiente.', analystGoal: 'Revisar estrategia de liberación, aprobador y datos maestros.', outcome: 'SOLPED aprobada y lista para generar la OC.' },
  { id: 2, title: 'Factura con diferencia de precio', area: 'Cuentas por pagar', module: 'fi', modules: 'MM · FI', problem: 'La factura del proveedor no coincide con la orden ni con la entrada de mercancías.', analystGoal: 'Comparar OC, EM y factura antes de liberar el pago.', outcome: 'Diferencia documentada y factura bloqueada o corregida.' },
  { id: 3, title: 'Lote retenido por Calidad', area: 'Control de calidad', module: 'qm', modules: 'MM · QM', problem: 'El lote recibido aparece físicamente en planta, pero no puede consumirse.', analystGoal: 'Seguir el lote de inspección, resultados y decisión de empleo.', outcome: 'Lote liberado o rechazado con trazabilidad.' },
  { id: 4, title: 'Stock en ubicación incorrecta', area: 'Bodega', module: 'ewm', modules: 'MM · QM · EWM', problem: 'El sistema informa stock, pero el operario no encuentra el pallet.', analystGoal: 'Rastrear centro, almacén, ubicación, lote y tareas de movimiento.', outcome: 'Stock conciliado y ubicación física corregida.' },
  { id: 5, title: 'Componente faltante en producción', area: 'Planificación', module: 'pp', modules: 'PP · MM · QM', problem: 'La orden de fabricación no puede liberarse porque falta una materia prima.', analystGoal: 'Revisar BOM, disponibilidad, stock de calidad y fecha de compra.', outcome: 'Orden reprogramada o componente abastecido.' },
  { id: 6, title: 'Consumo mayor al estándar', area: 'Producción', module: 'pp', modules: 'PP · MM · CO', problem: 'La orden consumió más materia prima que la cantidad definida en la BOM.', analystGoal: 'Comparar consumo real, versión de fabricación y costo de la orden.', outcome: 'Desviación explicada y costo actualizado o corregido.' },
  { id: 7, title: 'Pedido sin disponibilidad', area: 'Ventas', module: 'sd', modules: 'SD · MM · QM · EWM', problem: 'Un cliente solicita producto, pero el stock libre no cubre la cantidad.', analystGoal: 'Verificar ATP, lotes liberados, fecha de producción y despacho.', outcome: 'Fecha confirmada o pedido parcial correctamente comunicado.' },
  { id: 8, title: 'Factura no genera documento FI', area: 'Facturación', module: 'sd', modules: 'SD · FI', problem: 'La entrega fue despachada, pero la factura no se contabiliza.', analystGoal: 'Revisar condiciones, cuentas de ingreso, impuestos y errores de interfaz.', outcome: 'Factura contabilizada o incidencia derivada con evidencia.' },
  { id: 9, title: 'Costo de producto inconsistente', area: 'Control de gestión', module: 'fi', modules: 'PP · FI · CO', problem: 'El costo estándar no coincide con el costo real de fabricación.', analystGoal: 'Seguir consumos, actividades, centros de costo y variaciones.', outcome: 'Desviación explicada para cierre y reporte gerencial.' },
  { id: 10, title: 'Material nuevo no permite compra', area: 'Datos maestros', module: 'mm', modules: 'MM · PP · QM · EWM', problem: 'Un material nuevo no aparece disponible para el centro de planta.', analystGoal: 'Validar vistas, unidad, lote, planificación, compras y almacén.', outcome: 'Material extendido correctamente o solicitud derivada a datos maestros.' },
]

const lessonSteps: Record<string, LessonStep[]> = {
  MM: [
    { title: 'Entender la necesidad', action: 'Revisa la SOLPED: material, cantidad, centro, fecha y aprobador.', check: '¿La necesidad está aprobada y el material existe como dato maestro?', result: 'SOLPED lista para convertirse en una orden de compra.' },
    { title: 'Validar la orden', action: 'Compara proveedor, precio, moneda, plazo y estrategia de liberación de la OC.', check: '¿La OC coincide con la SOLPED y tiene las aprobaciones requeridas?', result: 'Orden de compra enviada al proveedor.' },
    { title: 'Registrar la recepción', action: 'Verifica cantidad, lote, fecha de vencimiento y centro antes de registrar la EM.', check: '¿La recepción debe quedar en stock libre, bloqueado o de calidad?', result: 'Documento material generado; QM y FI reciben el impacto.' },
    { title: 'Cerrar el circuito', action: 'Relaciona recepción, factura y documento contable para comprobar el flujo MM-FI.', check: '¿La factura coincide con la OC y la entrada de mercancías?', result: 'Procure to Pay trazable y listo para pago.' },
  ],
  QM: [
    { title: 'Identificar el lote', action: 'Abre el lote de inspección y revisa material, proveedor, centro y especificaciones.', check: '¿El lote está correctamente vinculado a la recepción de MM?', result: 'Lote identificado y segregado en stock de calidad.' },
    { title: 'Registrar resultados', action: 'Carga resultados, muestras, tolerancias y observaciones del laboratorio.', check: '¿Todos los controles obligatorios tienen resultado válido?', result: 'Resultados completos para la decisión de empleo.' },
    { title: 'Tomar decisión', action: 'Evalúa liberar, rechazar o reprocesar el lote según los resultados.', check: '¿Existe evidencia suficiente y aprobación del responsable de Calidad?', result: 'Decisión de empleo registrada con trazabilidad.' },
    { title: 'Liberar disponibilidad', action: 'Confirma el cambio de stock y comunica el resultado a MM, EWM y PP.', check: '¿Producción y bodega pueden consumir el lote correcto?', result: 'Lote liberado o bloqueado sin ambigüedad operativa.' },
  ],
  PP: [
    { title: 'Revisar la demanda', action: 'Analiza producto, cantidad, fecha y centro en la planificación.', check: '¿Existe disponibilidad de componentes y capacidad de producción?', result: 'Necesidad convertida en una propuesta de fabricación.' },
    { title: 'Validar la BOM', action: 'Compara la lista de materiales, versión de fabricación y cantidades.', check: '¿Los componentes y las unidades corresponden al producto?', result: 'Orden de producción preparada para liberación.' },
    { title: 'Ejecutar consumos', action: 'Sigue la salida de materias primas por lote y la confirmación de operaciones.', check: '¿El consumo real coincide con la orden y el lote autorizado?', result: 'Consumos registrados y trazables hacia MM/EWM.' },
    { title: 'Registrar terminado', action: 'Confirma la producción, lote de producto y controles QM asociados.', check: '¿El producto terminado queda en el estado de stock correcto?', result: 'Producto terminado disponible para liberación y almacenamiento.' },
  ],
  EWM: [
    { title: 'Ubicar la recepción', action: 'Comprueba almacén, tipo de stock, lote y ubicación propuesta.', check: '¿La ubicación es compatible con el material y su condición de calidad?', result: 'Tarea de almacén creada para guardar el lote.' },
    { title: 'Confirmar movimiento', action: 'Sigue la tarea de movimiento desde recepción hasta la ubicación final.', check: '¿La cantidad física coincide con la cantidad del sistema?', result: 'Stock ubicado y trazable por centro, almacén y lote.' },
    { title: 'Preparar picking', action: 'Revisa entrega, estrategia de extracción, lote y fecha de vencimiento.', check: '¿El picking respeta FIFO/FEFO y el stock liberado?', result: 'Picking listo para confirmación.' },
    { title: 'Cerrar despacho', action: 'Confirma salida y relaciona el movimiento físico con SD y FI.', check: '¿El inventario y la entrega quedan sincronizados?', result: 'Despacho confirmado con documento material.' },
  ],
  SD: [
    { title: 'Validar el pedido', action: 'Revisa cliente, material, cantidad, precio, fecha y condiciones.', check: '¿El maestro de cliente y material permite procesar la venta?', result: 'Pedido comercial creado y disponible para promesa.' },
    { title: 'Comprobar disponibilidad', action: 'Analiza stock liberado, lote, fecha y reglas de entrega.', check: '¿MM, QM y EWM tienen stock apto para el pedido?', result: 'Entrega preparada con cantidad y lote confirmados.' },
    { title: 'Despachar', action: 'Coordina picking, salida de mercancías y trazabilidad del lote.', check: '¿La salida actualiza inventario y deja evidencia logística?', result: 'Entrega despachada y stock actualizado.' },
    { title: 'Facturar', action: 'Verifica precios, impuestos, condiciones y documento contable.', check: '¿La factura coincide con lo entregado y alimenta FI?', result: 'Order to Cash cerrado y contabilizado.' },
  ],
  'FI/CO': [
    { title: 'Identificar el impacto', action: 'Relaciona el documento logístico con sociedad, cuentas y fecha contable.', check: '¿El movimiento de MM, SD o PP tiene documento FI?', result: 'Origen del asiento contable identificado.' },
    { title: 'Revisar el documento', action: 'Comprueba cuentas, importes, moneda, impuestos y centro de costo.', check: '¿El documento refleja el hecho económico correcto?', result: 'Documento contable consistente con el proceso operativo.' },
    { title: 'Analizar costos', action: 'Sigue la orden, centro de costo y costo de producto en CO.', check: '¿Los costos de producción se imputaron al objeto correcto?', result: 'Costo trazable para análisis y control de gestión.' },
    { title: 'Conciliar y cerrar', action: 'Compara documentos MM, SD, FI y CO antes del cierre.', check: '¿Existen diferencias, documentos pendientes o errores de interfaz?', result: 'Ciclo documentado y preparado para cierre.' },
  ],
}

const detailByKey: Record<Exclude<ModuleKey, 'overview'>, ModuleView> = Object.fromEntries(modules.map((module) => [module.code === 'FI/CO' ? 'fi' : module.code.toLowerCase(), module])) as Record<Exclude<ModuleKey, 'overview'>, ModuleView>

function App() {
  const [activeModule, setActiveModule] = useState<ModuleKey>('overview')
  const [completedSteps, setCompletedSteps] = useState(1)
  const [search, setSearch] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null)

  const activeView = activeModule === 'overview' ? null : detailByKey[activeModule]
  const filteredObjects = useMemo(() => {
    if (!activeView || !search.trim()) return activeView?.objects ?? []
    const needle = search.toLowerCase()
    const screenValues = screenByModule[activeView.code].fields.flat().join(' ').toLowerCase()
    const hasContextMatch = screenValues.includes(needle)
    return hasContextMatch ? activeView.objects : activeView.objects.filter((object) => object.toLowerCase().includes(needle))
  }, [activeView, search])

  const selectModule = (key: ModuleKey) => {
    setActiveModule(key)
    setActiveScenario(null)
    setSearch('')
  }

  const openScenario = (scenario: Scenario) => {
    setActiveScenario(scenario)
    setActiveModule(scenario.module)
    setSearch('')
  }

  const advanceLesson = () => {
    setCompletedSteps((current) => Math.min(current + 1, flow.length))
    setShowToast(true)
    window.setTimeout(() => setShowToast(false), 2400)
  }

  return (
    <main className="sap-app">
      <aside className="sap-sidebar">
        <div className="sap-brand"><span className="sap-brand-mark">S</span><span>SAP LAB</span></div>
        <div className="sap-tenant"><span className="live-dot" /> Saval training tenant<br /><small>Mandante 100 · Sandbox</small></div>
        <nav className="sap-nav" aria-label="Navegacion de modulos">
          <button className={activeModule === 'overview' ? 'sap-nav-link active' : 'sap-nav-link'} onClick={() => selectModule('overview')}><i className="bi bi-grid-1x2" /> Cockpit</button>
          <p>PROCESOS</p>
          {modules.map((module) => {
            const key = module.code === 'FI/CO' ? 'fi' : module.code.toLowerCase() as ModuleKey
            return <button className={activeModule === key ? 'sap-nav-link active' : 'sap-nav-link'} key={module.code} onClick={() => selectModule(key)}><i className={`bi ${module.icon}`} /><span>{module.code}</span><small>{module.label}</small></button>
          })}
        </nav>
        <div className="sap-sidebar-foot"><span>LEARNING MODE</span><strong>6 módulos conectados</strong><div className="progress"><div className="progress-bar" style={{ width: `${(completedSteps / flow.length) * 100}%` }} /></div></div>
      </aside>

      <section className="sap-main">
        <header className="sap-topbar"><div><span className="sap-breadcrumb">SAP LAB / {activeView?.code ?? 'COCKPIT'}</span><h1>{activeView?.title ?? 'Operations cockpit'}</h1></div><div className="top-actions"><button className="btn btn-light border"><i className="bi bi-question-circle" /> Ayuda</button><button className="avatar" aria-label="Usuario activo">CS</button></div></header>

        {activeModule === 'overview' ? <>
          <section className="welcome-band"><div><span className="section-kicker">RUTA DE APRENDIZAJE · LABORATORIO</span><h2>Del requerimiento<br /><em>al documento SAP.</em></h2><p>Practica el flujo operativo de una empresa farmacéutica conectando compras, calidad, bodega, producción, ventas y finanzas.</p><button className="btn btn-dark" onClick={() => selectModule('mm')}>Comenzar con MM <i className="bi bi-arrow-right" /></button></div><div className="welcome-orbit"><span>MM</span><span>QM</span><span>PP</span><span>FI</span><strong>S/4</strong></div></section>
          <section className="lesson-progress"><div className="d-flex justify-content-between align-items-center mb-3"><div><span className="section-kicker">CASO GUIADO</span><h2>Fabricar y liberar un medicamento</h2></div><span className="lesson-count">{completedSteps} / {flow.length} pasos</span></div><div className="flow-track">{flow.map((item, index) => <button key={item.code} className={index < completedSteps ? 'flow-step done' : 'flow-step'} onClick={() => selectModule(item.key as ModuleKey)}><span className="flow-number">{index < completedSteps ? <i className="bi bi-check2" /> : `0${index + 1}`}</span><i className={`bi ${item.icon}`} /><strong>{item.code}</strong><small>{item.label}</small></button>)}</div></section>
          <section className="case-grid"><article className="case-card case-primary"><span className="section-kicker">ESCENARIO REALISTA</span><h3>Recepción de un principio activo</h3><p>El proveedor entrega el lote PA-2408. Tu tarea es asegurar que no llegue a producción antes de que Calidad lo libere.</p><div className="case-meta"><span><i className="bi bi-box" /> Lote PA-2408</span><span><i className="bi bi-building" /> Centro R001</span><span><i className="bi bi-calendar3" /> 22 Sep 2026</span></div><button className="btn btn-outline-dark" onClick={() => selectModule('mm')}>Abrir caso <i className="bi bi-arrow-up-right" /></button></article><article className="case-card"><span className="section-kicker">CONCEPTO CLAVE</span><div className="concept-icon"><i className="bi bi-diagram-3" /></div><h3>SAP no son módulos aislados</h3><p>Un cambio en MM puede afectar QM, EWM y FI. Aprende a mapear consumidores, datos y pruebas antes de configurar.</p><button className="text-button" onClick={advanceLesson}>Marcar como aprendido <i className="bi bi-check2-circle" /></button></article></section>
          <section className="glossary-section"><div className="panel-heading"><div><span className="section-kicker">VOCABULARIO SAP</span><h2>Palabras que desbloquean el proceso</h2></div><span className="lesson-count">6 conceptos base</span></div><div className="glossary-grid">{keyTerms.map((item) => <article className="term-card" key={item.term}><div className="term-top"><strong>{item.term}</strong><span>{item.module}</span></div><h3>{item.label}</h3><p>{item.detail}</p></article>)}</div></section>
          <section className="scenario-section"><div className="panel-heading"><div><span className="section-kicker">BANCO DE CASOS</span><h2>10 situaciones para practicar</h2><p className="scenario-intro">Selecciona un caso para abrir su módulo, pantalla SAP, documentos y ruta de análisis.</p></div><span className="lesson-count">10 escenarios</span></div><div className="scenario-grid">{scenarios.map((scenario) => <button className="scenario-card" key={scenario.id} onClick={() => openScenario(scenario)}><div className="scenario-card-top"><span className="scenario-number">{String(scenario.id).padStart(2, '0')}</span><span className="scenario-module">{scenario.modules}</span></div><span className="scenario-area">{scenario.area}</span><h3>{scenario.title}</h3><p>{scenario.problem}</p><span className="scenario-open">Simular caso <i className="bi bi-arrow-up-right" /></span></button>)}</div></section>
        </> : <ModuleWorkspace key={`${activeModule}-${activeScenario?.id ?? 'module'}`} view={activeView!} scenario={activeScenario} objects={filteredObjects} search={search} onSearch={setSearch} onNext={() => selectModule(activeView!.next)} onAdvance={advanceLesson} />}

        <footer className="sap-footer"><span><i className="bi bi-circle-fill" /> Sistema de entrenamiento · Datos simulados</span><span>Última sincronización: ahora</span></footer>
        {showToast && <div className="toast show sap-toast" role="status"><div className="toast-body"><i className="bi bi-check-circle-fill" /> Progreso guardado en tu ruta de aprendizaje.</div></div>}
      </section>
    </main>
  )
}

type ModuleWorkspaceProps = { view: ModuleView; scenario: Scenario | null; objects: string[]; search: string; onSearch: (value: string) => void; onNext: () => void; onAdvance: () => void }

function ModuleWorkspace({ view, scenario, objects, search, onSearch, onNext, onAdvance }: ModuleWorkspaceProps) {
  const steps = [...lessonSteps[view.code].map((step, index) => {
    const stage = getStageInterface(view.code, index, screenByModule[view.code].flow[index])
    return { ...step, action: `${stage.transaction} · ${step.action} Campos: ${stage.fields.map(([field, value]) => `${field}: ${value}`).join(' · ')}` }
  }), ...screenByModule[view.code].flow.slice(lessonSteps[view.code].length).map((label, index) => {
    const stage = getStageInterface(view.code, index + lessonSteps[view.code].length, label)
    return { title: label, action: `${stage.transaction} · ${stage.action} Campos: ${stage.fields.map(([field, value]) => `${field}: ${value}`).join(' · ')}`, check: `Verifica ${stage.fields.map(([field]) => field.toLowerCase()).join(', ')} antes de continuar.`, result: stage.result }
  })]
  const screen = screenByModule[view.code]
  const [activeStep, setActiveStep] = useState(0)
  const [activeTab, setActiveTab] = useState(screen.tabs[0])
  const step = steps[activeStep]
  const tabDetails = getTabDetails(view.code, activeTab)

  return <div className="module-workspace">
    <div className={`module-hero ${view.accent}`}><div><span className="section-kicker">MÓDULO {view.code} · {view.process}</span><h2>{scenario?.title ?? view.subtitle}</h2><p>{scenario?.problem ?? 'Explora el ciclo del documento y entiende qué información viaja hacia los módulos relacionados.'}</p></div><div className="module-symbol"><i className={`bi ${view.icon}`} /><strong>{view.code}</strong></div></div>
    <section className="analyst-lab"><div className="analyst-heading"><div><span className="section-kicker">SIMULACIÓN DEL ANALISTA</span><h3>Cómo abordar este caso paso a paso</h3><p>Lee la acción, responde la pregunta de control y compara el resultado esperado.</p></div><span className="lesson-count">Paso {activeStep + 1} / {steps.length}</span></div><div className="analyst-steps">{steps.map((item, index) => <button key={item.title} className={index === activeStep ? 'analyst-step active' : index < activeStep ? 'analyst-step complete' : 'analyst-step'} onClick={() => setActiveStep(index)}><span>{index < activeStep ? <i className="bi bi-check2" /> : `0${index + 1}`}</span><strong>{item.title}</strong></button>)}</div><div className="analyst-card"><div className="analyst-card-icon"><i className="bi bi-person-workspace" /></div><div className="analyst-copy"><span className="section-kicker">ACCIÓN EN EL SISTEMA</span><h4>{step.action}</h4><div className="analyst-check"><i className="bi bi-crosshair2" /><span><strong>Pregunta de control:</strong> {step.check}</span></div><div className="analyst-result"><i className="bi bi-arrow-return-right" /><span><strong>Resultado esperado:</strong> {step.result}</span></div></div><div className="analyst-actions"><button className="btn btn-sm btn-outline-secondary" disabled={activeStep === 0} onClick={() => setActiveStep((current) => current - 1)}><i className="bi bi-arrow-left" /></button>{activeStep === steps.length - 1 ? <button className="btn btn-sm btn-dark" onClick={onAdvance}>Completar caso <i className="bi bi-check2" /></button> : <button className="btn btn-sm btn-dark" onClick={() => setActiveStep((current) => current + 1)}>Siguiente <i className="bi bi-arrow-right" /></button>}</div></div></section>
    <section className="sap-screen"><div className="sap-screen-top"><div className="sap-command"><i className="bi bi-terminal" /><span>{screen.transaction}</span><i className="bi bi-chevron-down" /></div><div className="sap-screen-tools"><button title="Guardar"><i className="bi bi-save2" /></button><button title="Atrás"><i className="bi bi-arrow-left" /></button><button title="Salir"><i className="bi bi-box-arrow-right" /></button><span className="sap-system">S4H · R001 · 100</span></div></div><div className="sap-screen-heading"><div><span className="section-kicker">SAP FIORI / GUI SIMULADA</span><h3>{screen.pageTitle}</h3><p>{screen.subtitle}</p></div><span className="sap-screen-status"><i className="bi bi-circle-fill" /> Solo lectura</span></div><div className="sap-tabs">{screen.tabs.map((tab) => <button className={activeTab === tab ? 'active' : ''} key={tab} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div><div className="sap-screen-body"><div className="sap-form"><div className="form-section-label">{tabDetails.title.toUpperCase()} <i className="bi bi-chevron-up" /></div><p className="sap-tab-description">{tabDetails.description}</p><div className="sap-tab-items">{tabDetails.items.map((item) => <div className="sap-tab-item" key={item}><i className="bi bi-check2-square" /><span>{item}</span></div>)}</div><div className="sap-fields">{activeTab === screen.tabs[0] && screen.fields.map(([label, value]) => <label key={label}><span>{label}</span><strong>{value}</strong></label>)}</div><div className="sap-message"><i className="bi bi-info-circle" /><span><strong>Mensaje del sistema:</strong> Documento simulado para entrenamiento. Valida siempre el alcance y la configuración real.</span></div></div><div className="sap-document-flow"><div className="form-section-label">FLUJO DE DOCUMENTOS</div>{screen.flow.map((item, index) => <div className={index === activeStep ? 'doc-flow-item active' : 'doc-flow-item'} key={item}><span>{index + 1}</span><div><strong>{item}</strong><small>{index === activeStep ? 'Paso actual' : index < activeStep ? 'Completado' : 'Siguiente control'}</small></div>{index < activeStep && <i className="bi bi-check-circle-fill" />}</div>)}</div></div><div className="sap-screen-footer"><span><i className="bi bi-keyboard" /> F1 Ayuda · F3 Atrás · F8 Ejecutar</span><span>Cliente 100 · Usuario TRAINING</span></div></section>
    <div className="workspace-grid"><section className="workspace-main"><div className="panel-heading"><div><span className="section-kicker">VISTA DE TRABAJO</span><h3>Documentos de {view.label.toLowerCase()}</h3></div><button className="btn btn-primary"><i className="bi bi-plus-lg" /> Crear documento</button></div><div className="toolbar"><div className="input-group"><span className="input-group-text"><i className="bi bi-search" /></span><input className="form-control" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar documento, material o centro" /></div><button className="btn btn-outline-secondary"><i className="bi bi-funnel" /> Filtros</button></div><div className="search-feedback">{search ? <><i className={`bi ${objects.length ? 'bi-check-circle-fill found' : 'bi-x-circle no-result'}`} /> {objects.length ? `${objects.length} documento(s) encontrado(s) para “${search}”` : `No se encontraron documentos para “${search}”`}</> : 'Consulta simulada · prueba con PA-2408, R001, lote o una palabra del documento.'}</div><div className="table-responsive"><table className="table align-middle sap-table"><thead><tr><th>Documento</th><th>Descripción</th><th>Estado</th><th>Última actualización</th><th /></tr></thead><tbody>{objects.length ? objects.map((object, index) => <tr key={object}><td><strong>{view.code === 'MM' ? `45000${index + 41}` : `${view.code}-${2408 + index}`}</strong><small>{view.objects[index % view.objects.length]}</small></td><td>{object}<small>{index === 0 ? 'Principio activo · PA-2408' : 'Material farmacéutico'}</small></td><td><span className={`status-pill ${index === 0 ? 'warning' : 'success'}`}>{index === 0 ? 'Pendiente' : 'Completado'}</span></td><td>Hoy, {index + 9}:2{index}</td><td><button className="icon-button" aria-label={`Abrir ${object}`}><i className="bi bi-three-dots-vertical" /></button></td></tr>) : <tr><td colSpan={5} className="empty-state"><i className="bi bi-search" /><strong>Sin resultados</strong><span>Prueba con otro documento, material, centro o lote.</span></td></tr>}</tbody></table></div></section><aside className="workspace-aside"><div className="aside-card"><span className="section-kicker">INTEGRACIÓN</span><h3>Conecta con</h3><div className="integration-list"><span><b className="integration-badge">{view.next.toUpperCase()}</b> Siguiente módulo</span><span><b className="integration-badge dark">FI</b> Impacto contable</span><span><b className="integration-badge light">API</b> Sistemas externos</span></div></div><div className="aside-card practice-card"><span className="section-kicker">PRÁCTICA GUIADA</span><h3>¿Qué revisarías primero?</h3><p>Identifica usuario, centro, material, lote, documento y comportamiento esperado antes de proponer una solución.</p><button className="btn btn-dark w-100" onClick={onAdvance}>Completar paso <i className="bi bi-arrow-right" /></button></div></aside></div>
    <div className="next-module"><div><span className="section-kicker">SIGUIENTE PASO</span><h3>Continúa con la integración del proceso</h3></div><button className="btn btn-outline-dark" onClick={onNext}>Abrir siguiente módulo <i className="bi bi-arrow-right" /></button></div>
  </div>
}

export default App
