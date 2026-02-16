# 🛠️ Guía de Instalación y Despliegue

Sigue estos pasos para desplegar el MCP de **VentasPro Mayorista** en Cloudflare y conectarlo con Laburen.

## 1. Base de Datos (Cloudflare D1)
1. Ve a tu panel de Cloudflare > **Workers & Pages** > **D1**.
2. Crea una nueva base de datos llamada `DB`.
3. Ejecuta el contenido del archivo `schemaProducts.sql` para crear una tabla de los productos del .xlsx y `schematables.sql` en la consola SQL de tu base de datos para crear las tablas.

## 2. Despliegue del Worker (MCP)
1. Crea un nuevo Worker en Cloudflare.
2. Copia el contenido de `worker.js` en el editor del Worker.
3. **Vínculo de BD:** En la configuración del Worker, ve a **Settings** > **Bindings** y añade una base de datos D1:
   - **Variable name:** `DB`
   - **D1 database:** (Selecciona la base de datos creada en el paso 1).
4. Despliega el Worker (**Deploy**).

## 3. Configuración en Laburen
1. Entra a [dashboard.laburen.com](https://dashboard.laburen.com/).
2. En la sección de **Tools / MCP**, añade una nueva herramienta.
3. Pega la URL de tu Worker (ej. `https://tu-worker.workers.dev`).
4. Laburen realizará el *Handshake* automáticamente mediante el método `GET` y listará las herramientas:
   - `list_products`
   - `create_cart`
   - `update_cart`
   - `escalate_to_human`

## 4. Conexión a WhatsApp & Chatwoot
1. Asegúrate de haber configurado las credenciales de Chatwoot en la sección **Integraciones** de Laburen.
2. El Agente debe estar vinculado al número de WhatsApp correspondiente puede ser a travez de meta con un nuevo chip o una cuenta de twilio.
3. Los mensajes recibidos en WhatsApp seran recibidos por nuestro agente, donde  ejecutará las herramientas del MCP según la necesidad del cliente.