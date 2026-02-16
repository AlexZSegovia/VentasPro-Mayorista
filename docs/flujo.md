
sequenceDiagram
    participant U as Usuario (WhatsApp)
    participant A as Agente IA (Laburen)
    participant MCP as MCP (Cloudflare Worker)
    participant CW as Chatwoot (CRM)

    U->>A: "Hola, ¿qué productos tenés?"
    A->>MCP: list_products()
    MCP-->>A: JSON [productos]
    A->>U: "Tenemos X, Y y Z. ¿Te interesa alguno?"
    
    U->>A: "Quiero 2 del producto X"
    A->>MCP: create_cart()
    MCP-->>A: cart_id: 42
    A->>MCP: update_cart(cart_id: 42, product_id: 'X', qty: 2)
    A->>CW: Agregar etiqueta "interés_compra"
    A->>U: "Carrito creado. ¿Algo más?"

    U->>A: "Prefiero hablar con una persona"
    A->>MCP: create_contact(name","email","custom_attributes")
    MCP->>CW: POST /contact (name","email","custom_attributes")
    CW->>MCP: ''contacto creado'' (contact_id)
     A->>MCP: create_conversation(contact_id,inbox_id, message)
    MCP->>CW: POST /coneversation/164 (contact_id,inbox_id, message)
    CW->>MCP: ''conversacion creada'' 
    MCP->>A: "Un compañero humano te atenderá en breve."