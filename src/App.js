import React, { useState, useRef, useEffect } from 'react'
import {
  Send,
  Bot,
  User,
  AlertCircle,
  CheckCircle,
  FileText,
  Download,
  Copy,
  History,
  Moon,
  Sun,
  HelpCircle,
} from 'lucide-react'

const TaxChatbot = () => {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: '¡Hola! Soy tu asistente de deducciones fiscales del SAT. Te ayudaré a calcular tus impuestos de forma correcta y sencilla.',
      timestamp: new Date(),
    },
    {
      type: 'bot',
      text: 'Para comenzar, ¿tienes tu RFC a la mano? Puedes proporcionármelo para un cálculo más preciso, o escribir "omitir" para continuar sin él.',
      timestamp: new Date(),
    },
  ])
  const [inputText, setInputText] = useState('')
  const [conversationState, setConversationState] = useState({
    step: 'rfc',
    data: {
      ingresos: [],
      deducciones: [],
      rfc: '',
      isrRetenido: 0,
    },
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [calculationHistory, setCalculationHistory] = useState([])
  const [lastResult, setLastResult] = useState(null)
  const messagesEndRef = useRef(null)

  // Cargar historial y preferencias del localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('taxCalculationHistory')
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedHistory) {
      setCalculationHistory(JSON.parse(savedHistory))
    }
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode))
    }
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Guardar historial cuando cambie
  useEffect(() => {
    if (calculationHistory.length > 0) {
      localStorage.setItem(
        'taxCalculationHistory',
        JSON.stringify(calculationHistory)
      )
    }
  }, [calculationHistory])

  // Guardar preferencia de modo oscuro
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
  }, [darkMode])

  // Validación de RFC mexicano
  const validarRFC = (rfc) => {
    const rfcPattern = /^([A-ZÑ&]{3,4})(\d{6})([A-Z0-9]{3})$/
    return rfcPattern.test(rfc.toUpperCase().replace(/\s/g, ''))
  }

  // Constantes del SAT
  const UMA_ANUAL = 41273.52
  const TOPE_5_UMA = 5 * UMA_ANUAL

  const ISR_TABLE = [
    { min: 0.01, max: 8952.49, cuota: 0.0, tasa: 0.0192 },
    { min: 8952.5, max: 75984.55, cuota: 171.88, tasa: 0.064 },
    { min: 75984.56, max: 133536.07, cuota: 4461.94, tasa: 0.1088 },
    { min: 133536.08, max: 155229.8, cuota: 10723.55, tasa: 0.16 },
    { min: 155229.81, max: 185852.57, cuota: 14194.54, tasa: 0.1792 },
    { min: 185852.58, max: 374837.88, cuota: 19682.13, tasa: 0.2136 },
    { min: 374837.89, max: 590795.99, cuota: 60049.4, tasa: 0.2352 },
    { min: 590796.0, max: 1127926.84, cuota: 110842.74, tasa: 0.3 },
    { min: 1127926.85, max: 1503902.46, cuota: 271981.99, tasa: 0.32 },
    { min: 1503902.47, max: 4511707.37, cuota: 392294.17, tasa: 0.34 },
    { min: 4511707.38, max: Infinity, cuota: 1414947.85, tasa: 0.35 },
  ]

  const COLEGIATURAS_TOPES = {
    preescolar: 14200.0,
    primaria: 12900.0,
    secundaria: 19900.0,
    profesional_tecnico: 17100.0,
    bachillerato: 24500.0,
  }

  const DEDUCCIONES_ADICIONALES = {
    transporte_escolar: { tope: 14200.0, exentoTope: true },
    lentes_graduados: { tope: null, exentoTope: false },
    seguro_gastos_medicos: { tope: null, exentoTope: false },
    gastos_funerarios: { tope: 31700.0, exentoTope: true },
  }

  const calcularISR = (baseGravable) => {
    if (baseGravable <= 0) return 0

    const fila =
      ISR_TABLE.find((f) => baseGravable >= f.min && baseGravable <= f.max) ||
      ISR_TABLE[ISR_TABLE.length - 1]
    const excedente = Math.max(0, baseGravable - fila.min)
    const impuesto = fila.cuota + excedente * fila.tasa

    return impuesto
  }

  const calcularSaldoFavor = (isrCalculado, isrRetenido) => {
    if (isrCalculado < 0) isrCalculado = 0
    const saldo = isrRetenido - isrCalculado
    return saldo
  }

  const procesarDeducciones = (ingresos, deducciones, isrRetenido = 0) => {
    const totalIngresos = ingresos.reduce((sum, ing) => sum + ing.monto, 0)

    let totalExentoTope = 0
    let totalSujetoTope = 0
    const detallesDeducciones = []

    deducciones.forEach((ded) => {
      let aceptado = 0
      let warnings = []
      let exentoTope = false

      if (!ded.cfdi) warnings.push('Sin CFDI: riesgo de rechazo')
      if (ded.efectivo) warnings.push('Pago en efectivo: no deducible')

      switch (ded.tipo) {
        case 'colegiatura':
          const tope = COLEGIATURAS_TOPES[ded.nivel] || 0
          aceptado = Math.min(ded.monto, tope)
          exentoTope = true
          if (!COLEGIATURAS_TOPES[ded.nivel])
            warnings.push('Nivel no reconocido')
          break

        case 'gastos_medicos':
          aceptado = ded.monto
          exentoTope = false
          break

        case 'aportacion_voluntaria':
          aceptado = ded.monto
          exentoTope = true
          break

        case 'donativo':
          const limiteDonativos = 0.07 * totalIngresos
          aceptado = Math.min(ded.monto, limiteDonativos)
          exentoTope = true
          break

        case 'intereses_hipotecarios':
          aceptado = ded.monto
          exentoTope = false
          break

        case 'transporte_escolar':
          aceptado = Math.min(
            ded.monto,
            DEDUCCIONES_ADICIONALES.transporte_escolar.tope
          )
          exentoTope = DEDUCCIONES_ADICIONALES.transporte_escolar.exentoTope
          break

        case 'lentes_graduados':
          aceptado = ded.monto
          exentoTope = DEDUCCIONES_ADICIONALES.lentes_graduados.exentoTope
          break

        case 'seguro_gastos_medicos':
          aceptado = ded.monto
          exentoTope = DEDUCCIONES_ADICIONALES.seguro_gastos_medicos.exentoTope
          break

        case 'gastos_funerarios':
          aceptado = Math.min(
            ded.monto,
            DEDUCCIONES_ADICIONALES.gastos_funerarios.tope
          )
          exentoTope = DEDUCCIONES_ADICIONALES.gastos_funerarios.exentoTope
          break

        default:
          aceptado = ded.monto
          exentoTope = false
      }

      if (ded.efectivo) aceptado = 0

      if (exentoTope) {
        totalExentoTope += aceptado
      } else {
        totalSujetoTope += aceptado
      }

      detallesDeducciones.push({
        tipo: ded.tipo,
        montoOriginal: ded.monto,
        montoAceptado: aceptado,
        warnings,
        exentoTope,
      })
    })

    const limite15Pct = 0.15 * totalIngresos
    const limiteTotalDeducciones = Math.min(TOPE_5_UMA, limite15Pct)
    const maxDeduccionesSujetas = Math.max(
      0,
      limiteTotalDeducciones - totalExentoTope
    )
    const deduccionesAceptadasSujetas = Math.min(
      totalSujetoTope,
      maxDeduccionesSujetas
    )
    const totalDeduccionesAceptadas =
      totalExentoTope + deduccionesAceptadasSujetas

    const baseGravable = Math.max(0, totalIngresos - totalDeduccionesAceptadas)
    const isr = calcularISR(baseGravable)
    const isrCalculado = isr
    const saldo = calcularSaldoFavor(isrCalculado, isrRetenido)

    const resultadoSaldo =
      saldo > 0 ? 'saldo a favor' : saldo < 0 ? 'ISR por pagar' : 'sin saldo'

    return {
      totalIngresos,
      totalDeduccionesOriginales: totalExentoTope + totalSujetoTope,
      totalDeduccionesAceptadas,
      baseGravable,
      isr: isrCalculado,
      isrRetenido,
      saldo,
      resultadoSaldo,
      detalles: detallesDeducciones,
      limites: {
        tope5UMA: TOPE_5_UMA,
        limite15Pct,
        limiteFinal: limiteTotalDeducciones,
      },
    }
  }

  const addBotMessage = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        type: 'bot',
        text,
        timestamp: new Date(),
      },
    ])
  }

  const addUserMessage = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        type: 'user',
        text,
        timestamp: new Date(),
      },
    ])
  }

  const handleUserInput = (text) => {
    addUserMessage(text)
    setIsProcessing(true)

    setTimeout(() => {
      processConversation(text)
      setIsProcessing(false)
    }, 500)
  }

  const processConversation = (userInput) => {
    const { step, data } = conversationState

    switch (step) {
      case 'rfc':
        const inputRFC = userInput.trim().toUpperCase()

        if (inputRFC === 'OMITIR' || inputRFC === 'NO') {
          setConversationState({
            step: 'ingresos',
            data: { ...data, rfc: '' },
          })
          addBotMessage('Perfecto, continuemos sin RFC.')
          addBotMessage(
            '¿Cuáles fueron tus ingresos anuales totales? Por favor ingresa el monto.'
          )
          return
        }

        if (!validarRFC(inputRFC)) {
          addBotMessage(
            'El RFC que ingresaste no parece válido. Un RFC tiene 12 o 13 caracteres. Ejemplo: XAXX010101000. Intenta nuevamente o escribe "omitir".'
          )
          return
        }

        setConversationState({
          step: 'ingresos',
          data: { ...data, rfc: inputRFC },
        })

        addBotMessage(`RFC registrado: ${inputRFC}`)
        addBotMessage('Ahora, ¿cuáles fueron tus ingresos anuales totales?')
        break

      case 'ingresos':
        const monto = parseFloat(userInput.replace(/[,$]/g, ''))
        if (isNaN(monto) || monto < 0) {
          addBotMessage('Por favor ingresa un monto válido. Ejemplo: 500000')
          return
        }

        const newData = {
          ...data,
          ingresos: [{ fuente: 'salario', monto }],
        }

        setConversationState({
          step: 'isr_retenido',
          data: newData,
        })

        addBotMessage(
          `Perfecto, registré ingresos por ${monto.toLocaleString('es-MX', {
            minimumFractionDigits: 2,
          })}`
        )
        addBotMessage(
          'Ahora, ¿cuánto ISR te retuvieron durante el año? (Si no sabes, puedes poner 0)'
        )
        break

      case 'isr_retenido':
        const isrRet = parseFloat(userInput.replace(/[,$]/g, ''))
        if (isNaN(isrRet) || isrRet < 0) {
          addBotMessage(
            'Por favor ingresa un monto válido para el ISR retenido.'
          )
          return
        }

        const dataConISR = {
          ...data,
          isrRetenido: isrRet,
        }

        setConversationState({
          step: 'preguntar_deducciones',
          data: dataConISR,
        })

        addBotMessage(
          `ISR retenido registrado: ${isrRet.toLocaleString('es-MX', {
            minimumFractionDigits: 2,
          })}`
        )
        addBotMessage(
          '¿Tienes deducciones que declarar? Puedo ayudarte con:\n• Colegiaturas\n• Gastos médicos\n• Donativos\n• Intereses hipotecarios\n• Aportaciones voluntarias\n• Transporte escolar\n• Lentes graduados\n• Seguros de gastos médicos\n• Gastos funerarios\n\nEscribe "sí" para agregar deducciones o "no" para calcular.'
        )
        break

      case 'preguntar_deducciones':
        if (userInput.toLowerCase().includes('no')) {
          mostrarResultados(data)
          return
        }

        setConversationState({
          step: 'tipo_deduccion',
          data,
        })

        addBotMessage(
          '¿Qué tipo de deducción deseas agregar? Opciones:\n• Colegiatura\n• Gastos médicos\n• Donativos\n• Intereses hipotecarios\n• Aportación voluntaria\n• Transporte escolar\n• Lentes graduados\n• Seguro de gastos médicos\n• Gastos funerarios'
        )
        break

      case 'tipo_deduccion':
        const tipoNormalizado = userInput.toLowerCase()
        let tipoValido = null

        if (tipoNormalizado.includes('colegiatura')) tipoValido = 'colegiatura'
        else if (
          tipoNormalizado.includes('medico') ||
          tipoNormalizado.includes('médico')
        )
          tipoValido = 'gastos_medicos'
        else if (tipoNormalizado.includes('donativo')) tipoValido = 'donativo'
        else if (
          tipoNormalizado.includes('hipoteca') ||
          tipoNormalizado.includes('interés')
        )
          tipoValido = 'intereses_hipotecarios'
        else if (
          tipoNormalizado.includes('aportacion') ||
          tipoNormalizado.includes('aportación') ||
          tipoNormalizado.includes('retiro')
        )
          tipoValido = 'aportacion_voluntaria'
        else if (tipoNormalizado.includes('transporte'))
          tipoValido = 'transporte_escolar'
        else if (
          tipoNormalizado.includes('lentes') ||
          tipoNormalizado.includes('anteojos')
        )
          tipoValido = 'lentes_graduados'
        else if (tipoNormalizado.includes('seguro'))
          tipoValido = 'seguro_gastos_medicos'
        else if (
          tipoNormalizado.includes('funeral') ||
          tipoNormalizado.includes('funerario')
        )
          tipoValido = 'gastos_funerarios'

        if (!tipoValido) {
          addBotMessage(
            'No reconocí ese tipo de deducción. Por favor elige una de las opciones listadas o escribe "ayuda" para más información.'
          )
          return
        }

        setConversationState({
          step: 'monto_deduccion',
          data: { ...data, deduccionActual: { tipo: tipoValido } },
        })

        if (tipoValido === 'colegiatura') {
          addBotMessage(
            '¿De qué nivel educativo? (preescolar, primaria, secundaria, bachillerato, profesional_tecnico)'
          )
        } else {
          addBotMessage('¿Cuál fue el monto de esta deducción?')
        }
        break

      case 'nivel_colegiatura':
        const nivelNormalizado = userInput.toLowerCase().replace(/\s+/g, '_')
        if (!COLEGIATURAS_TOPES[nivelNormalizado]) {
          addBotMessage(
            'Nivel no reconocido. Por favor usa: preescolar, primaria, secundaria, bachillerato o profesional_tecnico'
          )
          return
        }

        setConversationState({
          step: 'monto_deduccion',
          data: {
            ...data,
            deduccionActual: {
              ...data.deduccionActual,
              nivel: nivelNormalizado,
            },
          },
        })

        addBotMessage('¿Cuál fue el monto pagado en colegiaturas?')
        break

      case 'monto_deduccion':
        const montoDed = parseFloat(userInput.replace(/[,$]/g, ''))
        if (isNaN(montoDed) || montoDed < 0) {
          addBotMessage('Por favor ingresa un monto válido.')
          return
        }

        if (
          data.deduccionActual.tipo === 'colegiatura' &&
          !data.deduccionActual.nivel
        ) {
          setConversationState({
            step: 'nivel_colegiatura',
            data: {
              ...data,
              deduccionActual: { ...data.deduccionActual, monto: montoDed },
            },
          })
          addBotMessage(
            '¿De qué nivel educativo? (preescolar, primaria, secundaria, bachillerato, profesional_tecnico)'
          )
          return
        }

        setConversationState({
          step: 'cfdi_deduccion',
          data: {
            ...data,
            deduccionActual: { ...data.deduccionActual, monto: montoDed },
          },
        })

        addBotMessage(
          '¿Este gasto cuenta con CFDI (factura electrónica)? (sí/no)'
        )
        break

      case 'cfdi_deduccion':
        const tieneCFDI = userInput.toLowerCase().includes('s')

        setConversationState({
          step: 'efectivo_deduccion',
          data: {
            ...data,
            deduccionActual: { ...data.deduccionActual, cfdi: tieneCFDI },
          },
        })

        addBotMessage('¿Pagaste en efectivo? (sí/no)')
        break

      case 'efectivo_deduccion':
        const esEfectivo = userInput.toLowerCase().includes('s')

        const deduccionCompleta = {
          ...data.deduccionActual,
          efectivo: esEfectivo,
        }

        const nuevasDeducciones = [...data.deducciones, deduccionCompleta]
        const nuevoData = {
          ...data,
          deducciones: nuevasDeducciones,
          deduccionActual: null,
        }

        setConversationState({
          step: 'preguntar_mas_deducciones',
          data: nuevoData,
        })

        addBotMessage(
          `Deducción registrada: ${
            deduccionCompleta.tipo
          } por $${deduccionCompleta.monto.toLocaleString('es-MX')}`
        )
        addBotMessage('¿Deseas agregar otra deducción? (sí/no)')
        break

      case 'preguntar_mas_deducciones':
        if (userInput.toLowerCase().includes('s')) {
          setConversationState({
            step: 'tipo_deduccion',
            data,
          })
          addBotMessage(
            '¿Qué tipo de deducción deseas agregar? Opciones:\n• Colegiatura\n• Gastos médicos\n• Donativos\n• Intereses hipotecarios\n• Aportación voluntaria\n• Transporte escolar\n• Lentes graduados\n• Seguro de gastos médicos\n• Gastos funerarios'
          )
        } else {
          mostrarResultados(data)
        }
        break
    }
  }

  const mostrarResultados = (data) => {
    const resultado = procesarDeducciones(
      data.ingresos,
      data.deducciones,
      data.isrRetenido
    )

    // Guardar en historial
    const calculoCompleto = {
      fecha: new Date().toISOString(),
      rfc: data.rfc || 'Sin RFC',
      resultado: resultado,
    }

    setLastResult(calculoCompleto)
    setCalculationHistory((prev) => [calculoCompleto, ...prev.slice(0, 9)]) // Mantener solo 10 últimos

    addBotMessage('📊 **RESULTADOS DE TU DECLARACIÓN**')
    if (data.rfc) {
      addBotMessage(`👤 RFC: ${data.rfc}`)
    }
    addBotMessage(
      `💰 Ingresos totales: ${resultado.totalIngresos.toLocaleString('es-MX', {
        minimumFractionDigits: 2,
      })}`
    )
    addBotMessage(
      `📝 Deducciones solicitadas: ${resultado.totalDeduccionesOriginales.toLocaleString(
        'es-MX',
        { minimumFractionDigits: 2 }
      )}`
    )
    addBotMessage(
      `✅ Deducciones aceptadas: ${resultado.totalDeduccionesAceptadas.toLocaleString(
        'es-MX',
        { minimumFractionDigits: 2 }
      )}`
    )
    addBotMessage(
      `📉 Base gravable: ${resultado.baseGravable.toLocaleString('es-MX', {
        minimumFractionDigits: 2,
      })}`
    )
    addBotMessage(
      `🧾 ISR calculado: ${resultado.isr.toLocaleString('es-MX', {
        minimumFractionDigits: 2,
      })}`
    )
    addBotMessage(
      `💳 ISR retenido: ${resultado.isrRetenido.toLocaleString('es-MX', {
        minimumFractionDigits: 2,
      })}`
    )

    if (resultado.saldo > 0) {
      addBotMessage(
        `🎉 **¡Tienes SALDO A FAVOR de ${resultado.saldo.toLocaleString(
          'es-MX',
          { minimumFractionDigits: 2 }
        )}!**`
      )
      addBotMessage('El SAT te debe devolver esta cantidad.')
    } else if (resultado.saldo < 0) {
      addBotMessage(
        `⚠️ **Tienes ISR POR PAGAR de ${Math.abs(
          resultado.saldo
        ).toLocaleString('es-MX', { minimumFractionDigits: 2 })}**`
      )
      addBotMessage('Debes pagar esta cantidad al SAT.')
    } else {
      addBotMessage(
        '✅ **Sin saldo:** Tu ISR retenido coincide con el calculado. No pagas ni te devuelven.'
      )
    }

    if (resultado.detalles.some((d) => d.warnings.length > 0)) {
      addBotMessage('⚠️ **ADVERTENCIAS IMPORTANTES:**')
      resultado.detalles.forEach((det) => {
        if (det.warnings.length > 0) {
          addBotMessage(`• ${det.tipo}: ${det.warnings.join(', ')}`)
        }
      })
    }

    addBotMessage(
      '💾 Puedes copiar estos resultados al portapapeles usando el botón "Copiar" arriba.'
    )
    addBotMessage(
      '¿Deseas hacer otra consulta? Escribe "reiniciar" para comenzar de nuevo.'
    )

    setConversationState({
      step: 'finalizado',
      data: { ingresos: [], deducciones: [], isrRetenido: 0 },
    })
  }

  const handleSubmit = () => {
    if (!inputText.trim() || isProcessing) return

    if (inputText.toLowerCase() === 'reiniciar') {
      setMessages([
        {
          type: 'bot',
          text: '¡Hola! Soy tu asistente de deducciones fiscales del SAT. Te ayudaré a calcular tus impuestos de forma correcta y sencilla.',
          timestamp: new Date(),
        },
        {
          type: 'bot',
          text: 'Para comenzar, ¿tienes tu RFC a la mano? Puedes proporcionármelo para un cálculo más preciso, o escribir "omitir" para continuar sin él.',
          timestamp: new Date(),
        },
      ])
      setConversationState({
        step: 'rfc',
        data: { ingresos: [], deducciones: [], rfc: '', isrRetenido: 0 },
      })
      setInputText('')
      return
    }

    if (inputText.toLowerCase() === 'ayuda') {
      addBotMessage(
        '🤝 **AYUDA**\n\nPuedo ayudarte con:\n• Calcular tu ISR anual\n• Validar deducciones fiscales\n• Estimar saldo a favor o ISR por pagar\n\n**Comandos:**\n• "reiniciar" - Comenzar nueva consulta\n• "ayuda" - Mostrar esta ayuda\n\n**Deducciones soportadas:**\n• Colegiaturas\n• Gastos médicos y hospitalarios\n• Lentes graduados\n• Seguros de gastos médicos\n• Transporte escolar\n• Donativos\n• Intereses hipotecarios\n• Aportaciones voluntarias\n• Gastos funerarios'
      )
      setInputText('')
      return
    }

    handleUserInput(inputText)
    setInputText('')
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const copyToClipboard = () => {
    if (!lastResult) return

    const texto = `
=== CÁLCULO FISCAL SAT ===
Fecha: ${new Date(lastResult.fecha).toLocaleString('es-MX')}
RFC: ${lastResult.rfc}

RESULTADOS:
Ingresos totales: $${lastResult.resultado.totalIngresos.toLocaleString(
      'es-MX',
      { minimumFractionDigits: 2 }
    )}
Deducciones aceptadas: $${lastResult.resultado.totalDeduccionesAceptadas.toLocaleString(
      'es-MX',
      { minimumFractionDigits: 2 }
    )}
Base gravable: $${lastResult.resultado.baseGravable.toLocaleString('es-MX', {
      minimumFractionDigits: 2,
    })}
ISR calculado: $${lastResult.resultado.isr.toLocaleString('es-MX', {
      minimumFractionDigits: 2,
    })}
ISR retenido: $${lastResult.resultado.isrRetenido.toLocaleString('es-MX', {
      minimumFractionDigits: 2,
    })}
${lastResult.resultado.resultadoSaldo.toUpperCase()}: $${Math.abs(
      lastResult.resultado.saldo
    ).toLocaleString('es-MX', { minimumFractionDigits: 2 })}

Generado por IAtxes
    `.trim()

    navigator.clipboard.writeText(texto).then(() => {
      alert('✅ Resultados copiados al portapapeles')
    })
  }

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  return (
    <div
      className={`flex flex-col h-screen ${
        darkMode
          ? 'bg-gray-900'
          : 'bg-gradient-to-br from-purple-50 to-violet-100'
      }`}
    >
      <div
        className={`${
          darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'
        } shadow-md border-b border-gray-200`}
      >
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1
                  className={`text-2xl font-bold ${
                    darkMode ? 'text-white' : 'text-gray-800'
                  }`}
                >
                  IAtxes
                </h1>
                <p
                  className={`text-sm ${
                    darkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  Asistente Inteligente de Deducciones Fiscales SAT
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {lastResult && (
                <button
                  onClick={copyToClipboard}
                  className={`p-2 rounded-lg ${
                    darkMode
                      ? 'hover:bg-gray-700 text-gray-300'
                      : 'hover:bg-gray-100 text-gray-600'
                  } transition-colors`}
                  title="Copiar resultados"
                >
                  <Copy className="w-5 h-5" />
                </button>
              )}
              {calculationHistory.length > 0 && (
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`p-2 rounded-lg ${
                    darkMode
                      ? 'hover:bg-gray-700 text-gray-300'
                      : 'hover:bg-gray-100 text-gray-600'
                  } transition-colors`}
                  title="Ver historial"
                >
                  <History className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg ${
                  darkMode
                    ? 'hover:bg-gray-700 text-gray-300'
                    : 'hover:bg-gray-100 text-gray-600'
                } transition-colors`}
                title="Cambiar tema"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={() => {
                  addBotMessage(
                    '🤝 **AYUDA**\n\nPuedo ayudarte con:\n• Calcular tu ISR anual\n• Validar deducciones fiscales\n• Estimar saldo a favor o ISR por pagar\n\n**Comandos:**\n• "reiniciar" - Comenzar nueva consulta\n• "ayuda" - Mostrar esta ayuda\n\n**Deducciones soportadas:**\n• Colegiaturas\n• Gastos médicos y hospitalarios\n• Lentes graduados\n• Seguros de gastos médicos\n• Transporte escolar\n• Donativos\n• Intereses hipotecarios\n• Aportaciones voluntarias\n• Gastos funerarios'
                  )
                }}
                className={`p-2 rounded-lg ${
                  darkMode
                    ? 'hover:bg-gray-700 text-gray-300'
                    : 'hover:bg-gray-100 text-gray-600'
                } transition-colors`}
                title="Ayuda"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden max-w-5xl w-full mx-auto px-4">
        <div className="h-full flex flex-col py-4">
          {showHistory && calculationHistory.length > 0 && (
            <div
              className={`mb-4 p-4 rounded-lg ${
                darkMode
                  ? 'bg-gray-800 border-gray-700'
                  : 'bg-white border-gray-200'
              } border shadow-md`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3
                  className={`font-bold ${
                    darkMode ? 'text-white' : 'text-gray-800'
                  }`}
                >
                  📋 Historial de Cálculos
                </h3>
                <button
                  onClick={() => setShowHistory(false)}
                  className={`text-sm ${
                    darkMode
                      ? 'text-gray-400 hover:text-gray-300'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  Cerrar
                </button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {calculationHistory.map((calc, idx) => (
                  <div
                    key={idx}
                    className={`text-xs p-2 rounded ${
                      darkMode ? 'bg-gray-700' : 'bg-gray-50'
                    }`}
                  >
                    <div
                      className={`font-semibold ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}
                    >
                      {new Date(calc.fecha).toLocaleString('es-MX')} -{' '}
                      {calc.rfc}
                    </div>
                    <div
                      className={darkMode ? 'text-gray-400' : 'text-gray-600'}
                    >
                      {calc.resultado.resultadoSaldo}: $
                      {Math.abs(calc.resultado.saldo).toLocaleString('es-MX')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto mb-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${
                  msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    msg.type === 'bot'
                      ? 'bg-gradient-to-br from-purple-600 to-violet-600'
                      : darkMode
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-500'
                      : 'bg-gradient-to-br from-gray-400 to-gray-500'
                  }`}
                >
                  {msg.type === 'bot' ? (
                    <Bot className="w-5 h-5 text-white" />
                  ) : (
                    <User className="w-5 h-5 text-white" />
                  )}
                </div>
                <div
                  className={`flex-1 max-w-2xl ${
                    msg.type === 'user' ? 'text-right' : 'text-left'
                  }`}
                >
                  <div
                    className={`inline-block px-4 py-3 rounded-2xl ${
                      msg.type === 'bot'
                        ? darkMode
                          ? 'bg-gray-800 text-gray-200 border border-gray-700'
                          : 'bg-white shadow-md border border-gray-100'
                        : 'bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-md'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{msg.text}</p>
                  </div>
                  <p
                    className={`text-xs ${
                      darkMode ? 'text-gray-500' : 'text-gray-500'
                    } mt-1 px-2`}
                  >
                    {msg.timestamp.toLocaleTimeString('es-MX', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div
                  className={`${
                    darkMode
                      ? 'bg-gray-800 border-gray-700'
                      : 'bg-white border-gray-100'
                  } shadow-md border px-4 py-3 rounded-2xl`}
                >
                  <div className="flex gap-1">
                    <div
                      className={`w-2 h-2 ${
                        darkMode ? 'bg-gray-500' : 'bg-gray-400'
                      } rounded-full animate-bounce`}
                      style={{ animationDelay: '0ms' }}
                    ></div>
                    <div
                      className={`w-2 h-2 ${
                        darkMode ? 'bg-gray-500' : 'bg-gray-400'
                      } rounded-full animate-bounce`}
                      style={{ animationDelay: '150ms' }}
                    ></div>
                    <div
                      className={`w-2 h-2 ${
                        darkMode ? 'bg-gray-500' : 'bg-gray-400'
                      } rounded-full animate-bounce`}
                      style={{ animationDelay: '300ms' }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div
            className={`${
              darkMode
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-200'
            } rounded-2xl shadow-lg border p-2`}
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe tu respuesta aquí..."
                disabled={isProcessing}
                className={`flex-1 px-4 py-3 ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-gray-50 border-gray-200'
                } rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed`}
              />
              <button
                onClick={handleSubmit}
                disabled={!inputText.trim() || isProcessing}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium shadow-md"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mt-3 text-center">
            <p
              className={`text-xs ${
                darkMode ? 'text-gray-500' : 'text-gray-500'
              }`}
            >
              <AlertCircle className="w-3 h-3 inline mr-1" />
              Recuerda: Los pagos en efectivo NO son deducibles según el SAT
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaxChatbot
