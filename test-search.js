const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
async function test() {
  const { data, error } = await supabase.from('results').select('roll_no, student_name').ilike('student_name', '%Rahul%').limit(5);
  console.log(data, error);
}
test();
