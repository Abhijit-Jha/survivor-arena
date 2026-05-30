'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { META_UPGRADES, metaUpgradeCost } from '@/lib/save/SaveManager';
import { useMetaStore } from '@/stores/metaStore';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/utils';

const UPGRADE_LABELS: Record<string, { name: string; desc: string }> = {
  meta_might: { name: 'Might', desc: '+2% damage per tier' },
  meta_vitality: { name: 'Vitality', desc: '+3% max HP per tier' },
  meta_swift: { name: 'Swiftness', desc: '+2% move speed per tier' },
  meta_magnet: { name: 'Magnet', desc: '+3% pickup radius per tier' },
  meta_luck: { name: 'Luck', desc: '+2 luck per tier' },
  meta_armor: { name: 'Armor', desc: '+2 armor per tier' },
};

export default function GloryPage() {
  const loadAll = useMetaStore((s) => s.loadAll);
  const meta = useMetaStore((s) => s.meta);
  const purchaseUpgrade = useMetaStore((s) => s.purchaseUpgrade);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <main className="min-h-screen bg-[#1d1d2b] px-4 py-8 text-[#f1faee]">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-[#a8a8b8] hover:text-[#f4a261]">← Back</Link>
        <h1 className="mt-4 font-serif text-4xl font-bold text-[#f4a261]">Glory Forge</h1>
        <p className="mt-2 text-[#a8a8b8]">Permanent upgrades between runs · Glory: {formatNumber(meta.glory)}</p>

        <ul className="mt-8 space-y-4">
          {META_UPGRADES.map((u) => {
            const tier = meta.upgrades[u.id] ?? 0;
            const cost = metaUpgradeCost(tier);
            const label = UPGRADE_LABELS[u.id]!;
            const maxed = tier >= 5;
            return (
              <li key={u.id} className="flex items-center justify-between rounded-lg border border-[#2a2a3c] bg-[#2a2a3c] p-4">
                <div>
                  <h3 className="font-bold">{label.name} <span className="text-[#f4a261]">T{tier}/5</span></h3>
                  <p className="text-sm text-[#a8a8b8]">{label.desc}</p>
                </div>
                <Button
                  size="sm"
                  disabled={maxed || meta.glory < cost}
                  onClick={() => purchaseUpgrade(u.id)}
                >
                  {maxed ? 'Max' : `${cost} Glory`}
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
