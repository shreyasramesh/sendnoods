import { useRef } from 'react';
import {
  BookOpen, CalendarDays, CookingPot, Grid2x2, Heart, LibraryBig, Menu, Moon, Plus, Refrigerator, Search,
  ShoppingBasket, SlidersHorizontal, Sun, Volume2, VolumeX, X,
} from 'lucide-react';
import type { AppView, ThemeId } from '../types/recipe';
import { isModifiedClick, paths } from '../lib/routes';

interface HeaderProps {
  view: AppView;
  slug: string;
  onNavigate: (view: AppView) => void;
  groceryRemaining: number;
  theme: ThemeId;
  soundOn: boolean;
  onCycleTheme: () => void;
  onToggleSound: () => void;
  onSearch: () => void;
  onAdd: () => void;
}

export function AppHeader({
  view, slug, onNavigate, groceryRemaining, theme, soundOn, onCycleTheme, onToggleSound, onSearch, onAdd,
}: HeaderProps) {
  const menu = useRef<HTMLDialogElement>(null);
  const sections = [
    ['book', BookOpen, 'Illustrated book'],
    ['library', LibraryBig, 'Recipe library'],
    ['cook', CookingPot, 'Recipe card'],
    ['home', CalendarDays, 'Weekly menu'],
    ['grocery', ShoppingBasket, 'Groceries'],
    ['kitchen', Refrigerator, 'Pantry'],
    ['swipe', Heart, 'Couple Swipe'],
    ['plan', SlidersHorizontal, 'Plan settings'],
  ] as const;
  function link(target: AppView) {
    return {
      href: target === 'book' ? paths.book(slug) : target === 'cook' ? paths.recipe(slug) : paths.view(target),
      onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (isModifiedClick(event)) return;
        event.preventDefault();
        menu.current?.close();
        onNavigate(target);
      },
      'aria-current': view === target ? 'page' as const : undefined,
    };
  }
  const isBook = view === 'book';
  return (
    <header className="app-bar">
      <a className="noods-wordmark" {...link('book')} aria-label="Send Noods cookbook">
        <svg width="50" height="48" viewBox="0 0 60 54" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 27Q8 42 23 46L22 49Q29 52 38 49L37 46Q50 42 54 26" fill="#fff9e8" />
          <path d="M5 26C6 21 49 20 54 26C53 32 7 32 5 26Z" fill="#fff9e8"/>
          <path d="M9 33Q29 40 51 33M14 39Q30 45 45 39" stroke="#bd452d" />
          <path d="M24 24C26 17 20 9 27 10Q31 10 30 22Q30 27 34 25C37 21 30 8 36 7Q40 6 39 22" stroke="#bf492c" />
          <path d="M21 13L53 2M21 16L55 8" />
          <path d="M10 27Q14 20 18 26Q22 20 26 26M41 25Q44 21 48 26" strokeWidth="2" />
        </svg>
        <span>Send Noods</span>
      </a>
      <nav className="view-switch" aria-label="Recipe views">
        <a {...link('book')} className={isBook ? 'selected' : ''} aria-label="Illustrated book">
          <BookOpen /><span>Book</span>
        </a>
        <a {...link(view === 'library' ? 'library' : 'cook')} className={view === 'cook' || view === 'library' ? 'selected' : ''} aria-label="Recipe cards">
          <Grid2x2 /><span>Cards</span>
        </a>
      </nav>
      <div className="app-tools">
        <button onClick={onSearch} aria-label="Search recipes" title="Search recipes (⌘K)"><Search /></button>
        <button className="tool-groceries" onClick={() => onNavigate('grocery')} aria-label={'Groceries, ' + groceryRemaining + ' remaining'} title="Groceries">
          <ShoppingBasket />{groceryRemaining > 0 && <i />}
        </button>
        <button onClick={() => menu.current?.showModal()} aria-label="Open menu" aria-haspopup="dialog"><Menu /></button>
      </div>
      <dialog className="noods-dialog app-menu" ref={menu} aria-label="Main menu" onClick={e => { if (e.target === menu.current) menu.current.close(); }}>
        <div>
          <header><h2>Send Noods</h2><button aria-label="Close menu" onClick={() => menu.current?.close()}><X /></button></header>
          <nav aria-label="App sections">
            {sections.map(([id, Icon, label]) => (
              <a key={id} {...link(id)}><Icon />{label}{id === 'grocery' && groceryRemaining > 0 && <small>{groceryRemaining}</small>}</a>
            ))}
            <button onClick={() => { menu.current?.close(); onAdd(); }}><Plus />Add recipe</button>
          </nav>
          <footer>
            <button onClick={onToggleSound} aria-pressed={soundOn}>{soundOn ? <Volume2 /> : <VolumeX />}Sound</button>
            <button onClick={onCycleTheme} aria-pressed={theme === 'hearth'}>{theme === 'hearth' ? <Sun /> : <Moon />}{theme === 'hearth' ? 'Light' : 'Dark'} mode</button>
          </footer>
        </div>
      </dialog>
    </header>
  );
}
