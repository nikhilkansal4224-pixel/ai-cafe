export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "https://uufvqkkcoorygvktbagu.supabase.co";
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1ZnZxa2tjb29yeWd2a3RiYWd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4NzAyNzcsImV4cCI6MjEwOTQ0NjI3N30.bLfcD_cyc59dMQIq00EnBVLgnA7wnOoxydmYe5wvN8g";
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_TUIykmgXJdDdegxhkGm4Tg_Oky_myKQ";

  res.status(200).json({
    SUPABASE_URL: supabaseUrl,
    SUPABASE_ANON_KEY: supabaseAnonKey,
    SUPABASE_PUBLISHABLE_KEY: supabasePublishableKey
  });
}
