import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface FormData {
  [key: string]: unknown;
}

function generateEmailHtml(formName: string, data: FormData): string {
  const dataRows = Object.entries(data)
    .map(([key, value]) => `
      <tr>
        <td style="padding: 16px 20px; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #475569; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; width: 160px; vertical-align: top;">
          ${escapeHtml(key)}
        </td>
        <td style="padding: 16px 20px; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-size: 15px;">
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
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f8fafc;">
  <div style="max-width: 560px; margin: 0 auto; padding: 48px 24px;">
    
    <!-- Main Card -->
    <div style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05); overflow: hidden; border: 1px solid #e2e8f0;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); padding: 32px; text-align: center;">
        <div style="width: 56px; height: 56px; background-color: rgba(255,255,255,0.2); border-radius: 12px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
          <span style="font-size: 28px;">📬</span>
        </div>
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.3px;">
          New Submission
        </h1>
        <p style="margin: 8px 0 0; color: rgba(255,255,255,0.85); font-size: 14px; font-weight: 500;">
          ${escapeHtml(formName)}
        </p>
      </div>
      
      <!-- Data Table -->
      <div style="padding: 8px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          ${dataRows}
        </table>
      </div>
      
      <!-- Branding Footer -->
      <div style="padding: 28px 24px; border-top: 1px solid #f1f5f9; text-align: center;">
        <p style="margin: 0; font-size: 24px; font-weight: 700; color: #0f172a; letter-spacing: -0.5px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;">
          Name: Daniyal Form
        </p>
      </div>
    </div>
    
    <!-- Footer Text -->
    <p style="text-align: center; margin-top: 28px; font-size: 12px; color: #94a3b8; font-weight: 500;">
      Powered by FormVault Engine
    </p>
  </div>
</body>
</html>
  `;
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

async function sendEmail(
  to: string,
  subject: string,
  html: string,
  gmailUser: string,
  gmailPass: string
): Promise<boolean> {
  // Use raw SMTP over TCP for Deno
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  
  try {
    const conn = await Deno.connectTls({
      hostname: "smtp.gmail.com",
      port: 465,
    });
    
    const read = async (): Promise<string> => {
      const buffer = new Uint8Array(1024);
      const n = await conn.read(buffer);
      return n ? decoder.decode(buffer.subarray(0, n)) : "";
    };
    
    const write = async (data: string): Promise<void> => {
      await conn.write(encoder.encode(data + "\r\n"));
    };
    
    // Read greeting
    await read();
    
    // EHLO
    await write("EHLO localhost");
    await read();
    
    // AUTH LOGIN
    await write("AUTH LOGIN");
    await read();
    
    // Username (base64)
    await write(btoa(gmailUser));
    await read();
    
    // Password (base64)
    await write(btoa(gmailPass));
    const authResponse = await read();
    
    if (!authResponse.includes("235")) {
      console.error("SMTP auth failed:", authResponse);
      conn.close();
      return false;
    }
    
    // MAIL FROM
    await write(`MAIL FROM:<${gmailUser}>`);
    await read();
    
    // RCPT TO
    await write(`RCPT TO:<${to}>`);
    await read();
    
    // DATA
    await write("DATA");
    await read();
    
    // Email content
    const boundary = "boundary_" + Date.now();
    const emailContent = [
      `From: "FormVault" <${gmailUser}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=utf-8`,
      ``,
      html,
      `.`,
    ].join("\r\n");
    
    await write(emailContent);
    await read();
    
    // QUIT
    await write("QUIT");
    
    conn.close();
    return true;
  } catch (error) {
    console.error("SMTP error:", error);
    return false;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight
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
    // Get formId from query params
    const url = new URL(req.url);
    const formId = url.searchParams.get("formId");

    if (!formId) {
      return new Response(JSON.stringify({ error: "Missing formId parameter" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Parse the incoming JSON data
    const formData: FormData = await req.json();

    // Capture metadata
    const timestamp = new Date().toISOString();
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

    // Save submission to database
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

    // Send emails to all recipients
    const recipientEmails = form.recipient_emails as string[];
    
    if (recipientEmails && recipientEmails.length > 0) {
      const gmailUser = Deno.env.get("GMAIL_USER");
      const gmailPass = Deno.env.get("GMAIL_PASS");

      if (gmailUser && gmailPass) {
        const emailHtml = generateEmailHtml(form.name, formData);

        // Send to all recipients
        for (const email of recipientEmails) {
          try {
            const success = await sendEmail(
              email,
              `New submission: ${form.name}`,
              emailHtml,
              gmailUser,
              gmailPass
            );
            if (success) {
              console.log(`Email sent to ${email}`);
            } else {
              console.error(`Failed to send email to ${email}`);
            }
          } catch (emailError) {
            console.error(`Failed to send email to ${email}:`, emailError);
          }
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
