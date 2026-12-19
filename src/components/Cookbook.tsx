import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, LibraryBig, List, Search, Shuffle, X } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { bookOrder, dishArt, warmIllustrations } from '../lib/cookbook';
import { sound } from '../lib/audio';
import { BookLeaves, type Direction, type Page } from './BookLeaves';

type Props = {
  recipe: Recipe;
  recipes: Recipe[];
  onSelect: (slug: string) => void;
  onOpenLibrary: () => void;
  disabled: boolean;
};
function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const change = () => setMatches(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, [query]);
  return matches;
}

const SAVED = 'send-noods-bookmarks';
function savedRecipes(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}

function Contents({ recipes, recipe, saved, onSelect, onOpenLibrary, onClose }: Omit<Props, 'disabled'> & {
  saved: string[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const search = query.toLowerCase().trim().split(/\s+/);
  const categories = [...new Set(recipes.flatMap(r => r.collections))].sort();
  const list = recipes.map((r, i) => ({ r, i })).filter(({ r }) => {
    if (filter === 'Saved' && !saved.includes(r.slug)) return false;
    if (!['Saved', 'All'].includes(filter) && !r.collections.includes(filter)) return false;
    return search.every(term => r.title.toLowerCase().includes(term) || r.lines.some(l => l.t.toLowerCase().includes(term)));
  });
  useEffect(() => { dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} className="noods-dialog contents" aria-label="Recipe index" onClose={onClose}
      onClick={e => { if (e.target === dialog.current) onClose(); }}>
      <div>
        <header><h2>Recipe index</h2><button aria-label="Close index" onClick={onClose}><X /></button></header>
        <label className="index-search">
          <Search size={19} /><input type="search" placeholder="Find a recipe or ingredient" aria-label="Find a recipe or ingredient"
            value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <div className="collection-filters">
          <select aria-label="Collection" value={filter === 'Saved' ? 'All' : filter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All recipes ({recipes.length})</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
          <button aria-pressed={filter === 'Saved'} onClick={() => setFilter(filter === 'Saved' ? 'All' : 'Saved')}>
            <Heart size={16} fill={filter === 'Saved' ? 'currentColor' : 'none'} />Saved ({saved.length})
          </button>
        </div>
        <div className="index-list" key={filter + query}>
          {list.map(({ r, i }) => (
            <button key={r.slug} onClick={() => { onSelect(r.slug); onClose(); }} aria-current={recipe.slug === r.slug}>
              <img src={dishArt(r)} loading="lazy" alt="" />
              <span>{r.title}</span>
              {saved.includes(r.slug) && <Heart size={15} fill="currentColor" />}
              <small>{i + 1}</small>
            </button>
          ))}
          {!list.length && <p>{filter === 'Saved' && !saved.length ? 'Tap the heart on a recipe to save it here.' : 'No matching recipes.'}</p>}
        </div>
        <footer><button onClick={onOpenLibrary}><LibraryBig />Browse card library</button></footer>
      </div>
    </dialog>
  );
}

export function Cookbook({ recipe, recipes, onSelect, onOpenLibrary, disabled }: Props) {
  const ordered = useMemo(() => bookOrder(recipes), [recipes]);
  const index = ordered.findIndex(r => r.slug === recipe.slug);
  const [contents, setContents] = useState(false);
  const [saved, setSaved] = useState(savedRecipes);
  const single = useMedia('(max-width: 639px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [selection, setSelection] = useState<{ slug: string; side: Page['side']; dir: Direction } | null>(null);
  const current = selection?.slug === recipe.slug ? selection : null;
  const side = single && current ? current.side : 'left';
  const page = useMemo<Page>(() => ({ recipe, number: index + 1, side }), [recipe, index, side]);
  const liked = saved.includes(recipe.slug);

  useEffect(() => {
    const cancelWarmup = sound.preparePageTurns();
    return () => {
      cancelWarmup?.();
      sound.stopPageTurn();
    };
  }, []);

  useEffect(() => {
    if (selection && !current) setSelection(null);
  }, [current, selection]);

  useEffect(() => {
    // Let the current page load first and skip over recipes during fast paging.
    const timer = window.setTimeout(() => {
      const previous = ordered[(index - 1 + ordered.length) % ordered.length];
      const next = ordered[(index + 1) % ordered.length];
      warmIllustrations(single ? [recipe, next, previous] : [next, previous]);
    }, 160);
    return () => clearTimeout(timer);
  }, [ordered, index, single, recipe]);

  function toggleSaved() {
    const next = liked ? saved.filter(s => s !== recipe.slug) : [...saved, recipe.slug];
    setSaved(next);
    try { localStorage.setItem(SAVED, JSON.stringify(next)); } catch { /* Session only */ }
  }
  function nearbyRecipe(dir: Direction, distance = 1): Page {
    const i = (index + dir * distance + ordered.length) % ordered.length;
    return { recipe: ordered[i], number: i + 1, side: 'left' };
  }
  function adjacent(dir: Direction): Page {
    if (!single) return nearbyRecipe(dir);
    if (dir === 1) return side === 'left' ? { ...page, side: 'right' } : nearbyRecipe(1);
    return side === 'right' ? { ...page, side: 'left' } : { ...nearbyRecipe(-1), side: 'right' };
  }
  function select(p: Page, dir: Direction) {
    setSelection({ slug: p.recipe.slug, side: p.side, dir });
    onSelect(p.recipe.slug);
  }
  function change(dir: Direction, distance = 1) {
    select(nearbyRecipe(dir, distance), dir);
  }
  function flip(dir: Direction) {
    select(adjacent(dir), dir);
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (disabled || contents || document.querySelector('dialog[open]') || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        flip(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <>
      <div className="book-stage">
        <article className="cookbook" aria-label={recipe.title}>
          <div className="binding" aria-hidden="true" />
          {[0, 1, 2, 3].map(n => <div key={n} className={'page-edge layer-' + n} aria-hidden="true" />)}
          <BookLeaves key={`${single}-${reduced}`} page={page} single={single} reduced={reduced}
            adjacent={adjacent} onFlip={flip} direction={current?.dir} />
          <button className="book-ribbon" onClick={toggleSaved} aria-pressed={liked}
            aria-label={liked ? 'Remove from saved recipes' : 'Save recipe'} title={liked ? 'Remove from saved recipes' : 'Save recipe'}>
            <Heart fill={liked ? 'currentColor' : 'none'} />
          </button>
        </article>
      </div>
      {single && (
        <div className="side-switch" role="group" aria-label="Page">
          <button aria-pressed={side === 'left'} onClick={() => side === 'right' && flip(-1)}>Ingredients</button>
          <button aria-pressed={side === 'right'} onClick={() => side === 'left' && flip(1)}>Method</button>
        </div>
      )}
      <nav className="book-controls" aria-label="Cookbook navigation">
        <button className="book-link" onClick={() => setContents(true)} aria-label="Recipe index" aria-haspopup="dialog">
          <List /><span>Recipe index</span>
        </button>
        <div className="book-pager">
          <button aria-label="Previous recipe" onClick={() => change(-1)}><ArrowLeft /></button>
          <button className="page-count" onClick={() => setContents(true)} aria-label={'Recipe ' + (index + 1) + ' of ' + ordered.length + '. Open index'}>
            {index + 1} <span>/</span> {ordered.length}
          </button>
          <button aria-label="Next recipe" onClick={() => change(1)}><ArrowRight /></button>
        </div>
        <button className="book-link" aria-label="Surprise me" onClick={() => change(1, 1 + Math.floor(Math.random() * (ordered.length - 1)))}>
          <Shuffle /><span>Surprise me</span>
        </button>
      </nav>
      <span aria-live="polite" className="sr-only">{recipe.title}, recipe {index + 1} of {ordered.length}</span>
      {contents && <Contents recipes={ordered} recipe={recipe} saved={saved} onSelect={onSelect} onClose={() => setContents(false)} onOpenLibrary={onOpenLibrary} />}
    </>
  );
}
