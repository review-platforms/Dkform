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
  // Generate a 4-character alphanumeric ID
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let i = 0; i < 4; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

interface SmtpAccount {
  user: string;
  pass: string;
}

function getSmtpAccounts(): SmtpAccount[] {
  const accounts: SmtpAccount[] = [];
  
  // Account 1
  const user1 = Deno.env.get("GMAIL_USER");
  const pass1 = Deno.env.get("GMAIL_PASS");
  if (user1 && pass1) accounts.push({ user: user1, pass: pass1 });
  
  // Account 2
  const user2 = Deno.env.get("GMAIL_USER_2");
  const pass2 = Deno.env.get("GMAIL_PASS_2");
  if (user2 && pass2) accounts.push({ user: user2, pass: pass2 });
  
  // Account 3
  const user3 = Deno.env.get("GMAIL_USER_3");
  const pass3 = Deno.env.get("GMAIL_PASS_3");
  if (user3 && pass3) accounts.push({ user: user3, pass: pass3 });
  
  return accounts;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

async function sendEmailWithAccount(
  to: string,
  subject: string,
  html: string,
  account: SmtpAccount,
  messageId: string
): Promise<boolean> {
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
    await write(btoa(account.user));
    await read();
    
    // Password (base64)
    await write(btoa(account.pass));
    const authResponse = await read();
    
    if (!authResponse.includes("235")) {
      console.error(`SMTP auth failed for ${account.user}:`, authResponse);
      conn.close();
      return false;
    }
    
    // MAIL FROM
    await write(`MAIL FROM:<${account.user}>`);
    await read();
    
    // RCPT TO
    await write(`RCPT TO:<${to}>`);
    await read();
    
    // DATA
    await write("DATA");
    await read();
    
    // Email content with unique Message-ID to prevent threading
    const emailContent = [
      `From: "FormVault" <${account.user}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      `Message-ID: <${messageId}@formvault.app>`,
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
    console.error(`SMTP error for ${account.user}:`, error);
    return false;
  }
}

async function sendEmailWithRotation(
  to: string,
  subject: string,
  html: string,
  messageId: string
): Promise<{ success: boolean; usedAccount?: string }> {
  const accounts = getSmtpAccounts();
  
  if (accounts.length === 0) {
    console.error("No SMTP accounts configured");
    return { success: false };
  }
  
  // Shuffle accounts for random rotation
  const shuffledAccounts = shuffleArray(accounts);
  
  // Try each account until one succeeds
  for (const account of shuffledAccounts) {
    console.log(`Attempting to send email via ${account.user}...`);
    const success = await sendEmailWithAccount(to, subject, html, account, messageId);
    
    if (success) {
      return { success: true, usedAccount: account.user };
    }
    
    console.log(`Failed with ${account.user}, trying next account...`);
  }
  
  console.error("All SMTP accounts failed");
  return { success: false };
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

    // Send emails to all recipients using SMTP rotation
    const recipientEmails = form.recipient_emails as string[];
    
    if (recipientEmails && recipientEmails.length > 0) {
      const emailHtml = generateEmailHtml(form.name, formData);
      
      // Generate clean subject line: [Form Name] - New Submission (#ShortID)
      const shortId = generateShortId();
      const uniqueSubject = `${form.name} - New Submission (#${shortId})`;

      // Send to all recipients with SMTP rotation
      for (const email of recipientEmails) {
        try {
          // Generate unique Message-ID for each email to prevent threading
          const messageId = `${Date.now()}-${Math.random().toString(36).substring(2, 12)}`;
          
          const result = await sendEmailWithRotation(
            email,
            uniqueSubject,
            emailHtml,
            messageId
          );
          
          if (result.success) {
            console.log(`Email sent to ${email} via ${result.usedAccount} with subject: ${uniqueSubject}`);
          } else {
            console.error(`Failed to send email to ${email} (all SMTP accounts failed)`);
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
