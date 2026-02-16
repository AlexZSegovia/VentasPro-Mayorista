export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    const url = new URL(request.url);

    // --- 1. HANDSHAKE GET (Para Laburen) ---
    if (request.method === "GET") {
      return new Response(`event: endpoint\ndata: ${url.origin}/rpc\n\n`, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    // --- 2. PROCESAMIENTO POST ---
    if (request.method === "POST") {
      const body = await request.json();
      const { method, params, id } = body;

      // RESPUESTA DE INICIALIZACIÓN
      if (method === "initialize") {
        return Response.json({
          jsonrpc: "2.0", id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: { tools: {} },
            serverInfo: { name: "agente-laburen-ia", version: "3.0.0" }
          }
        }, { headers: corsHeaders });
      }

      // LISTADO DE HERRAMIENTAS
      if (method === "tools/list") {
        return Response.json({
          jsonrpc: "2.0", id,
          result: {
            tools: [
              { name: "list_products", description: "Ver catálogo de productos.", inputSchema: { type: "object" } },
              { name: "create_cart", description: "Generar un nuevo carrito de compras.", inputSchema: { type: "object" } },
              { 
                name: "update_cart", 
                description: "Actualizar productos en el carrito.", 
                inputSchema: { 
                  type: "object", 
                  properties: { cart_id: { type: "number" }, product_id: { type: "string" }, qty: { type: "number" } },
                  required: ["cart_id", "product_id", "qty"]
                } 
              },
              {
                name: "escalate_to_human",
                description: "Usa esta herramienta cuando el cliente pida hablar con un humano o esté muy enojado.",
                inputSchema: {
                  type: "object",
                  properties: {
                    conversation_id: { type: "number", description: "El ID numérico de la conversación en Chatwoot" },
                    reason: { type: "string", description: "Breve resumen de por qué se deriva" }
                  },
                  required: ["conversation_id", "reason"]
                }
              }
            ]
          }
        }, { headers: corsHeaders });
      }

      // EJECUCIÓN DE HERRAMIENTAS
      if (method === "tools/call") {
        const { name, arguments: args } = params;
        try {
          if (name === "list_products") {
            const data = await env.DB.prepare("SELECT * FROM products").all();
            return Response.json({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(data.results) }] } }, { headers: corsHeaders });
          }

          if (name === "create_cart") {
            const cart = await env.DB.prepare("INSERT INTO carts (created_at) VALUES (CURRENT_TIMESTAMP) RETURNING id").first();
            return Response.json({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: `ID Carrito: ${cart.id}` }] } }, { headers: corsHeaders });
          }

          if (name === "update_cart") {
            await env.DB.prepare("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?").bind(args.cart_id, args.product_id).run();
            if (args.qty > 0) {
              await env.DB.prepare("INSERT INTO cart_items (cart_id, product_id, qty) VALUES (?, ?, ?)").bind(args.cart_id, args.product_id, args.qty).run();
            }
            return Response.json({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: `OK: Carrito ${args.cart_id} actualizado.` }] } }, { headers: corsHeaders });
          }

          // --- HERRAMIENTA DE DERIVACIÓN (Usando tus tokens) ---
          if (name === "escalate_to_human") {
            const CHATWOOT_TOKEN = "AMuXNGF8t9mqwgN53VCHaNyX"; // Tu Identidad de usuario
            const ACCOUNT_ID = "148";

            // Abrir conversación
            await fetch(`https://chatwootchallenge.laburen.com/api/v1/accounts/${ACCOUNT_ID}/conversations/${args.conversation_id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json", "api_access_token": CHATWOOT_TOKEN },
              body: JSON.stringify({ status: "open" })
            });

            // Agregar etiqueta
            await fetch(`https://chatwootchallenge.laburen.com/api/v1/accounts/${ACCOUNT_ID}/conversations/${args.conversation_id}/labels`, {
              method: "POST",
              headers: { "Content-Type": "application/json", "api_access_token": CHATWOOT_TOKEN },
              body: JSON.stringify({ labels: ["derivado_ia", "humano_requerido"] })
            });

            return Response.json({ 
              jsonrpc: "2.0", 
              id, 
              result: { 
                content: [{ type: "text", text: "He avisado a mis compañeros. En breve un humano te atenderá." }] 
              } 
            }, { headers: corsHeaders });
          }

        } catch (e) {
          return Response.json({ jsonrpc: "2.0", id, error: { message: e.message } }, { headers: corsHeaders });
        }
      }
      return Response.json({ jsonrpc: "2.0", id: id || null, result: {} }, { headers: corsHeaders });
    }

    return new Response("Not Found", { status: 404 });
  }
};