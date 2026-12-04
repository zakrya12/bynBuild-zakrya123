import { useEffect, useState } from 'react';
import type { SaveData } from '../lib/types';
import { PLAYER_JETS, getItem } from '../lib/catalog';
import JetCraft, { variantFromId } from './JetCraft';
import { Home, Play } from 'lucide-react';

type Props = {
  save: SaveData;
  stage: number;
  onHome: () => void;
  onConfirm: (jetId: string, helperIds: string[], helperCount: number) => void;
};

export default function LoadoutScreen({ save, stage, onHome, onConfirm }: Props) {
  const jetIds = new Set([
    ...Object.keys(save.owned || {}),
    ...Object.keys(save.consumables || {}).filter((id) => (save.consumables[id] || 0) > 0),
    ...Object.keys(save.adminGranted || {}).filter((id) => save.adminGranted[id]),
    ...Object.keys(save.timedItems || {}),
    save.equippedJet,
  ]);
  const jets = Array.from(jetIds)
    .map((id) => getItem(id))
    .filter((j): j is NonNullable<typeof j> => !!j && (j.category === 'jets' || j.category === 'scaryJets' || j.category === 'craftJets' || j.category === 'vipJets'));
  const helperIdsAll = new Set([
    ...Object.keys(save.owned || {}),
    ...Object.keys(save.consumables || {}).filter((id) => (save.consumables[id] || 0) > 0),
    ...Object.keys(save.adminGranted || {}).filter((id) => save.adminGranted[id]),
    ...Object.keys(save.timedItems || {}),
    ...(save.equippedHelpers || []),
  ]);
  const helpers = Array.from(helperIdsAll)
    .map((id) => getItem(id))
    .filter((h): h is NonNullable<typeof h> => !!h && h.category === 'helpers');
  const jetList = jets.length ? jets : [getItem(save.equippedJet) || PLAYER_JETS[0]];

  const initialJet = jetList.some((j) => j.id === save.equippedJet) ? save.equippedJet : jetList[0].id;
  const availableHelperIds = helpers.map((h) => h.id);
  const initialHelpers =
    availableHelperIds.length === 1
      ? availableHelperIds
      : save.equippedHelpers.filter((id) => availableHelperIds.includes(id));

  const [jetId, setJetId] = useState(initialJet);
  const [helperIds, setHelperIds] = useState<string[]>(initialHelpers);
  const [helperCount, setHelperCount] = useState(Math.max(1, Math.min(save.helperCount || initialHelpers.length || 1, 6)));

  useEffect(() => {
    if (availableHelperIds.length === 1) setHelperIds(availableHelperIds);
  }, [availableHelperIds.join('|')]);

  const toggleHelper = (id: string) => {
    if (availableHelperIds.length === 1) {
      setHelperIds([id]);
      return;
    }
    setHelperIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 6)));
  };

  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <button type="button" onClick={onHome} className="rounded-full border border-white/15 px-3 py-1.5 text-sm">
            <Home className="ml-1 inline h-4 w-4" /> الرئيسية
          </button>
          <h1 className="text-xl font-black">تجهيز المعركة · مستوى {stage}</h1>
        </div>
        <p className="mb-4 text-sm text-zinc-300">
          اختر طائرة أساسية. المملوكة دائمة، والمؤقتة تستمر 5 جولات. اضغط على المساعدات لتحديد من يظهر في اللعب.
          إذا كانت لديك مساعدة واحدة فقط ستظهر وحدها.
        </p>

        <h2 className="mb-2 font-black text-amber-200">الطائرات</h2>
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {jetList.map((j) => {
            const owned = !!save.owned[j.id];
            const left = save.consumables[j.id] || 0;
            const on = jetId === j.id;
            return (
              <button
                key={j.id}
                type="button"
                onClick={() => setJetId(j.id)}
                className={`rounded-2xl border p-2 text-right ${on ? 'border-amber-300 bg-amber-300/10' : 'border-white/10 bg-white/5'}`}
              >
                <div className="relative mx-auto h-24 w-24">
                  {j.id.startsWith('vip-') || j.category === 'vipJets' ? (
                    <img src={j.img} alt="" className={`h-24 w-24 rounded-xl object-cover ${j.id === 'vip-jet-gov' ? 'vip-holo' : ''}`} />
                  ) : (
                    <JetCraft kind="player" variant={variantFromId(j.id)} className="h-24 w-24" />
                  )}
                </div>
                <p className="mt-1 text-xs font-black">{j.name}</p>
                <p className="text-[11px] text-zinc-300">
                  {save.adminGranted?.[j.id] ? 'ممنوحة من الإدارة' : owned ? 'مملوكة دائماً' : `متبقية: ${left} جولات`}
                </p>
                {save.timedItems?.[j.id]?.expireAt && (
                  <p className="mt-1 text-[11px] font-black text-amber-200">العد التنازلي: {Math.max(0, Math.ceil(((save.timedItems[j.id].expireAt || 0) - Date.now()) / 1000))} ث</p>
                )}
              </button>
            );
          })}
        </div>

        {helpers.length > 1 && (
          <div className="mb-3 rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="mb-2 text-sm font-bold text-sky-100">كم مساعدة تظهر داخل اللعب؟</p>
            <input type="range" min={1} max={Math.min(6, helpers.length)} value={helperCount} onChange={(e) => setHelperCount(Number(e.target.value))} className="w-full" />
            <p className="text-center text-xs text-amber-200">{helperCount} مساعدة</p>
          </div>
        )}
        <h2 className="mb-2 font-black text-sky-200">المساعدات</h2>
        {helpers.length === 0 ? (
          <p className="mb-6 text-sm text-zinc-400">لا توجد مساعدات مشتراة بعد.</p>
        ) : (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {helpers.map((h) => {
              const owned = !!save.owned[h.id];
              const left = save.consumables[h.id] || 0;
              const on = helperIds.includes(h.id);
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => toggleHelper(h.id)}
                  className={`rounded-2xl border p-2 text-right ${on ? 'border-sky-300 bg-sky-300/10' : 'border-white/10 bg-white/5'}`}
                >
                  <div className="relative mx-auto h-20 w-20">
                    {h.id.startsWith('vip-') ? (
                      <img src={h.img} alt="" className="h-20 w-20 rounded-xl object-cover" />
                    ) : (
                      <JetCraft kind="helper" variant={variantFromId(h.id)} className="h-20 w-20" />
                    )}
                  </div>
                  <p className="mt-1 text-xs font-black">{h.name}</p>
                  <p className="text-[11px] text-zinc-300">{owned ? 'مملوكة دائماً' : `متبقية: ${left} جولات`}</p>
                  <p className="text-[11px] font-bold text-emerald-300">{on ? 'ستظهر في اللعب' : 'اضغط للتحديد'}</p>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => onConfirm(jetId, availableHelperIds.length === 1 ? availableHelperIds : helperIds, helperCount)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 py-3 text-lg font-black text-black"
        >
          <Play className="h-5 w-5 fill-black" /> بدء اللعب
        </button>
      </div>
    </div>
  );
}
