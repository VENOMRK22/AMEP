
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing Supabase environment variables')
    process.exit(1)
}

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
)

async function checkData() {
    console.log('--- Checking Profiles ---')
    const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('id, full_name, role, parent_code')
        .order('created_at', { ascending: false })
        .limit(5)

    if (pError) console.error('Profiles Error:', pError)
    console.table(profiles)

    console.log('\n--- Checking Parent-Student Links ---')
    const { data: links, error: lError } = await supabase
        .from('parent_student_links')
        .select('*')

    if (lError) console.error('Links Error:', lError)
    console.table(links)

    if (links && links.length > 0) {
        console.log('\n--- Testing Join Query (Simulating Dashboard) ---')
        const { data: joinData, error: jError } = await supabase
            .from('parent_student_links')
            .select(`
                student_id,
                student:profiles!student_id(*)
            `)
            .limit(5)

        if (jError) console.error('Join Error:', jError)
        else console.log('Join Success:', JSON.stringify(joinData, null, 2))
    } else {
        console.log('No links found to test join.')
    }
}

checkData()
