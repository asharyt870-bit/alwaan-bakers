import { createClient } from
'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL =
'https://xdbhegomznuwfiujnxma.supabase.co';

const SUPABASE_KEY =
'sb_publishable_f413lnN999pXBbF8Hi-NzQ_TiWi1Yau';

window.supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
