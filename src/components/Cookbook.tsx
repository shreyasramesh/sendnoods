import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import { ArrowLeft, ArrowRight, Heart, LibraryBig, List, Search, Shuffle, X } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { bookOrder, dishArt } from '../lib/cookbook';
import { RecipePage } from './RecipePages';

type Props = {
  recipe: Recipe;
  recipes: Recipe[];
  onSelect: (slug: string) => void;
  onOpenLibrary: () => void;
  disabled: boolean;
};
type Side = 'left' | 'right';
type Direction = 1 | -1;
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
  const [side, setSide] = useState<Side>('left');
  const nextSide = useRef<Side>('left');
  const [turn, setTurn] = useState<{ previous: Recipe; index: number; dir: Direction } | null>(null);
  const [single, setSingle] = useState(() => matchMedia('(max-width: 639px)').matches);
  const start = useRef<{ x: number; y: number } | null>(null);
  const liked = saved.includes(recipe.slug);

  useEffect(() => {
    const mq = matchMedia('(max-width: 639px)');
    const change = () => setSingle(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    setSide(nextSide.current);
    nextSide.current = 'left';
  }, [recipe.slug]);
  useEffect(() => {
    if (!turn) return;
    const id = setTimeout(() => setTurn(null), 550);
    return () => clearTimeout(id);
  }, [turn]);

  function toggleSaved() {
    const next = liked ? saved.filter(s => s !== recipe.slug) : [...saved, recipe.slug];
    setSaved(next);
    try { localStorage.setItem(SAVED, JSON.stringify(next)); } catch { /* Session only */ }
  }
  function change(dir: Direction, distance = 1) {
    const next = ordered[(index + dir * distance + ordered.length) % ordered.length];
    if (!single && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTurn({ previous: recipe, index, dir });
    }
    onSelect(next.slug);
  }
  function flip(dir: Direction) {
    if (single && ((dir === 1 && side === 'left') || (dir === -1 && side === 'right'))) {
      setSide(side === 'left' ? 'right' : 'left');
    } else {
      if (single && dir < 0) nextSide.current = 'right';
      change(dir);
    }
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
  function onSwipeEnd(e: TouchEvent) {
    const from = start.current;
    start.current = null;
    if (!from || e.changedTouches.length !== 1 || e.touches.length) return;
    const { clientX, clientY } = e.changedTouches[0];
    const dx = clientX - from.x;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(clientY - from.y) * 1.5) flip(dx > 0 ? -1 : 1);
  }

  const front = turn?.dir === 1 ? 'right' : 'left';
  const back = front === 'right' ? 'left' : 'right';
  return (
    <>
      <div className="book-stage">
        <article className="cookbook" aria-label={recipe.title}
          onTouchStart={e => {
            const t = e.touches[0];
            start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchEnd={onSwipeEnd} onTouchCancel={() => { start.current = null; }}>
          <div className="binding" aria-hidden="true" />
          {[0, 1, 2, 3].map(n => <div key={n} className={'page-edge layer-' + n} aria-hidden="true" />)}
          <div className="spread" key={recipe.slug}>
            {(!single || side === 'left') && <RecipePage recipe={recipe} side="left" number={index + 1} />}
            {(!single || side === 'right') && <RecipePage recipe={recipe} side="right" number={index + 1} />}
          </div>
          {turn && !single && (
            <div aria-hidden="true" inert key={'flip-' + recipe.slug} className={'turning from-' + front}
              onAnimationEnd={() => setTurn(null)}>
              <div className="stationary"><RecipePage side={back} recipe={turn.previous} number={turn.index + 1} /></div>
              <div className="turning-sheet">
                <div className="sheet-front"><RecipePage side={front} recipe={turn.previous} number={turn.index + 1} /></div>
                <div className="sheet-back"><RecipePage side={back} recipe={recipe} number={index + 1} /></div>
              </div>
            </div>
          )}
          <button className="book-ribbon" onClick={toggleSaved} aria-pressed={liked}
            aria-label={liked ? 'Remove from saved recipes' : 'Save recipe'} title={liked ? 'Remove from saved recipes' : 'Save recipe'}>
            <Heart fill={liked ? 'currentColor' : 'none'} />
          </button>
        </article>
      </div>
      {single && (
        <div className="side-switch" role="group" aria-label="Page">
          <button aria-pressed={side === 'left'} onClick={() => setSide('left')}>Ingredients</button>
          <button aria-pressed={side === 'right'} onClick={() => setSide('right')}>Method</button>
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
