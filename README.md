# 🚀 VentasPro Mayorista - AI Agent & MCP Challenge

Este proyecto presenta un agente de IA de ventas mayoristas totalmente autónomo, capaz de gestionar inventarios, carritos de compra y derivaciones a humanos utilizando el **Model Context Protocol (MCP)** desplegado en Cloudflare Workers y la plataforma **Laburen**.

## 📌 Resumen del Proyecto
El agente **VentasPro Mayorista** está diseñado para operar en WhatsApp, atendiendo a clientes de alto volumen. No es un bot de menús; es un agente que razona, consulta una base de datos real (D1) y gestiona el CRM Chatwoot mediante herramientas dinámicas.

### 🛠️ Tecnologías Utilizadas
- **LLM:** GPT-5 Mini (vía Laburen).
- **Engine:** Cloudflare Workers (MCP).
- **Database:** Cloudflare D1 (SQL).
- **CRM:** Chatwoot.
- **Canal:** WhatsApp (vía Laburen)(+54 9 3415 04-6233).

## 🧩 Capacidades del Agente (MCP Tools)
El agente tiene acceso a un Worker que expone las siguientes funciones:
1. `list_products`: Consulta el stock y precios por volumen en la DB.
2. `create_cart`: Inicializa una sesión de compra.
3. `update_cart`: Gestiona cantidades y productos en el pedido.
4. `escalate_to_human`: Abre la conversación en Chatwoot y aplica etiquetas de derivación.

🚀 Prueba en Vivo (WhatsApp)

Puedes interactuar con **VentasPro Mayorista** en tiempo real enviando un mensaje de WhatsApp:

📲 **Número:** [+54 9 341 504-6233](https://wa.me/5493415046233)  
*(Haz clic en el enlace para iniciar el chat)*

### 🧪 Casos de prueba sugeridos:
1. **Consulta de Stock:** Pregunta "¿Qué tenés disponible?" o "¿A cuánto los buzos?".
2. **Compra:** Di "Quiero 100 remeras" para que el agente gestione el carrito.
3. **Derivación:** Di "Quiero hablar con un humano" para verificar el escalado al CRM Chatwoot.
## 🔄 Flujo de Integración
El flujo de trabajo se divide en dos capas de herramientas:

### Capa 1: Herramientas de Laburen (CRM)
Utilizadas para la gestión de identidad y persistencia en Chatwoot:
- **Creación de Contacto:** `POST /contacts` (Busca o crea usando el teléfono).
  ```json
  {
    
  "name": "nombre_del_cliente",
  "email": "email_del_cliente", 
  "custom_attributes": {
    "origen": "Agente Laburen"
  }
  }
---
- **Creación de Conversación:** `POST /conversations` enviando el payload:
  ```json
  {
  "contact_id": numerodelpaso1,
  "inbox_id": 164,
  "message": {
    "content": "El cliente solicita un asesor humano.",
    "message_type": "outgoing"
  }
  }
---


### 2. `docs/AGENT_GUIDE.md` (Guía del Agente)

# 🤖 Configuración del Agente: VentasPro Mayorista

Este documento detalla la configuración lógica y el prompt del sistema que rige el comportamiento del agente.

## 👤 Perfil del Agente
**Nombre:** VentasPro Mayorista  
**Personalidad:** Vendedor experto de Gamarra/Once. Directo, ejecutivo y enfocado en el cierre de ventas por volumen.

## 🎯 Objetivo de Negocio
Gestionar el ciclo de venta completo:
1.  **Saludar** proactivamente con el mensaje obligatorio.
2.  **Asesorar** sobre precios escalonados (Lotes de 50, 100 o 200 unidades).
3.  **Gestionar Carrito** mediante el MCP para asegurar pedidos precisos.
4.  **Derivar** a humano de forma impecable cuando el contexto lo requiere.

## 🛠️ Configuración del Prompt (System Prompt)
El agente utiliza un esquema estructurado en etiquetas `<objective>`, `<role>`, `<instructions>` y `<examples>` para garantizar:
- **Respuesta corta:** Máximo 4 líneas para evitar fatiga en WhatsApp.
- **Estructura Visual:** Uso de negritas y listas para precios.
- **Lógica de Derivación:** Uso obligatorio de la herramienta `escalate_to_human` ante críticas o solicitudes directas, silenciando al agente tras la derivación para no interferir con el humano.

## 🔧 Protocolo de Derivación a Humano
Cuando el agente activa el escalado, ejecuta:
1.  **Identificación:** Recupera el `conversation_id` de los metadatos.
2.  **Acción:** Llama a la herramienta MCP `escalate_to_human`.
3.  **Confirmación:** Informa al usuario: *"Entendido, ya te pongo en contacto con uno de mis compañeros humanos para que te ayude personalmente."*
4.  **CRM:** La conversación cambia a estado `Open` en Chatwoot y se etiqueta automáticamente como `derivado_ia`.

## 📦 Ejemplo de Interacción Exitosa
- **Cliente:** "¿A cuánto tenés los buzos?"
- **Agente:** (Ejecuta `list_products`) -> "Los precios por lote son: 
  • 50u: $6.000 c/u 
  • 100u: $5.000 c/u 
  • 200u: $4.200 c/u (¡Precio bomba!) 
  ¿Cuántos te anoto?"