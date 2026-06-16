import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { calcChurnStage } from "@/lib/churn";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("last_visit", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const supabase = getSupabase();
  const rows: { name: string; phone?: string; last_visit: string; favorite_menu?: string }[] =
    await req.json();

  const STORE_ID = "demo-store";

  const records = rows.map((r) => {
    const { stage, daysSinceVisit } = calcChurnStage(r.last_visit);
    return {
      store_id: STORE_ID,
      name: r.name,
      phone: r.phone || null,
      last_visit: r.last_visit,
      favorite_menu: r.favorite_menu || null,
      churn_stage: stage,
      days_since_visit: daysSinceVisit,
    };
  });

  const { error } = await supabase
    .from("customers")
    .upsert(records, { onConflict: "phone" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ inserted: records.length });
}
