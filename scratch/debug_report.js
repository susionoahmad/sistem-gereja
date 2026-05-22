
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://aohhrnktitmyluxqhkqn.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvaGhybmt0aXRteWx1eHFoa3FuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3OTc4MzEsImV4cCI6MjA5MjM3MzgzMX0.VKGlPyNuTPF9WjMlGI0GMH6PDurD_-VunmEOr9g2JRw')

async function debugData() {
  console.log('--- DEBUG REPORT DATA ---')
  
  // 1. Check if table has data
  const { data: raw, count, error: cErr } = await supabase.from('transaksi_keuangan').select('*', { count: 'exact' }).limit(5)
  console.log('Total Transactions count:', count)
  console.log('Sample data:', raw)
  if (cErr) console.error('Error counting:', cErr)

  // 2. Test get_financial_summary
  const { data: fin, error: fErr } = await supabase.rpc('get_financial_summary')
  console.log('Financial Summary RPC Output:', JSON.stringify(fin, null, 2))
  if (fErr) console.error('Financial Summary Error:', fErr)

  // 3. Test get_periodic_report for a specific range
  const { data: per, error: pErr } = await supabase.rpc('get_periodic_report', {
    start_date: '2000-01-01',
    end_date: '2030-12-31'
  })
  console.log('Periodic Report (Wide Range):', JSON.stringify(per, null, 2))
  if (pErr) console.error('Periodic Report Error:', pErr)
}

debugData()
