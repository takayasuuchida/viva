import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://kngkckweonnnhfocfqan.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtuZ2tja3dlb25ubmhmb2NmcWFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5OTQwODUsImV4cCI6MjA5NzU3MDA4NX0.lUeIniKLSh3wxjTL0JGB0PAamSv3X8JEidZtvKhO8-E";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// アプリ設定を全部取ってきて {key: value} に整形
export async function loadAppSettings() {
  const { data, error } = await supabase.from("app_settings").select("key, value");
  if (error) { console.warn("app_settings load error:", error); return {}; }
  const map = {};
  for (const row of data || []) map[row.key] = row.value;
  return map;
}

// キャスト取得
export async function loadCasts() {
  const { data, error } = await supabase.from("casts").select("*").order("created_at", { ascending: true });
  if (error) { console.warn("casts load error:", error); return null; }
  return data || [];
}

// キャスト追加
export async function insertCast({ name, attributes = [], drink_back_yen = 500, shot_back_yen = null }) {
  const { data, error } = await supabase.from("casts").insert({ name, attributes, drink_back_yen, shot_back_yen, active: true }).select().single();
  if (error) throw error;
  return data;
}

// キャスト更新
export async function updateCast(id, patch) {
  const { data, error } = await supabase.from("casts").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

// キャスト削除（論理: active=false）
export async function deactivateCast(id) {
  const { error } = await supabase.from("casts").update({ active: false }).eq("id", id);
  if (error) throw error;
}

// house_policy 取得
export async function loadHousePolicy() {
  const { data, error } = await supabase.from("house_policy").select("*").order("category");
  if (error) { console.warn("house_policy load error:", error); return []; }
  return data || [];
}

// ドリンク注文（複数種別対応）
export async function insertDrinkOrder({ table_session_id, cast_id = null, kind, price_yen, back_yen = 0 }) {
  const business_date = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase.from("drink_orders").insert({
    business_date, table_session_id, cast_id, kind, price_yen, back_yen,
  }).select().single();
  if (error) throw error;
  return data;
}

// 当日の drink_orders 集計（キャスト別）
export async function loadTodayOrderSummary() {
  const business_date = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase.from("drink_orders").select("cast_id, kind, back_yen").eq("business_date", business_date);
  if (error) { console.warn("summary load error:", error); return []; }
  return data || [];
}

// keep-alive ping（Supabase 無料プランの自動停止対策）
export async function keepAlivePing() {
  try { await supabase.from("app_settings").select("key").limit(1); } catch (e) {}
}
