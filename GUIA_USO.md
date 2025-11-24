# Guía de Uso - IAtxes

## 🎯 Modos de Uso

### 📋 Modo Tradicional (Predeterminado)

El modo tradicional te guía paso a paso en un flujo estructurado:

**Ejemplo de conversación:**

```
Bot: ¿Tienes tu RFC a la mano?
Tú: XAXX010101000

Bot: ¿Cuáles fueron tus ingresos anuales totales?
Tú: 500000

Bot: ¿Cuánto ISR te retuvieron durante el año?
Tú: 45000

Bot: ¿Tienes deducciones que declarar?
Tú: sí

Bot: ¿Qué tipo de deducción deseas agregar?
Tú: colegiatura

Bot: ¿De qué nivel educativo?
Tú: primaria

Bot: ¿Cuál fue el monto pagado?
Tú: 15000

Bot: ¿Este gasto cuenta con CFDI?
Tú: sí

Bot: ¿Pagaste en efectivo?
Tú: no

Bot: ¿Deseas agregar otra deducción?
Tú: no

[Resultados completos con cálculos]
```

### ✨ Modo LLM (Con OpenAI)

El modo LLM permite una conversación más natural y flexible:

**Configuración inicial:**

1. Click en ⚙️ Configuración
2. Pega tu API Key de OpenAI
3. Activa "Modo LLM"
4. Guarda

**Ejemplo de conversación natural:**

```
Tú: Hola, necesito calcular mis impuestos

Bot: ¡Hola! Claro que sí, te ayudo con gusto. Para calcular tus impuestos
necesito saber algunos datos. ¿Cuánto fue tu ingreso anual total del año pasado?

Tú: Gané 500 mil pesos el año pasado. Me retuvieron 45 mil de ISR.
Pagué 15 mil en colegiaturas de primaria con factura y 20 mil en gastos
médicos también con factura. Todo lo pagué con tarjeta.

Bot: Perfecto, déjame hacer los cálculos con la información que me proporcionaste:

📊 RESUMEN:
- Ingresos: $500,000
- ISR retenido: $45,000
- Deducciones:
  * Colegiaturas primaria: $15,000 (se acepta $12,900 por tope)
  * Gastos médicos: $20,000 (aceptado completo)

Calculando tu ISR...
[Resultados detallados]

Tú: ¿Y si agrego mi donativo de 10 mil pesos?

Bot: Claro, déjame recalcular incluyendo tu donativo...
[Nuevos resultados]
```

## 📄 Generación de PDF

Una vez que tengas tus resultados:

1. Haz clic en el botón **📥 Descargar** en la barra superior
2. Se generará un PDF profesional con:
   - Encabezado con logo de IAtxes
   - Fecha y RFC
   - Tabla de resumen con todos los montos
   - Resultado final destacado (Saldo a favor / ISR por pagar)
   - Detalle de cada deducción con advertencias
   - Pie de página con disclaimer

**El PDF incluye:**

- ✅ Formato profesional listo para imprimir
- 📊 Tablas con todos los cálculos
- ⚠️ Advertencias sobre deducciones no aceptadas
- 📝 Observaciones importantes

## 💾 Copiar Resultados

Haz clic en el botón **📋 Copiar** para copiar el resumen al portapapeles:

```
=== CÁLCULO FISCAL SAT ===
Fecha: 24/11/2025, 10:30 AM
RFC: XAXX010101000

RESULTADOS:
Ingresos totales: $500,000.00
Deducciones aceptadas: $32,900.00
Base gravable: $467,100.00
ISR calculado: $87,346.28
ISR retenido: $45,000.00
ISR POR PAGAR: $42,346.28

Generado por IAtxes
```

## 📋 Historial de Cálculos

El botón **🕐 Historial** muestra tus últimos 10 cálculos:

```
23/11/2025, 3:45 PM - XAXX010101000
saldo a favor: $5,234.50

23/11/2025, 11:20 AM - YAXX020202000
ISR por pagar: $12,450.00

22/11/2025, 4:15 PM - Sin RFC
saldo a favor: $3,120.75
```

## ⚙️ Comandos Especiales

Puedes escribir estos comandos en cualquier momento:

- **`reiniciar`** - Comienza una nueva consulta desde cero
- **`ayuda`** - Muestra la ayuda completa
- **`omitir`** - Salta la captura del RFC (al inicio)

## 💡 Tips y Mejores Prácticas

### ✅ Mejores prácticas:

- Siempre proporciona tu RFC para mayor precisión
- Asegúrate de tener todos tus CFDIs a la mano
- Verifica que ningún pago haya sido en efectivo
- Guarda el PDF generado para tu declaración
- Consulta con un contador antes de presentar

### ⚠️ Limitaciones importantes:

- Los pagos en efectivo NO son deducibles
- Todas las deducciones DEBEN tener CFDI
- Las colegiaturas tienen topes por nivel educativo
- Los donativos están limitados al 7% de ingresos
- El tope máximo de deducciones es 5 UMAs o 15% de ingresos

### 🎯 Deducciones más comunes:

**Colegiaturas:**

- Preescolar: hasta $14,200
- Primaria: hasta $12,900
- Secundaria: hasta $19,900
- Bachillerato: hasta $24,500

**Gastos médicos:**

- Honorarios médicos
- Medicinas con receta
- Análisis clínicos
- Hospitalización
- Lentes graduados
- Aparatos para rehabilitación
- Primas de seguros de gastos médicos

**Otros:**

- Intereses hipotecarios (casa habitación)
- Aportaciones voluntarias para el retiro
- Donativos a instituciones autorizadas
- Transporte escolar obligatorio
- Gastos funerarios

## 🔐 Seguridad y Privacidad

### Datos locales:

- Tu RFC y cálculos se guardan SOLO en tu navegador
- Nada se envía a servidores externos
- Puedes borrar el historial limpiando el LocalStorage

### Modo LLM:

- Tu API Key se guarda en tu navegador
- Solo se envían conversaciones a OpenAI
- No se comparte información personal con terceros
- Puedes revocar tu API Key en cualquier momento

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias:

- Revisa la documentación en el README.md
- Usa el comando `ayuda` dentro de la aplicación
- Consulta con un contador certificado para validar resultados

## ⚖️ Disclaimer Legal

**IAtxes es una herramienta de apoyo y estimación.**

- Los resultados son estimados y no constituyen asesoría fiscal profesional
- Siempre consulta con un contador certificado
- El SAT puede tener reglas adicionales o cambios en la legislación
- Esta herramienta no se responsabiliza por errores en tu declaración
- Verifica todos los cálculos antes de presentar tu declaración oficial

---

**Desarrollado con ❤️ para ayudar a los contribuyentes mexicanos**
