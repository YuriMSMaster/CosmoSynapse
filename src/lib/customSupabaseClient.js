import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ytvvtblwoeoksahrrpfp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0dnZ0Ymx3b2Vva3NhaHJycGZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MDIwODYsImV4cCI6MjA4MDM3ODA4Nn0.EUB95U74qDtmN5SNqxyDXxmCKT1S1VvqDwNH0o6sUFQ';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
