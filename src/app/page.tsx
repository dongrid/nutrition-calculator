"use client";

import { useState, useMemo, useId } from "react";
import { Plus, Trash2, AlertTriangle } from "lucide-react";
import AppShell from "@/components/AppShell";
import {
  PRODUCTS,
  CATEGORY_LABELS,
  type Category,
  type Nutrients,
  type Product,
} from "@/data/products";

interface RegimenItem {
  key: string;
  product: Product;
  amount: number;
}

const ZERO_NUTRIENTS: Nutrients = {
  energy_kcal: 0,
  protein_g: 0,
  fat_g: 0,
  carb_g: 0,
  na_meq: 0,
  k_meq: 0,
  cl_meq: 0,
  ca_meq: 0,
  mg_meq: 0,
  p_mmol: 0,
  water_ml: 0,
};

function scaleNutrients(n: Nutrients, factor: number): Nutrients {
  return {
    energy_kcal: n.energy_kcal * factor,
    protein_g: n.protein_g * factor,
    fat_g: n.fat_g * factor,
    carb_g: n.carb_g * factor,
    na_meq: n.na_meq * factor,
    k_meq: n.k_meq * factor,
    cl_meq: n.cl_meq * factor,
    ca_meq: n.ca_meq * factor,
    mg_meq: n.mg_meq * factor,
    p_mmol: n.p_mmol * factor,
    water_ml: n.water_ml * factor,
  };
}

function addNutrients(a: Nutrients, b: Nutrients): Nutrients {
  return {
    energy_kcal: a.energy_kcal + b.energy_kcal,
    protein_g: a.protein_g + b.protein_g,
    fat_g: a.fat_g + b.fat_g,
    carb_g: a.carb_g + b.carb_g,
    na_meq: a.na_meq + b.na_meq,
    k_meq: a.k_meq + b.k_meq,
    cl_meq: a.cl_meq + b.cl_meq,
    ca_meq: a.ca_meq + b.ca_meq,
    mg_meq: a.mg_meq + b.mg_meq,
    p_mmol: a.p_mmol + b.p_mmol,
    water_ml: a.water_ml + b.water_ml,
  };
}

function fmt(n: number, decimals = 1): string {
  return n.toLocaleString("ja-JP", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

export default function NutritionCalculator() {
  const uid = useId();
  const [selectedCategory, setSelectedCategory] = useState<Category>("ivh");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [amount, setAmount] = useState<string>("1");
  const [regimen, setRegimen] = useState<RegimenItem[]>([]);
  const [weight, setWeight] = useState<string>("");

  const categoryProducts = useMemo(
    () => PRODUCTS.filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  const totals = useMemo(
    () =>
      regimen.reduce(
        (acc, item) =>
          addNutrients(acc, scaleNutrients(item.product.per_unit, item.amount)),
        { ...ZERO_NUTRIENTS }
      ),
    [regimen]
  );

  const npc = totals.carb_g * 3.4 + totals.fat_g * 9;
  const nitrogen = totals.protein_g / 6.25;
  const npcnRatio = nitrogen > 0 ? npc / nitrogen : null;
  const totalVolume = regimen.reduce(
    (acc, item) => acc + item.product.volume_ml * item.amount,
    0
  );

  const weightKg = parseFloat(weight);
  const hasWeight = !isNaN(weightKg) && weightKg > 0;

  function handleCategoryChange(cat: Category) {
    setSelectedCategory(cat);
    setSelectedProductId("");
  }

  function handleAdd() {
    const product = PRODUCTS.find((p) => p.id === selectedProductId);
    if (!product) return;
    const n = parseFloat(amount);
    if (isNaN(n) || n <= 0) return;
    setRegimen((prev) => [
      ...prev,
      { key: `${Date.now()}-${Math.random()}`, product, amount: n },
    ]);
    setAmount("1");
  }

  function handleRemove(key: string) {
    setRegimen((prev) => prev.filter((item) => item.key !== key));
  }

  function handleAmountChange(key: string, val: string) {
    const n = parseFloat(val);
    if (isNaN(n) || n <= 0) return;
    setRegimen((prev) =>
      prev.map((item) => (item.key === key ? { ...item, amount: n } : item))
    );
  }

  const isEmpty = regimen.length === 0;

  return (
    <AppShell
      title="栄養戦略計算"
      subtitle="IVH・経腸・経口栄養製剤の熱量・栄養素計算"
      maxWidth="6xl"
    >
      {/* 免責・注意書き */}
      <div className="mb-6 flex gap-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        <span>
          製剤データは概算値です。投与前に必ず最新の添付文書で栄養素含量を確認してください。
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* 左カラム：製品選択 */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* 患者体重 */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              患者体重（任意）
            </p>
            <div className="flex items-center gap-2">
              <input
                id={`${uid}-weight`}
                type="number"
                min="0.1"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="例: 15.5"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <span className="text-sm text-slate-500 dark:text-slate-400 shrink-0">kg</span>
            </div>
          </div>

          {/* カテゴリタブ */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              製品カテゴリ
            </p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? "bg-blue-500 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}
                >
                  {CATEGORY_LABELS[cat].split("（")[0]}
                </button>
              ))}
            </div>

            {/* 製品選択 */}
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              製品を選択
            </p>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400 mb-3"
            >
              <option value="">-- 選択してください --</option>
              {categoryProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* 量入力 + 追加ボタン */}
            {selectedProductId && (() => {
              const product = PRODUCTS.find((p) => p.id === selectedProductId)!;
              return (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-24 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {product.unit}
                  </span>
                  <button
                    onClick={handleAdd}
                    className="ml-auto flex items-center gap-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 text-sm font-medium transition-colors"
                  >
                    <Plus size={14} />
                    追加
                  </button>
                </div>
              );
            })()}
          </div>

          {/* 選択製品の栄養素プレビュー */}
          {selectedProductId && (() => {
            const product = PRODUCTS.find((p) => p.id === selectedProductId)!;
            const n = product.per_unit;
            const amt = parseFloat(amount) || 1;
            const scaled = scaleNutrients(n, amt);
            return (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  プレビュー（{fmt(amt, 1)}{product.unit}あたり）
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  {[
                    ["熱量", `${fmt(scaled.energy_kcal)} kcal`],
                    ["タンパク", `${fmt(scaled.protein_g)} g`],
                    ["脂質", `${fmt(scaled.fat_g)} g`],
                    ["糖質", `${fmt(scaled.carb_g)} g`],
                    ["水分", `${fmt(scaled.water_ml)} mL`],
                    ["Na", `${fmt(scaled.na_meq)} mEq`],
                    ["K", `${fmt(scaled.k_meq)} mEq`],
                    ["Cl", `${fmt(scaled.cl_meq)} mEq`],
                    ["Ca", `${fmt(scaled.ca_meq)} mEq`],
                    ["Mg", `${fmt(scaled.mg_meq)} mEq`],
                    ["P", `${fmt(scaled.p_mmol)} mmol`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{label}</span>
                      <span className="text-slate-800 dark:text-slate-100 font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* 右カラム：処方リスト + 合計 */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* 処方内容 */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
              処方内容
            </p>
            {isEmpty ? (
              <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">
                左のパネルから製品を追加してください
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {regimen.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50 px-3 py-2"
                  >
                    <span className="flex-1 text-sm text-slate-700 dark:text-slate-200 truncate">
                      {item.product.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min="0.1"
                        step="0.5"
                        value={item.amount}
                        onChange={(e) => handleAmountChange(item.key, e.target.value)}
                        className="w-16 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-2 py-1 text-sm text-center text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-400"
                      />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {item.product.unit}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemove(item.key)}
                      className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                      aria-label="削除"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 栄養素合計 */}
          {!isEmpty && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-4">
                1日合計
              </p>

              {/* メイン指標 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: "熱量", value: fmt(totals.energy_kcal), unit: "kcal", color: "blue" },
                  { label: "タンパク", value: fmt(totals.protein_g), unit: "g", color: "green" },
                  { label: "脂質", value: fmt(totals.fat_g), unit: "g", color: "orange" },
                  { label: "糖質", value: fmt(totals.carb_g), unit: "g", color: "purple" },
                ].map(({ label, value, unit, color }) => (
                  <div
                    key={label}
                    className={`rounded-xl p-3 ${
                      color === "blue"
                        ? "bg-blue-50 dark:bg-blue-950"
                        : color === "green"
                        ? "bg-emerald-50 dark:bg-emerald-950"
                        : color === "orange"
                        ? "bg-orange-50 dark:bg-orange-950"
                        : "bg-purple-50 dark:bg-purple-950"
                    }`}
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>
                    <p className={`text-lg font-bold ${
                      color === "blue"
                        ? "text-blue-600 dark:text-blue-400"
                        : color === "green"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : color === "orange"
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-purple-600 dark:text-purple-400"
                    }`}>
                      {value}
                      <span className="text-xs font-normal ml-1 text-slate-500 dark:text-slate-400">{unit}</span>
                    </p>
                    {hasWeight && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {fmt(
                          (label === "熱量"
                            ? totals.energy_kcal
                            : label === "タンパク"
                            ? totals.protein_g
                            : label === "脂質"
                            ? totals.fat_g
                            : totals.carb_g) / weightKg,
                          1
                        )}{" "}
                        {unit}/kg
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* 水分 */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-700/50 px-4 py-2 mb-4">
                <span className="text-sm text-slate-600 dark:text-slate-300">水分</span>
                <div className="text-right">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {fmt(totals.water_ml)} mL
                  </span>
                  {hasWeight && (
                    <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                      ({fmt(totals.water_ml / weightKg)} mL/kg)
                    </span>
                  )}
                  <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                    投与量 {fmt(totalVolume)} mL
                  </span>
                </div>
              </div>

              {/* 電解質 */}
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">電解質</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4">
                {[
                  ["Na", totals.na_meq, "mEq"],
                  ["K", totals.k_meq, "mEq"],
                  ["Cl", totals.cl_meq, "mEq"],
                  ["Ca", totals.ca_meq, "mEq"],
                  ["Mg", totals.mg_meq, "mEq"],
                  ["P", totals.p_mmol, "mmol"],
                ].map(([label, value, unit]) => (
                  <div
                    key={label as string}
                    className="rounded-lg border border-slate-100 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 px-3 py-2"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">{label as string}</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {fmt(value as number, 1)}
                      <span className="text-xs font-normal text-slate-400 dark:text-slate-500 ml-0.5">
                        {unit as string}
                      </span>
                    </p>
                    {hasWeight && (
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        {fmt((value as number) / weightKg, 2)}/{unit === "mEq" ? "mEq" : "mmol"}/kg
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* IVH専用指標：NPC/N比 */}
              {(totals.carb_g > 0 || totals.fat_g > 0) && nitrogen > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/30 px-4 py-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    NPC / 窒素比
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">NPC</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {fmt(npc)} kcal
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">N</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {fmt(nitrogen, 2)} g
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">NPC/N比</p>
                      <p className={`font-bold text-base ${
                        npcnRatio !== null && npcnRatio >= 100 && npcnRatio <= 250
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}>
                        {npcnRatio !== null ? fmt(npcnRatio, 0) : "—"}
                        <span className="text-xs font-normal text-slate-400 dark:text-slate-500 ml-1">
                          kcal/gN
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
