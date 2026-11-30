export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ethjhohikzkjkvbqzvgm.supabase.co";
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV0aGpob2hpa3pramt2YnF6dmdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE5OTUwODAsImV4cCI6MjEwNzU3MTA4MH0.qYb1h9R2cbm76tJYzF6gxEfi2MlI2KKE7Usf9SeA1-E";
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_uza-eUCNyqumN8ii17c4cw_pyy9Ihva";

  res.status(200).json({
    SUPABASE_URL: supabaseUrl,
    SUPABASE_ANON_KEY: supabaseAnonKey,
    SUPABASE_PUBLISHABLE_KEY: supabasePublishableKey
  });
}
