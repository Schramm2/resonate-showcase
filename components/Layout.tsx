import React from 'react';
import {
  Activity,
  BarChart3,
  Brain,
  CreditCard,
  FileEdit,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Network,
  Settings,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { User } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import { NavItem, PageView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onLogout: () => void;
  user: User | null;
}

const NAV_GROUPS: Array<Array<{ id: NavItem['id']; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }>> = [
  [
    { id: 'dashboard', icon: LayoutDashboard },
    { id: 'transform', icon: Sparkles },
    { id: 'editor', icon: FileEdit },
  ],
  [
    { id: 'history', icon: History },
    { id: 'analytics', icon: BarChart3 },
    { id: 'memory', icon: Brain },
    { id: 'personas', icon: Users },
  ],
  [
    { id: 'architecture', icon: Network },
    { id: 'plans', icon: CreditCard },
    { id: 'settings', icon: Settings },
  ],
];

export const Layout: React.FC<LayoutProps> = ({
  children,
  activePage,
  onNavigate,
  isDarkMode,
  toggleTheme,
  onLogout,
  user,
}) => {
  const t = useTranslations('Layout');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [subscriptionTier, setSubscriptionTier] = React.useState('free');
  const [isLoadingProfile, setIsLoadingProfile] = React.useState(true);

  React.useEffect(() => {
    if (!user) {
      setIsLoadingProfile(false);
      return;
    }

    const fetchProfile = async () => {
      setIsLoadingProfile(true);
      try {
        const { data } = await supabase
          .from('profiles')
          .select('avatar_url, subscription_tier')
          .eq('id', user.id)
          .single();
        setAvatarUrl(data?.avatar_url || null);
        setSubscriptionTier(data?.subscription_tier || 'free');
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [user]);

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || t('guest');
  const initial = displayName.charAt(0).toUpperCase();
  const tier = subscriptionTier === 'power'
    ? t('tier.power')
    : subscriptionTier === 'pro'
      ? t('tier.pro')
      : t('tier.free');

  const navigate = (page: NavItem['id']) => {
    onNavigate(page as PageView);
    setIsMobileMenuOpen(false);
  };

  const Navigation = ({ mobile = false }: { mobile?: boolean }) => (
    <nav aria-label="Showcase navigation" className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
      {NAV_GROUPS.map((group, groupIndex) => (
        <div key={groupIndex} className="space-y-1">
          {group.map(({ id, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigate(id)}
                className={`group flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-[background-color,color,transform] duration-200 active:translate-y-px ${
                  isActive
                    ? 'bg-white text-gunmetal shadow-[0_8px_24px_rgba(0,0,0,0.16)]'
                    : 'text-white/62 hover:bg-white/8 hover:text-white'
                } ${mobile ? 'py-3' : 'py-2'}`}
              >
                <Icon size={18} strokeWidth={1.75} />
                <span>{t(id)}</span>
                {isActive && <span className="ml-auto text-[10px] font-bold text-azure">OPEN</span>}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-[100dvh] w-full overflow-hidden bg-paper text-ink">
      <aside className="hidden h-[100dvh] w-[248px] shrink-0 flex-col bg-gunmetal text-white md:flex">
        <div className="px-6 pb-5 pt-6">
          <button type="button" onClick={() => onNavigate('landing')} className="flex items-center gap-3 rounded-lg text-left focus-visible:outline-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
              <Image src="/Resonate-Logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
            </span>
            <span>
              <span className="block text-[17px] font-bold tracking-[-0.03em]">Resonate</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/48">Public showcase</span>
            </span>
          </button>
        </div>

        <div className="mx-6 border-t border-white/10" />
        <Navigation />

        <div className="m-3 rounded-2xl border border-white/10 bg-white/[0.045] p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-azure text-sm font-bold text-white">
              {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{displayName}</p>
              <p className="truncate text-[11px] text-white/48">Synthetic session · {tier}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-xs font-semibold text-white/62 transition-colors hover:border-white/20 hover:bg-white/8 hover:text-white"
          >
            <LogOut size={15} strokeWidth={1.75} />
            {t('signOut')}
          </button>
        </div>
      </aside>

      <div className="relative flex h-[100dvh] min-w-0 flex-1 flex-col overflow-hidden bg-paper">
        <header className="surface-elevated z-20 flex h-[72px] shrink-0 items-center justify-between border-b border-ink/8 px-4 md:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-ink/65 hover:bg-ink/5 hover:text-ink md:hidden"
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/42">Workspace</p>
              <h1 className="truncate text-base font-semibold tracking-[-0.02em] text-ink">{t(activePage as Parameters<typeof t>[0])}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-lg bg-azure/7 px-2.5 py-1.5 text-[11px] font-semibold text-azure sm:flex">
              <Activity size={14} strokeWidth={1.75} />
              Deterministic demo
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Use light theme' : 'Use dark theme'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 text-ink/62 transition-colors hover:border-ink/20 hover:bg-ink/5 hover:text-ink"
            >
              {isDarkMode ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
            </button>
            <div className="hidden h-8 w-px bg-ink/10 sm:block" />
            <div className="hidden items-center gap-3 sm:flex">
              {isLoadingProfile ? (
                <div className="skeleton h-9 w-28 rounded-xl" />
              ) : (
                <>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">{displayName}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/42">Synthetic profile</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-ink/10 bg-azure/10 text-sm font-bold text-azure">
                    {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initial}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {isMobileMenuOpen && (
          <div className="absolute inset-0 z-40 bg-gunmetal/55 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <aside
              className="flex h-full w-[min(88vw,320px)] flex-col bg-gunmetal text-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
                    <Image src="/Resonate-Logo.png" alt="" width={25} height={25} className="h-6 w-6 object-contain" />
                  </span>
                  <span className="font-bold tracking-[-0.03em]">Resonate</span>
                </div>
                <button type="button" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close navigation" className="flex h-10 w-10 items-center justify-center rounded-xl text-white/65 hover:bg-white/10 hover:text-white">
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>
              <Navigation mobile />
              <div className="border-t border-white/10 p-4">
                <button type="button" onClick={onLogout} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-semibold text-white/70 hover:bg-white/8 hover:text-white">
                  <LogOut size={17} strokeWidth={1.75} />
                  {t('signOut')}
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 py-5 md:px-7 md:py-7 lg:px-9 lg:py-8">
          <div className="route-enter mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
