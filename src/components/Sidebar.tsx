import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CalendarDays,
  Flame,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Refrigerator,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  SunMoon,
  Volume2,
  VolumeX,
  Video,
  Plus,
} from 'lucide-react';
import type { AppView, ThemeId } from '../types/recipe';
import { isModifiedClick, paths } from '../lib/routes';
import { AirbnbIcon3D, collectionToIcon3D } from './AirbnbIcons3D';
import { CrossedKnivesCrest, RamenLightboxMark, SendNoodsWordmark } from './BrandMotifs';

interface SidebarProps {
  view: AppView;
  onViewChange: (v: AppView) => void;
  collections: string[];
  countsByCollection: Record<string, number>;
  selectedCollection: string;
  onSelectCollection: (col: string) => void;
  totalCount: number;
  groceryRemaining: number;
  currentStreak?: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  theme: ThemeId;
  onCycleTheme: () => void;
  onOpenCmd: () => void;
  onOpenAddVideo: () => void;
  /** Real URL for each nav item so links can be opened in a new tab / copied */
  hrefForView?: (v: AppView) => string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  view,
  onViewChange,
  collections,
  countsByCollection,
  selectedCollection,
  onSelectCollection,
  totalCount,
  groceryRemaining,
  currentStreak = 0,
  collapsed,
  onToggleCollapse,
  soundOn,
  onToggleSound,
  theme,
  onCycleTheme,
  onOpenCmd,
  onOpenAddVideo,
  hrefForView = paths.view,
}) => {
  const [hoveredCol, setHoveredCol] = useState<string | null>(null);
  /** Let cmd/ctrl/middle-click open a new tab; otherwise navigate in-app */
  const linkClick = (fn: () => void) => (e: React.MouseEvent) => {
    if (isModifiedClick(e)) return;
    e.preventDefault();
    fn();
  };
  const orderedCols = [
    'Cocktails & Drinks',
    'Desserts',
    ...collections.filter(c => c !== 'Cocktails & Drinks' && c !== 'Desserts'),
  ];

  const primaryItems: Array<{ id: AppView; label: string; icon: React.ReactNode; count?: number }> = [
    { id: 'home', label: 'Home', icon: <Home className="h-[17px] w-[17px] shrink-0" /> },
    { id: 'library', label: 'Library', icon: <BookOpen className="h-[17px] w-[17px] shrink-0" />, count: totalCount },
    { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="h-[17px] w-[17px] shrink-0" />, count: currentStreak || undefined },
    { id: 'cook', label: 'Cook', icon: <Flame className="h-[17px] w-[17px] shrink-0" /> },
    { id: 'grocery', label: 'Grocery', icon: <ShoppingBasket className="h-[17px] w-[17px] shrink-0" />, count: groceryRemaining || undefined },
    { id: 'kitchen', label: 'Kitchen', icon: <Refrigerator className="h-[17px] w-[17px] shrink-0" /> },
    { id: 'plan', label: 'Plan', icon: <SlidersHorizontal className="h-[17px] w-[17px] shrink-0" /> },
  ];

  // Outer phone screen (< md): 5 primary thumb tabs (Home, Library, Grocery, Kitchen, Plan)
  // Inner unfolded square screen (md..lg): ALL 7 tabs fit comfortably across the 800px dock!
  const outerHiddenIds = new Set<AppView>(['cook', 'calendar']);

  return (
    <>
      {/* Desktop 21st.dev Collapsible App Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 252 }}
        transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
        className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r lg:flex"
        style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
      >
        <div
          className="flex h-[60px] items-center justify-between border-b px-4"
          style={{ borderColor: 'var(--hairline)' }}
        >
          {!collapsed ? (
            <button
              onClick={() => onViewChange('home')}
              aria-label="Send Noods Home"
              className="cursor-pointer border-0 bg-transparent p-0 leading-none"
              style={{ color: 'var(--ink)' }}
            >
              <SendNoodsWordmark />
            </button>
          ) : (
            <button
              onClick={() => onViewChange('home')}
              aria-label="Send Noods Home"
              className="mx-auto cursor-pointer border-0 bg-transparent p-0"
            >
              <RamenLightboxMark size={30} />
            </button>
          )}
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`grid h-8 w-8 cursor-pointer place-items-center rounded-lg border-0 bg-transparent transition-colors active:scale-95 ${
              collapsed ? 'hidden' : ''
            }`}
            style={{ color: 'var(--ink-3)' }}
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Add recipe */}
        <div className="space-y-1.5 p-3">
          <button
            onClick={onOpenCmd}
            title="Search recipes (⌘K)"
            className="flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-[13px] transition-colors active:scale-[0.98]"
            style={{
              background: 'var(--surface-muted)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink-3)',
              justifyContent: collapsed ? 'center' : 'space-between',
            }}
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="font-medium">Search…</span>}
            </span>
            {!collapsed && (
              <kbd className="font-mono-num rounded px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: 'var(--surface)', color: 'var(--ink-3)' }}>
                ⌘K
              </kbd>
            )}
          </button>

          {!collapsed && (
            <button
              onClick={onOpenAddVideo}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold transition-colors active:scale-[0.98]"
              style={{ background: 'transparent', borderColor: 'var(--hairline)', color: 'var(--ink-2)' }}
            >
              <Plus className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <span>Add recipe</span>
            </button>
          )}
        </div>

        {/* Primary 5+1 Navigation */}
        <nav className="space-y-0.5 px-3" aria-label="Primary navigation">
          {primaryItems.map(item => {
            const active = view === item.id && (item.id !== 'library' || selectedCollection === 'All');
            return (
              <a
                key={item.id}
                href={item.id === 'library' ? paths.library() : hrefForView(item.id)}
                aria-current={active ? 'page' : undefined}
                onClick={linkClick(() => {
                  if (item.id === 'library') onSelectCollection('All');
                  onViewChange(item.id);
                })}
                title={item.label}
                className="relative flex w-full cursor-pointer items-center justify-between rounded-xl border-0 px-3 py-2 text-[13.5px] no-underline transition-colors active:scale-[0.98]"
                style={{
                  background: 'transparent',
                  color: active ? 'var(--ink)' : 'var(--ink-2)',
                  fontWeight: active ? 700 : 500,
                  justifyContent: collapsed ? 'center' : 'space-between',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-bg"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-xl"
                    style={{ background: 'var(--bg-subtle)' }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  {item.icon}
                  {!collapsed && <span>{item.label}</span>}
                </span>
                {!collapsed && item.count !== undefined && (
                  <span
                    className="font-mono-num relative z-10 text-[11px] font-semibold"
                    style={{ color: active ? 'var(--accent)' : 'var(--ink-3)' }}
                  >
                    {item.count}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {/* Notion Collections Tree */}
        {!collapsed && (
          <div className="no-scrollbar mt-4 flex-1 overflow-y-auto px-3 pb-4">
            <div className="mb-1.5 px-3 text-[11.5px] font-semibold" style={{ color: 'var(--ink-3)' }}>
              Notion Collections
            </div>
            <div className="space-y-0.5">
              {orderedCols.map(col => {
                const active = view === 'library' && selectedCollection === col;
                return (
                  <a
                    key={col}
                    href={paths.library(col)}
                    aria-current={active ? 'page' : undefined}
                    onClick={linkClick(() => {
                      onSelectCollection(col);
                      onViewChange('library');
                    })}
                    onMouseEnter={() => setHoveredCol(col)}
                    onMouseLeave={() => setHoveredCol(null)}
                    className="relative flex w-full cursor-pointer items-center justify-between rounded-xl border-0 px-2.5 py-1 text-left text-[13px] no-underline transition-colors active:scale-[0.98]"
                    style={{
                      background: 'transparent',
                      color: active ? 'var(--ink)' : 'var(--ink-2)',
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-active-bg"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-xl"
                        style={{ background: 'var(--bg-subtle)' }}
                      />
                    )}
                    <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                      <AirbnbIcon3D kind={collectionToIcon3D(col)} size={26} active={active} hovered={hoveredCol === col} />
                      <span className="truncate">{col}</span>
                    </span>
                    <span className="font-mono-num relative z-10 ml-2 shrink-0 text-[11px]" style={{ color: 'var(--ink-3)' }}>
                      {countsByCollection[col] || 0}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Utilities + Plant-Based Crossed Knives Crest */}
        {!collapsed && (
          <div
            className="mx-3 mb-2 flex items-center gap-2 rounded-xl border px-2.5 py-1.5"
            style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
          >
            <CrossedKnivesCrest size={20} color="var(--ink)" />
            <span className="text-[10.5px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-2)' }}>
              Plant-Based Kitchen
            </span>
          </div>
        )}
        <div
          className="mt-auto flex items-center justify-between gap-1 border-t p-3"
          style={{ borderColor: 'var(--hairline)', flexDirection: collapsed ? 'column' : 'row' }}
        >
          {collapsed && (
            <button
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="mb-1 grid h-8 w-8 cursor-pointer place-items-center rounded-lg border-0 bg-transparent"
              style={{ color: 'var(--ink-3)' }}
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onToggleSound}
            title={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-[12px] font-semibold"
            style={{ color: soundOn ? 'var(--ink-2)' : 'var(--ink-3)' }}
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            {!collapsed && <span>{soundOn ? 'Sound' : 'Muted'}</span>}
          </button>
          <button
            onClick={onCycleTheme}
            title={`Theme: ${theme}`}
            className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-[12px] font-semibold capitalize"
            style={{ color: 'var(--ink-2)' }}
          >
            <SunMoon className="h-4 w-4" />
            {!collapsed && <span>{theme === 'atelier' ? 'Light' : 'Dark'}</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile & Foldable Top Header (Outer 390px + Inner 800px Square) */}
      <header
        className="sticky top-0 z-40 flex h-[52px] items-center justify-between gap-2 border-b px-3.5 md:px-6 lg:hidden"
        style={{ background: 'var(--bg)', borderColor: 'var(--hairline)', paddingTop: 'env(safe-area-inset-top)' }}
      >
        <button
          onClick={() => onViewChange('home')}
          aria-label="Send Noods Home"
          className="shrink-0 cursor-pointer border-0 bg-transparent p-0 leading-none"
          style={{ color: 'var(--ink)' }}
        >
          <SendNoodsWordmark compact />
        </button>

        {/* Inner unfolded square screen gets a roomy quick-search pill right in the top bar */}
        <button
          type="button"
          onClick={onOpenCmd}
          className="hidden h-9 max-w-[260px] flex-1 cursor-pointer items-center justify-between rounded-full border px-3.5 text-[13px] md:flex"
          style={{
            background: 'var(--surface-muted)',
            borderColor: 'var(--hairline-strong)',
            color: 'var(--ink-3)',
          }}
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Search recipes…</span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {/* Quick Calendar jump on outer phone screen (shown in bottom dock on inner screen) */}
          <button
            onClick={() => onViewChange('calendar')}
            aria-label="Cooking calendar"
            title="Cooking calendar"
            className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent md:hidden"
            style={{ color: view === 'calendar' ? 'var(--accent)' : 'var(--ink-2)' }}
          >
            <CalendarDays className="h-[18px] w-[18px]" />
            {currentStreak > 0 && (
              <span
                className="font-mono-num absolute top-1 right-1 min-w-[14px] rounded-full px-1 text-center text-[9px] leading-[14px] font-bold"
                style={{ background: 'var(--accent)', color: '#fff' }}
              >
                {currentStreak}
              </span>
            )}
          </button>
          <button
            onClick={onOpenAddVideo}
            aria-label="Add recipe"
            title="Add recipe"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent"
            style={{ color: 'var(--accent)' }}
          >
            <Video className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={onOpenCmd}
            aria-label="Search"
            title="Search recipes"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent md:hidden"
            style={{ color: 'var(--ink-2)' }}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={onToggleSound}
            aria-label="Toggle sound and vibration"
            title={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent"
            style={{ color: 'var(--ink-2)', opacity: soundOn ? 1 : 0.45 }}
          >
            {soundOn ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={onCycleTheme}
            aria-label="Switch theme"
            title={`Theme: ${theme === 'atelier' ? 'Light' : 'Dark'}`}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent"
            style={{ color: 'var(--ink-2)' }}
          >
            <SunMoon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {/* Mobile & Foldable Floating Bottom Dock
          Outer screen (< md): 5 roomy thumb tabs (Home · Library · Grocery · Kitchen · Plan)
          Inner unfolded square screen (md..lg): all 7 tabs spread cleanly across 680px */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-2.5 left-1/2 z-50 flex w-[calc(100%-20px)] max-w-[440px] -translate-x-1/2 items-center justify-around rounded-2xl border p-1.5 md:max-w-[680px] lg:hidden"
        style={{
          background: 'color-mix(in srgb, var(--surface-raised) 94%, transparent)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderColor: 'var(--hairline-strong)',
          boxShadow: 'var(--shadow-card)',
          marginBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {primaryItems.map(item => {
          const active = view === item.id;
          const hiddenOnOuter = outerHiddenIds.has(item.id);
          return (
            <a
              key={item.id}
              href={item.id === 'library' ? paths.library() : hrefForView(item.id)}
              aria-current={active ? 'page' : undefined}
              onClick={linkClick(() => {
                if (item.id === 'library') onSelectCollection('All');
                onViewChange(item.id);
              })}
              className={`relative min-h-[44px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-0 bg-transparent py-1.5 text-[10.5px] font-semibold no-underline ${
                hiddenOnOuter ? 'hidden md:flex' : 'flex'
              }`}
              style={{ color: active ? 'var(--ink)' : 'var(--ink-3)' }}
            >
              {active && (
                <motion.span
                  layoutId="mobile-tubelight"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-xl"
                  style={{ background: 'var(--bg-subtle)' }}
                >
                  <span
                    className="absolute -top-1.5 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full"
                    style={{ background: 'var(--accent)' }}
                  />
                </motion.span>
              )}
              <span className="relative z-10">
                {item.icon}
                {item.id === 'grocery' && item.count !== undefined && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] rounded-full px-1 text-center text-[9.5px] leading-[16px] font-bold tabular-nums"
                    style={{ background: 'var(--accent)', color: '#fff' }}
                  >
                    {item.count > 99 ? '99+' : item.count}
                  </span>
                )}
              </span>
              <span className="relative z-10">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );
};
