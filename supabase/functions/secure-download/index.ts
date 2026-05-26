import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const MAX_DOWNLOADS = 3;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing download token' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Server not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: order, error } = await supabase
      .from('orders')
      .select('*, products(*)')
      .eq('download_token', token)
      .eq('status', 'paid')
      .maybeSingle();

    if (error || !order) {
      return new Response(JSON.stringify({ error: 'Invalid or expired download token' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (order.token_expires_at && new Date(order.token_expires_at) < new Date()) {
      return new Response(JSON.stringify({ error: 'Download token has expired' }), {
        status: 410,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const currentCount = order.download_count || 0;

    // Enforce download cap
    if (currentCount >= MAX_DOWNLOADS) {
      return new Response(JSON.stringify({ error: 'Download limit reached' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Increment count before returning the URL
    await supabase
      .from('orders')
      .update({ download_count: currentCount + 1 })
      .eq('id', order.id);

    const rawFileUrl: string = order.products?.file_url || '';

    // Generate a short-lived signed URL if the file is in Supabase Storage
    // (file_url stored as "bucket/path/to/file.pdf")
    let fileUrl = rawFileUrl;
    if (rawFileUrl && !rawFileUrl.startsWith('http')) {
      const slashIndex = rawFileUrl.indexOf('/');
      if (slashIndex > 0) {
        const bucket = rawFileUrl.substring(0, slashIndex);
        const path = rawFileUrl.substring(slashIndex + 1);
        const { data: signed } = await supabase.storage
          .from(bucket)
          .createSignedUrl(path, 300); // 5-minute expiry
        if (signed?.signedUrl) {
          fileUrl = signed.signedUrl;
        }
      }
    }

    return new Response(
      JSON.stringify({
        valid: true,
        productTitle: order.products?.title || 'Your Guide',
        fileUrl,
        downloadCount: currentCount + 1,
        downloadsRemaining: MAX_DOWNLOADS - (currentCount + 1),
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
