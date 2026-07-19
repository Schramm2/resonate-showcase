import React from 'react';
import {
  Activity,
  BarChart3,
  Brain,
  CreditCard,
  FileEdit,
  History,
  Home,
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

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ id: NavItem['id']; icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }> }>;
}> = [
  {
    label: 'Create',
    items: [
      { id: 'dashboard', icon: Home },
      { id: 'transform', icon: Sparkles },
      { id: 'editor', icon: FileEdit },
    ],
  },
  {
    label: 'Library',
    items: [
      { id: 'history', icon: History },
      { id: 'memory', icon: Brain },
      { id: 'personas', icon: Users },
      { id: 'analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'System',
    items: [
      { id: 'architecture', icon: Network },
      { id: 'plans', icon: CreditCard },
      { id: 'settings', icon: Settings },
    ],
  },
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
    <nav aria-label="Workspace navigation" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-3">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-2.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink/35">{group.label}</p>
          <div className="flex flex-col gap-0.5">
            {group.items.map(({ id, icon: Icon }) => {
              const isActive = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigate(id)}
                  className={`flex w-full items-center gap-3 rounded-[9px] px-2.5 text-left text-[13.5px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-azure/10 text-azure-hover'
                      : 'text-ink/65 hover:bg-ink/[0.045] hover:text-ink'
                  } ${mobile ? 'h-11' : 'h-[38px]'}`}
                >
                  <Icon size={17} strokeWidth={1.75} className={isActive ? 'text-azure' : 'text-ink/45'} />
                  <span>{t(id)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const SidebarBrand = () => (
    <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
      <Image src="/Resonate-Logo.png" alt="" width={26} height={26} className="h-[26px] w-[26px] object-contain" />
      <span className="text-base font-bold tracking-[-0.03em] text-ink">Resonate</span>
    </div>
  );

  const SidebarFooter = () => (
    <div className="m-3 border-t border-ink/8 pt-3">
      <div className="flex items-center gap-2.5 rounded-[10px] p-2 transition-colors hover:bg-ink/[0.04]">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-azure/10 text-[13px] font-bold text-azure">
          {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-ink">{displayName}</p>
          <p className="truncate text-[11px] text-ink/45">Synthetic session · {tier}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label={t('signOut')}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink/35 transition-colors hover:bg-ink/[0.06] hover:text-ink"
        >
          <LogOut size={15} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-surface-recessed text-ink">
      <aside className="hidden h-full w-[236px] shrink-0 flex-col border-r border-ink/8 bg-surface-elevated md:flex">
        <SidebarBrand />
        <Navigation />
        <SidebarFooter />
      </aside>

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-20 flex h-[60px] shrink-0 items-center justify-between border-b border-ink/8 bg-surface-elevated/80 px-4 backdrop-blur-md md:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/60 hover:bg-ink/5 hover:text-ink md:hidden"
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>
            <h1 className="truncate text-[15.5px] font-bold tracking-[-0.02em] text-ink">{t(activePage as Parameters<typeof t>[0])}</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-lg bg-azure/[0.07] px-2.5 py-1.5 text-[11px] font-semibold text-azure sm:flex">
              <Activity size={14} strokeWidth={1.75} />
              Deterministic demo
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Use light theme' : 'Use dark theme'}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/55 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {isDarkMode ? <Sun size={17} strokeWidth={1.75} /> : <Moon size={17} strokeWidth={1.75} />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label={t('settings')}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/55 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <Settings size={17} strokeWidth={1.75} />
            </button>
            <div className="ml-1 hidden h-8 w-px bg-ink/10 sm:block" />
            <div className="ml-1 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-ink/10 bg-azure/10 text-[13px] font-bold text-azure">
              {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initial}
            </div>
          </div>
        </header>

        {isMobileMenuOpen && (
          <div className="absolute inset-0 z-40 bg-gunmetal/45 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <aside
              className="flex h-full w-[min(86vw,300px)] flex-col bg-surface-elevated shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <Image src="/Resonate-Logo.png" alt="" width={25} height={25} className="h-6 w-6 object-contain" />
                  <span className="font-bold tracking-[-0.03em] text-ink">Resonate</span>
                </div>
                <button type="button" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close navigation" className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/55 hover:bg-ink/5 hover:text-ink">
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>
              <Navigation mobile />
              <SidebarFooter />
            </aside>
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-9 md:py-9">
          <div className="route-enter mx-auto w-full max-w-[1160px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
