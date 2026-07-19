"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Activity, Check, Database, Minus, Shield } from "lucide-react";
import { useTranslations } from "next-intl";

import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";
import { Profile } from "../types";
import { Button } from "./Components";

export default function PricingTable() {
  const t = useTranslations('Pricing');
  const { user, session, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const tiers = [
    {
      id: 'free',
      name: t('tiers.free.name'),
      description: t('tiers.free.description'),
      features: [t('tiers.free.features.transformations'), t('tiers.free.features.personas'), t('tiers.free.features.speed')],
      priceId: 'demo-free',
    },
    {
      id: 'pro',
      name: t('tiers.pro.name'),
      description: t('tiers.pro.description'),
      features: [t('tiers.pro.features.transformations'), t('tiers.pro.features.personas'), t('tiers.pro.features.speed'), t('tiers.pro.features.memory')],
      priceId: 'demo-pro',
    },
    {
      id: 'power',
      name: t('tiers.power.name'),
      description: t('tiers.power.description'),
      features: [t('tiers.power.features.transformations'), t('tiers.power.features.personas'), t('tiers.power.features.analytics'), t('tiers.power.features.access')],
      priceId: 'demo-power',
    },
  ];

  const comparisonFeatures = [
    { name: t('comparison.features.transformations'), free: t('comparison.values.50mo'), pro: t('comparison.values.2000mo'), power: t('comparison.values.unlimited') },
    { name: t('comparison.features.personas'), free: '1', pro: '5', power: t('comparison.values.unlimited') },
    { name: t('comparison.features.aiModel'), free: 'Deterministic simulator', pro: 'Deterministic simulator', power: 'Deterministic simulator' },
    { name: t('comparison.features.longTermMemory'), free: false, pro: true, power: true },
    { name: t('comparison.features.analyticsDashboard'), free: false, pro: false, power: true },
    { name: t('comparison.features.apiAccess'), free: false, pro: false, power: false },
  ];

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    setProfileLoading(true);
    const { data, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (profileError) console.error('Error fetching profile:', profileError);
    else setProfile(data);
    setProfileLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (user) fetchProfile();
    else setProfileLoading(false);
  }, [user, authLoading, fetchProfile]);

  const handleCheckout = async (priceId: string) => {
    if (!user) return;
    setActionLoading(true);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ tier: priceId.replace('demo-', ''), userId: user.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update synthetic plan state');
      setNotice(data.message || 'Synthetic plan state updated. No billing action occurred.');
      await fetchProfile();
    } catch (checkoutError: any) {
      setError(checkoutError.message);
    } finally {
      setActionLoading(false);
    }
  };

  const currentTier = profile?.subscription_tier || 'free';
  const Value = ({ value }: { value: string | boolean }) => typeof value === 'boolean'
    ? value
      ? <Check size={17} strokeWidth={2} className="text-success" />
      : <Minus size={17} strokeWidth={1.75} className="text-ink/25" />
    : <span>{value}</span>;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pb-12">
      <section className="surface-elevated overflow-hidden rounded-2xl border border-ink/10">
        <div className="grid grid-cols-1 gap-6 border-b border-ink/8 p-6 md:grid-cols-[1fr_0.8fr] md:items-start md:p-8">
          <div>
            <h2 className="display-type text-3xl font-bold leading-tight text-ink">Choose a synthetic plan state</h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-6 text-ink/55">These controls change browser-local demo data only. No checkout, subscription, invoice, or payment method exists.</p>
          </div>
          <div className="rounded-xl border border-highlight/20 bg-highlight-light p-4 text-sm leading-6 text-highlight-dark">
            Billing is simulated. Plan names and limits demonstrate interface boundaries, not a commercial offer.
          </div>
        </div>

        {error && <div className="border-b border-red-500/15 bg-red-500/7 px-6 py-4 text-sm text-red-700">{error}</div>}
        {notice && <div className="border-b border-success/15 bg-success/7 px-6 py-4 text-sm text-success">{notice}</div>}

        <div>
          {tiers.map((tier) => {
            const isCurrent = currentTier === tier.id;
            return (
              <div key={tier.id} className={`grid grid-cols-1 gap-5 border-b border-ink/8 p-6 last:border-b-0 md:grid-cols-[180px_1fr_auto] md:items-center md:p-8 ${isCurrent ? 'bg-azure/[0.035]' : ''}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">{tier.name}</h3>
                    {isCurrent && <span className="rounded-lg bg-azure/8 px-2 py-1 text-[10px] font-semibold text-azure">CURRENT</span>}
                  </div>
                  <p className="mt-2 text-xs leading-5 text-ink/48">Synthetic state</p>
                </div>
                <div>
                  <p className="text-sm leading-6 text-ink/58">{tier.description}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                    {tier.features.map((feature) => (
                      <span key={feature} className="flex items-center gap-2 text-xs text-ink/50">
                        <Check size={13} strokeWidth={2} className="text-azure" />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
                <Button
                  variant={isCurrent ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => !isCurrent && handleCheckout(tier.priceId)}
                  disabled={isCurrent || actionLoading || authLoading || profileLoading}
                  className="min-w-36"
                >
                  {isCurrent ? t('currentPlan') : actionLoading || authLoading || profileLoading ? 'Updating' : 'Use this state'}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 overflow-x-auto rounded-2xl border border-ink/10">
        <div className="surface-elevated grid grid-cols-[1.5fr_repeat(3,0.7fr)] items-center gap-3 border-b border-ink/8 px-5 py-4 text-xs font-semibold text-ink/48">
          <span>{t('compareFeatures')}</span>
          <span className="text-center">{t('tiers.free.name')}</span>
          <span className="text-center">{t('tiers.pro.name')}</span>
          <span className="text-center">{t('tiers.power.name')}</span>
        </div>
        <div className="surface-recessed">
          {comparisonFeatures.map((feature, index) => (
            <div key={feature.name} className="grid grid-cols-[1.5fr_repeat(3,0.7fr)] items-center gap-3 border-b border-ink/8 px-5 py-4 text-xs last:border-b-0 sm:text-sm">
              <span className="flex items-center gap-3 font-medium text-ink">
                {index < 3 ? <Activity size={16} strokeWidth={1.75} className="hidden text-ink/32 sm:block" /> : index < 5 ? <Database size={16} strokeWidth={1.75} className="hidden text-ink/32 sm:block" /> : <Shield size={16} strokeWidth={1.75} className="hidden text-ink/32 sm:block" />}
                {feature.name}
              </span>
              <span className="flex justify-center text-center text-ink/55"><Value value={feature.free} /></span>
              <span className="flex justify-center text-center font-medium text-ink"><Value value={feature.pro} /></span>
              <span className="flex justify-center text-center text-ink/55"><Value value={feature.power} /></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
