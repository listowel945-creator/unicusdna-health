import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { LIBRARY_BUCKET } from "@/lib/library";

/** Downloads an open-access reference. Storage rules only allow files the admin marked "public with download". */
export async function GET(req: NextRequest, ctx: RouteContext<"/library/[id]/file">) {
  if (!supabaseConfigured) return new NextResponse("Not found", { status: 404 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const supabase = createPublicClient();
  const { data: item } = await supabase.from("reference_items").select("visibility, file_name").eq("id", id).eq("visibility", "public").maybeSingle();
  if (!item) return new NextResponse("This file isn't available for download.", { status: 404 });
  // The public key can't see file paths, so look the path up through the storage listing rules instead.
  const { data: path } = await supabase.rpc("public_reference_file_path", { item: id });
  if (!path) return new NextResponse("This file isn't available for download.", { status: 404 });
  const download = req.nextUrl.searchParams.has("download");
  const { data, error } = await supabase.storage.from(LIBRARY_BUCKET).createSignedUrl(path as string, 300, { download: download ? item.file_name : false });
  if (error || !data) return new NextResponse("This file isn't available right now.", { status: 500 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "no-store" } });
}
