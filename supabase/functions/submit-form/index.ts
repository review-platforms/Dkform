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
        <td style="padding: 18px 24px; border-bottom: 1px solid #E5E7EB; font-weight: 500; color: #6B7280; font-size: 13px; width: 140px; vertical-align: top; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;">
          ${escapeHtml(key)}
        </td>
        <td style="padding: 18px 24px; border-bottom: 1px solid #E5E7EB; color: #111827; font-size: 15px; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;">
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
<body style="margin: 0; padding: 0; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #F9FAFB;">
  <div style="max-width: 580px; margin: 0 auto; padding: 40px 20px;">
    
    <!-- Floating Card -->
    <div style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08); overflow: hidden;">
      
      <!-- Vibrant Header Bar -->
      <div style="background: linear-gradient(135deg, #6366F1 0%, #4F46E5 100%); padding: 28px 32px; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700; letter-spacing: -0.3px; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;">
          New Submission
        </h1>
        <p style="margin: 6px 0 0; color: rgba(255,255,255,0.9); font-size: 14px; font-weight: 500; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;">
          ${escapeHtml(formName)}
        </p>
      </div>
      
      <!-- Clean Data Rows -->
      <div style="padding: 0;">
        <table style="width: 100%; border-collapse: collapse;">
          ${dataRows}
        </table>
      </div>
      
      <!-- Custom Branding -->
      <div style="padding: 32px 24px; text-align: center; border-top: 1px solid #E5E7EB;">
        <p style="margin: 0; font-size: 22px; font-weight: 700; color: #4338CA; letter-spacing: -0.4px; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;">
          Name: Daniyal Form
        </p>
      </div>
    </div>
    
    <!-- Footer -->
    <p style="text-align: center; margin-top: 24px; font-size: 11px; color: #9CA3AF; font-weight: 400; font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;">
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
