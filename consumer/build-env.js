const fs = require('fs');
const path = require('path');

let envUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
let envKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let envPub = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Read .env file if present
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  const urlMatch = content.match(/SUPABASE_URL\s*=\s*([^\r\n#]+)/);
  const keyMatch = content.match(/SUPABASE_ANON_KEY\s*=\s*([^\r\n#]+)/);
  const pubMatch = content.match(/SUPABASE_PUBLISHABLE_KEY\s*=\s*([^\r\n#]+)/);
  if (urlMatch && !process.env.SUPABASE_URL) envUrl = urlMatch[1].trim();
  if (keyMatch && !process.env.SUPABASE_ANON_KEY) envKey = keyMatch[1].trim();
  if (pubMatch && !process.env.SUPABASE_PUBLISHABLE_KEY) envPub = pubMatch[1].trim();
}

envUrl = envUrl || "https://uufvqkkcoorygvktbagu.supabase.co";
envKey = envKey || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1ZnZxa2tjb29yeWd2a3RiYWd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4NzAyNzcsImV4cCI6MjEwOTQ0NjI3N30.bLfcD_cyc59dMQIq00EnBVLgnA7wnOoxydmYe5wvN8g";
envPub = envPub || "sb_publishable_TUIykmgXJdDdegxhkGm4Tg_Oky_myKQ";

const outContent = `/**
 * SOLARIS CAFE CONSUMER - RUNTIME ENVIRONMENT CONFIGURATION
 * Generated from .env and deployment environment variables.
 */
(function() {
  window.ENV_SUPABASE_URL = ${JSON.stringify(envUrl)};
  window.ENV_SUPABASE_ANON_KEY = ${JSON.stringify(envKey)};
  window.ENV_SUPABASE_PUBLISHABLE_KEY = ${JSON.stringify(envPub)};
})();
`;

const targetPath = path.join(__dirname, 'frontend', 'assets', 'js', 'env-config.js');
fs.mkdirSync(path.dirname(targetPath), { recursive: true });
fs.writeFileSync(targetPath, outContent, 'utf8');
console.log('✓ consumer/frontend/assets/js/env-config.js synchronized with .env: ' + envUrl);
