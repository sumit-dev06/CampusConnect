const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://qhjkdbacbmosxcywpiza.supabase.co',
  'sb_publishable_8QnO9iX2lEhaHC8QB7w0IA_rYwzN4gh'
);

async function test() {
  const { data, error } = await supabase
    .from('results')
    .select('roll_no')
    .eq('roll_no', '25bec102');
  console.log('lowercase:', data, error);
  
  const { data: d2 } = await supabase
    .from('results')
    .select('roll_no')
    .eq('roll_no', '25BEC102');
  console.log('uppercase:', d2);
}
test();
