// Ultra-short proxy for form submissions: /s/FORM_ID
// Routes to PHP Mailer API while preserving exact subject/HTML template

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface FormData {
  [key: string]: unknown;
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function generateShortId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let i = 0; i < 4; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function generateEmailHtml(formName: string, data: FormData): string {
  const dataRows = Object.entries(data)
    .map(([key, value]) => `
      <tr>
        <td style="padding: 16px 24px; border-bottom: 1px solid #E5E7EB; font-weight: 600; color: #6B7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; word-break: break-all; overflow-wrap: break-word;">
          ${escapeHtml(key)}
        </td>
      </tr>
      <tr>
        <td style="padding: 8px 24px 20px 24px; border-bottom: 1px solid #F3F4F6; color: #111827; font-size: 15px; line-height: 1.5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; word-break: break-all; overflow-wrap: break-word;">
          ${escapeHtml(String(value ?? ""))}
        </td>
      </tr>
    `)
    .join("");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #F9FAFB; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
  
  <!-- Wrapper Table for Email Clients -->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F9FAFB;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        
        <!-- Main Container -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; margin: 0 auto;">
          <tr>
            <td>
              
              <!-- Floating Card -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);">
                
                <!-- Header Bar -->
                <tr>
                  <td style="background: linear-gradient(135deg, #6366F1 0%, #4F46E5 100%); padding: 28px 24px; text-align: center;">
                    <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700; letter-spacing: -0.3px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                      New Submission
                    </h1>
                    <p style="margin: 6px 0 0; color: rgba(255,255,255,0.9); font-size: 14px; font-weight: 500; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                      ${escapeHtml(formName)}
                    </p>
                  </td>
                </tr>
                
                <!-- Data Rows -->
                <tr>
                  <td style="padding: 8px 0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      ${dataRows}
                    </table>
                  </td>
                </tr>
                
                <!-- Custom Branding -->
                <tr>
                  <td style="padding: 36px 32px; text-align: center; border-top: 1px solid #E5E7EB;">
                    <p style="margin: 0; font-size: 22px; font-weight: 700; color: #4338CA; letter-spacing: -0.4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                      Name: Daniyal Form
                    </p>
                  </td>
                </tr>
                
              </table>
              
              <!-- Footer -->
              <p style="text-align: center; margin: 24px 0 0 0; font-size: 11px; color: #9CA3AF; font-weight: 400; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                Powered by FormVault Engine
              </p>
              
            </td>
          </tr>
        </table>
        
      </td>
    </tr>
  </table>
  
</body>
</html>
  `;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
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

    const formData: FormData = await req.json();

    // Capture metadata
    const ipAddress = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "Unknown";
    const userAgent = req.headers.get("user-agent") || "Unknown";

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the form details
    const { data: form, error: formError } = await supabase
      .from("forms")
      .select("*")
      .eq("id", formId)
      .single();

    if (formError || !form) {
      console.error("Form not found:", formError);
      return new Response(JSON.stringify({ error: "Form not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Save submission to database (existing logic preserved)
    const { data: submission, error: submissionError } = await supabase
      .from("submissions")
      .insert({
        form_id: formId,
        data: formData,
        ip_address: ipAddress,
        user_agent: userAgent,
      })
      .select()
      .single();

    if (submissionError) {
      console.error("Failed to save submission:", submissionError);
      return new Response(JSON.stringify({ error: "Failed to save submission" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send emails via PHP Mailer API (same subject format and HTML template)
    const recipientEmails = form.recipient_emails as string[];
    
    if (recipientEmails && recipientEmails.length > 0) {
      // Generate exact same subject format: [Form Name] - New Submission (#ShortID)
      const shortId = generateShortId();
      const subject = `${form.name} - New Submission (#${shortId})`;
      
      // Generate exact same HTML template
      const htmlBody = generateEmailHtml(form.name, formData);
      
      // Send to all recipients via PHP Mailer API
      for (const email of recipientEmails) {
        try {
          const phpMailerResponse = await fetch("https://phptesting-rose.vercel.app/api/index.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: email,
              subject: subject,
              body: htmlBody,
              from_name: form.name, // Dynamic sender name from form name
            }),
          });
          
          const result = await phpMailerResponse.json();
          
          if (result.success) {
            console.log(`Email sent to ${email} via PHP Mailer with subject: ${subject}`);
          } else {
            console.error(`PHP Mailer failed for ${email}:`, result);
          }
        } catch (emailError) {
          console.error(`Failed to send email to ${email}:`, emailError);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        submissionId: submission.id,
        message: "Form submitted successfully",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error processing form submission:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
