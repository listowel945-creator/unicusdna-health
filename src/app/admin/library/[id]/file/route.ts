import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { LIBRARY_BUCKET } from "@/lib/library";

/** Opens (or with ?download=1, downloads) a library file through a short-lived private link. */
export async function GET(req: NextRequest, ctx: RouteContext<"/admin/library/[id]/file">) {
  const { supabase } = await requireAdmin();
  const { id } = await ctx.params;
  const { data: item } = await supabase.from("reference_items").select("file_path, file_name").eq("id", id).single();
  if (!item) return new NextResponse("Not found", { status: 404 });
  const download = req.nextUrl.searchParams.has("download");
  const { data, error } = await supabase.storage.from(LIBRARY_BUCKET).createSignedUrl(item.file_path, 300, { download: download ? item.file_name : false });
  if (error || !data) return new NextResponse(`Couldn't open the file (${error?.message ?? "no link"}).`, { status: 500 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}
