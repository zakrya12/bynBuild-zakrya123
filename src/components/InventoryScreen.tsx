import { Coins, Home } from 'lucide-react';
import type { SaveData } from '../lib/types';
import { ALL_ITEMS, getItem } from '../lib/catalog';
import { formatCoins } from '../lib/game';
import JetCraft, { variantFromId } from './JetCraft';

type Props = {
  save: SaveData;
  onHome: () => void;
  onEquipJet: (id: string) => void;
  onToggleHelper: (id: string) => void;
};

export default function InventoryScreen({ save, onHome, onEquipJet, onToggleHelper }: Props) {
  const ownedItems = ALL_ITEMS.filter((it) => save.owned[it.id] || (save.consumables[it.id] || 0) > 0);

  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-5xl px-3 py-5 sm:px-6">
        <header className="mb-4 flex items-center justify-between">
          <button type="button" onClick={onHome} className="rounded-full border border-white/15 px-3 py-1.5 text-sm">
            <Home className="ml-1 inline h-4 w-4" /> الرئيسية
          </button>
          <h1 className="text-xl font-black">جميع مشترياتي</h1>
          <div className="inline-flex items-center gap-1 text-sm font-bold text-amber-200">
            <Coins className="h-4 w-4" /> {formatCoins(save.coins)}
          </div>
        </header>
        {ownedItems.length === 0 ? (
          <p className="text-center text-zinc-400">لا توجد مشتريات بعد. اشترِ من المتجر.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {ownedItems.map((it) => {
              const owned = !!save.owned[it.id];
              const stock = save.consumables[it.id] || 0;
              return (
                <div key={it.id} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                  {it.id.startsWith('vip-') || it.category === 'vipJets' ? (
                    <img src={it.img} alt="" className={`h-20 w-20 rounded-xl object-cover ${it.id === 'vip-jet-gov' ? 'vip-holo' : ''}`} />
                  ) : it.category === 'jets' || it.category === 'scaryJets' || it.category === 'craftJets' || it.category === 'helpers' ? (
                    <div className="relative h-20 w-20">
                      <JetCraft
                        kind={it.category === 'helpers' ? 'helper' : it.category === 'scaryJets' ? 'enemy' : 'player'}
                        variant={variantFromId(it.id)}
                        className="h-20 w-20"
                      />
                    </div>
                  ) : (
                    <img src={it.img} alt="" className="h-20 w-20 rounded-xl object-contain p-1" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-black">
                      {it.name}
                      {save.adminGranted?.[it.id] ? (
                        <span className="mr-2 rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 px-2 py-0.5 text-[10px] font-black text-black">ممنوحة من الإدارة</span>
                      ) : null}
                    </p>
                    <p className="text-xs text-zinc-300">
                      {save.timedItems?.[it.id]
                        ? `ممنوحة · ${typeof save.timedItems[it.id].roundsLeft === 'number' ? `${save.timedItems[it.id].roundsLeft} جولة` : save.timedItems[it.id].expireAt ? `حتى ${new Date(save.timedItems[it.id].expireAt!).toLocaleString('ar-EG')}` : 'محدد'}`
                        : owned
                          ? 'مملوكة دائماً'
                          : `جولات متبقية: ${stock}`}
                    </p>
                    {(it.category === 'jets' || it.category === 'scaryJets' || it.category === 'craftJets' || it.category === 'vipJets') && (
                      <button type="button" onClick={() => onEquipJet(it.id)} className="mt-2 rounded-lg bg-amber-400 px-2 py-1 text-xs font-bold text-black">
                        {save.equippedJet === it.id ? 'مجهزة' : 'تجهيز'}
                      </button>
                    )}
                    {it.category === 'helpers' && (
                      <button type="button" onClick={() => onToggleHelper(it.id)} className="mt-2 rounded-lg border border-white/20 px-2 py-1 text-xs">
                        {save.equippedHelpers.includes(it.id) ? 'فصل' : 'دمج'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-4 text-xs text-zinc-500">خطوط دائمة: {save.fireLinesOwned} · خطوط استهلاك: {save.fireLinesConsumable}</p>
        <p className="hidden">{getItem(save.equippedJet)?.name}</p>
      </div>
    </div>
  );
}
