// Ultra-short proxy for form submissions: /s/FORM_ID

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const url = new URL(req.url);
    // Support both /s/FORM_ID path and ?id=FORM_ID query
    const pathParts = url.pathname.split("/").filter(Boolean);
    const formId = pathParts[pathParts.length - 1] !== "s" 
      ? pathParts[pathParts.length - 1] 
      : url.searchParams.get("id") || url.searchParams.get("formId");

    if (!formId) {
      return new Response(
        JSON.stringify({ error: "Missing form ID" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.text();
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const targetUrl = `${supabaseUrl}/functions/v1/submit-form?formId=${formId}`;

    const response = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body,
    });

    const responseData = await response.text();

    return new Response(responseData, {
      status: response.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
