
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkSchema() {
    console.log('--- Checking RLS Policies on project_teams ---')

    const { data: policies, error } = await supabase
        .from('pg_policies')
        .select('policyname, cmd, roles')
        .eq('tablename', 'project_teams')

    // Note: accessing pg_policies via client might be blocked if not admin/service role?
    // Actually, usually it is blocked.
    // Let's try raw RPC if possible, or just try to UPDATE a row and catch exception?

    // Better idea: Try to find a team (any team) and see if we can update it? 
    // We can't update without auth.

    // If pg_policies is blocked, we can't check.
    // Let's Assume we can't check policies directly via anon client easily.

    // Instead, let's try to update a row using the "service_role" if we had it, but we don't.
    // We only have ANON key (which is basically unauthenticated if we don't pass token).

    console.log('Checking if we can read pg_policies...')
    if (error) {
        console.log('Cannot read policies directly:', error.message)
    } else {
        console.log('Policies found:', policies)
    }
}

checkSchema()
