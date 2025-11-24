# IAtxes - Asistente Inteligente de Deducciones Fiscales SAT

Aplicación web interactiva para calcular deducciones fiscales del SAT en México. Permite calcular el ISR anual, validar deducciones y determinar saldo a favor o impuestos por pagar.

## 🚀 Nuevas Funcionalidades

### ✨ Modo LLM con OpenAI

- **Conversación natural**: Habla libremente sobre tus ingresos y deducciones
- **Inteligencia artificial**: Usa GPT-4o-mini para entender tu situación fiscal
- **Cálculos precisos**: La IA conoce todas las reglas del SAT
- **Configuración sencilla**: Solo necesitas tu API Key de OpenAI

### 📄 Generación de PDF

- **Reportes profesionales**: Descarga tus resultados en PDF
- **Diseño elegante**: Documentos bien formateados y fáciles de leer
- **Detalles completos**: Incluye todas las deducciones y cálculos
- **Listo para imprimir**: Formato oficial para tu declaración

## 🎯 Características

- ✅ **Validación de RFC mexicano** - Verifica la estructura del RFC
- 💰 **Cálculo preciso de ISR** - Basado en tablas oficiales del SAT 2024
- ✨ **Modo LLM (Nuevo)** - Conversación natural con IA
- 📄 **Exportación a PDF (Nuevo)** - Genera reportes profesionales
- 📊 **Múltiples tipos de deducciones**:
  - Colegiaturas (con límites por nivel educativo)
  - Gastos médicos y hospitalarios
  - Lentes graduados
  - Seguros de gastos médicos
  - Transporte escolar
  - Donativos (límite 7% de ingresos)
  - Intereses hipotecarios
  - Aportaciones voluntarias para retiro
  - Gastos funerarios
- 📋 **Historial de cálculos** - Guarda tus últimas 10 consultas
- 📄 **Exportación de resultados** - Copia al portapapeles o genera PDF
- 🌙 **Modo oscuro** - Mejor experiencia visual
- 📱 **Diseño responsive** - Optimizado para móviles y tablets
- ⚠️ **Validaciones inteligentes** - Detecta pagos en efectivo y falta de CFDI

## 🚀 Inicio Rápido

### Instalación

```bash
npm install
```

### Ejecutar en desarrollo

```bash
npm start
```

La aplicación se abrirá en [http://localhost:3000](http://localhost:3000)

### Compilar para producción

```bash
npm run build
```

## ⚙️ Configuración del Modo LLM

1. **Obtén tu API Key de OpenAI**:

   - Ve a [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Crea una nueva API key

2. **Configura en la aplicación**:

   - Haz clic en el ícono de ⚙️ Configuración
   - Pega tu API Key
   - Activa el "Modo LLM"
   - Guarda la configuración

3. **¡Listo!** Ahora puedes hablar naturalmente sobre tus finanzas

**Nota**: Tu API Key se guarda solo en tu navegador, nunca se envía a ningún servidor excepto a OpenAI.

## 📖 Cómo usar

### Modo Tradicional (Guiado)

1. **Proporciona tu RFC** (opcional pero recomendado)
2. **Ingresa tus ingresos anuales totales**
3. **Indica el ISR retenido durante el año**
4. **Agrega tus deducciones una por una**
   - Especifica el tipo de deducción
   - Proporciona el monto
   - Indica si tienes CFDI
   - Confirma el método de pago
5. **Obtén tus resultados** con desglose completo
6. **Descarga PDF o copia** el resultado

### Modo LLM (Conversacional)

1. **Activa el Modo LLM** ✨
2. **Habla naturalmente**: "Gané $500,000 el año pasado y gasté $30,000 en colegiaturas"
3. **La IA te guía**: Te hace preguntas adicionales si necesita más información
4. **Obtén resultados**: Cálculos precisos basados en tu conversación
5. **Genera PDF**: Descarga tu reporte profesional

## 💡 Comandos disponibles

- `reiniciar` - Comenzar una nueva consulta
- `ayuda` - Mostrar información de ayuda
- `omitir` - Saltar la captura del RFC

## 🧮 Características técnicas

- **React 19.2.0** con Hooks modernos
- **Tailwind CSS 4.1** para estilos
- **OpenAI API** para modo LLM conversacional
- **jsPDF + jsPDF-AutoTable** para generación de PDFs
- **Lucide React** para iconos
- **LocalStorage** para persistencia de datos
- **Validaciones en tiempo real**
- **Cálculos basados en legislación fiscal mexicana vigente**

## 📊 Límites y Topes (2024)

- **UMA Anual**: $41,273.52
- **Tope de deducciones personales**: 5 UMAs o 15% de ingresos (lo que sea menor)
- **Colegiaturas**: Topes específicos por nivel educativo
- **Donativos**: Máximo 7% de ingresos totales
- **Gastos funerarios**: Hasta 1 UMA ($31,700)
- **Transporte escolar**: Hasta $14,200 anuales

## ⚠️ Advertencias importantes

- Los pagos en **efectivo NO son deducibles**
- Todas las deducciones deben contar con **CFDI (factura electrónica)**
- Los resultados son **estimados** y deben verificarse con un contador
- Esta aplicación es una **herramienta de apoyo**, no sustituye asesoría profesional

## 🛠️ Tecnologías utilizadas

- React
- Tailwind CSS
- Lucide React Icons
- Create React App

## 📝 Scripts disponibles

### `npm start`

Ejecuta la app en modo desarrollo en [http://localhost:3000](http://localhost:3000)

### `npm test`

Lanza el test runner en modo interactivo

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
