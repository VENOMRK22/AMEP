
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

async function testInsert() {
    const studentId = crypto.randomUUID()
    console.log('Attempting to insert profile with ID:', studentId)

    // Try to simulate what the server action does
    // Note: We are using ANON KEY here, so we are "unauthenticated" unless we sign in.
    // However, the server action runs as the "Authenticated" user (the teacher).
    // To properly simulate, we need to sign in as a teacher OR use the service role key if we had it.
    // Since we only have ANON key, we might hit RLS "permission denied" first if we don't sign in.
    // BUT, if the error is FK constraint, it will happen regardless of RLS (usually, or after RLS check).

    // Actually, to test the FK constraint, the best way is to try to insert. 
    // If I get "permission denied" it's RLS.
    // If I get "violates foreign key constraint" it's the FK.

    // Let's try to insert.
    const { error } = await supabase.from('profiles').insert({
        id: studentId,
        full_name: 'Test Mock Student',
        role: 'student',
        is_onboarded: true,
        roll_number: 'TEST-001',
        standard: '10th'
    })

    if (error) {
        console.error('Error inserting profile:', error)
    } else {
        console.log('Success! Profile inserted.')
    }
}

testInsert()
