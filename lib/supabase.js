import { createClient } from '@supabase/supabase-js';

let supabaseInstance = null;

/**
 * Retourne le client Supabase. 
 * Utilise des valeurs par défaut pour éviter les crashs pendant le build Vercel.
 */
export const getSupabase = () => {
    if (supabaseInstance) return supabaseInstance;

    // Utilisation des clés fournies par l'utilisateur comme valeurs par défaut
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jrkgdyqxxkpvjlnfbvui.supabase.co';
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impya2dkeXF4eGtwdmpsbmZidnVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NTY0OTYsImV4cCI6MjA4NDIzMjQ5Nn0.W2f0RK7GOOp2EdjT17ecnEUdcxoLtpDxV_96Zb5_xzM';

    if (!url || !key) {
        throw new Error("Supabase URL and Key must be provided either via env or defaults.");
    }

    supabaseInstance = createClient(url, key);
    return supabaseInstance;
};
