"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Company = {
  id: number;
  name: string;
  industry: string;
  currentValuation: number;
};

type Player = {
  name: string;
  position: number;
  cash: number;
};

const INITIAL_COMPANIES: Company[] = [
  { id: 0, name: "Alpha AI", industry: "Tech", currentValuation: 12000 },
  { id: 1, name: "Green Energy", industry: "Energy", currentValuation: 9000 },
  { id: 2, name: "FinCore", industry: "Finance", currentValuation: 10000 },
  { id: 3, name: "FoodMart", industry: "Food", currentValuation: 7800 },
  { id: 4, name: "CloudNet", industry: "Tech", currentValuation: 15000 },
  { id: 5, name: "Medica", industry: "Health", currentValuation: 11000 },
  { id: 6, name: "Mobility", industry: "Transport", currentValuation: 8500 },
  { id: 7, name: "CyberBank", industry: "Finance", currentValuation: 13200 },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function Home() {
  const [player, setPlayer] = useState<Player>({ name: "Player 1", position: 0, cash: 30000 });
  const [companies, setCompanies] = useState<Company[]>(INITIAL_COMPANIES);
  const [log, setLog] = useState<string[]>(["ゲーム開始！サイコロを振って進もう。"]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadCompanies = async () => {
      setLoading(true);
      const { data, error } = await supabase.from<Company>("companies").select("id,name,industry,current_valuation");
      if (error) {
        console.warn("Supabase companies fetch failed", error.message);
      } else if (data?.length) {
        const normalized = data.map((item) => ({
          id: Number(item.id),
          name: item.name,
          industry: item.industry,
          currentValuation: Number((item as any).current_valuation ?? item.currentValuation ?? 0),
        }));
        setCompanies(normalized);
      }
      setLoading(false);
    };
    loadCompanies();
  }, []);

  const rollDice = () => Math.floor(Math.random() * 6) + 1;

  const applyValuationChange = (company: Company) => {
    const randomFactor = (Math.random() - 0.5) * 0.2;
    const industryBoost = company.industry === "Tech" ? 0.03 : company.industry === "Finance" ? 0.02 : 0;
    const newVal = company.currentValuation * (1 + randomFactor + industryBoost);
    return clamp(Math.round(newVal), 1000, 1000000);
  };

  const onMove = () => {
    const dice = rollDice();
    const nextPos = (player.position + dice) % companies.length;
    const landed = companies[nextPos];
    const nextValuation = applyValuationChange(landed);
    const updatedCompanies = companies.map((c) =>
      c.id === landed.id ? { ...c, currentValuation: nextValuation } : c,
    );

    setPlayer((prev) => ({ ...prev, position: nextPos }));
    setCompanies(updatedCompanies);

    setLog((prev) => [
      `サイコロ: ${dice} → ${landed.name}(${landed.industry})に着地`,
      `${landed.name}の時価総額: ${landed.currentValuation.toLocaleString()} → ${nextValuation.toLocaleString()}`,
      ...prev,
    ].slice(0, 8));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="mx-auto w-full max-w-5xl rounded-2xl border border-slate-700 bg-slate-900 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Equity Flux - Sugoroku</p>
            <h1 className="mt-1 text-2xl font-bold">ビジネスすごろく（基本版）</h1>
            <p className="mt-1 text-sm text-slate-300">到着した会社の株価が動きます。リアルタイム同期は次フェーズ。</p>
          </div>
          <button
            onClick={onMove}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400"
          >
            サイコロを振る
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">
            <div className="text-xs uppercase text-slate-400">プレイヤー</div>
            <div className="mt-1 text-lg font-semibold">{player.name}</div>
            <div className="text-sm text-slate-300">位置: {player.position}</div>
            <div className="text-sm text-emerald-300">現預金: ¥{player.cash.toLocaleString()}</div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">
            <div className="text-xs uppercase text-slate-400">着地先</div>
            <div className="mt-1 text-lg font-semibold">{companies[player.position].name}</div>
            <div className="text-sm text-slate-300">業種: {companies[player.position].industry}</div>
            <div className="text-sm text-emerald-300">時価総額: ¥{companies[player.position].currentValuation.toLocaleString()}</div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-3 sm:col-span-2">
            <div className="text-xs uppercase text-slate-400">ルール</div>
            <ul className="mt-1 list-disc pl-4 text-xs text-slate-300">
              <li>サイコロを振って進みます。</li>
              <li>着地した会社の時価総額が変動します。</li>
              <li>次に「Hostile takeover」や「所有権」を実装できます。</li>
            </ul>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-700 bg-slate-800 p-3">
          <div className="mb-2 text-sm font-semibold text-slate-200">企業ボード</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {companies.map((c, idx) => (
              <div
                key={c.id}
                className={`rounded-lg border p-2 ${player.position === idx ? "border-emerald-300 bg-emerald-900/20" : "border-slate-600 bg-slate-900"}`}
              >
                <div className="text-[11px] uppercase tracking-wider text-slate-400">{idx} - {c.industry}</div>
                <div className="mt-1 text-sm font-semibold">{c.name}</div>
                <div className="text-xs text-slate-300">時価: ¥{c.currentValuation.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-700 bg-slate-800 p-3">
          <div className="mb-2 text-sm font-semibold text-slate-200">最近のログ</div>
          <div className="space-y-1 text-xs text-slate-300">
            {log.map((line, idx) => (
              <div key={`${line}-${idx}`} className="rounded-md bg-slate-900/80 p-2">{line}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
