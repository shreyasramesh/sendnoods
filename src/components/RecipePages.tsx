import { memo, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Clock3, UsersRound } from 'lucide-react';
import { art, decoration, directions, dishArt, ingredientSections } from '../lib/cookbook';
import { FIRST_RECIPE } from '../lib/routes';
import type { Recipe } from '../types/recipe';

function PaintedLine() {
  return <svg className="brush-line" viewBox="0 0 120 7" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 4 Q48 -1 111 2 L119 4 Q71 2 14 6 Z M27 6 Q55 3 109 5 L93 6 Q72 4 27 7Z" fill="currentColor" />
  </svg>;
}

function Ingredients({ recipe }: { recipe: Recipe }) {
  const featured = recipe.slug === FIRST_RECIPE;
  const groups = ingredientSections(recipe);
  const twoColumns = groups.length > 1 && recipe.lines.length >= 5;
  const firstDish = featured && recipe.title === 'Peanut Noodles with Crunchy Veg';
  const [title, extra] = firstDish ? ['Peanut Noodles', 'with Crunchy Veg'] : recipe.title.split(/ (?=\()/, 2);
  const [serves, ...times] = (recipe.serves || '').replace(/:\s*/g, ' ').replace(/minutes?/gi, 'min').split(/ *· */);
  const garnish = featured ? art('deco-1') : decoration(recipe);
  const shortSide = groups.length === 2 && groups[0].items.join('').length < groups[1].items.join('').length ? 0 : groups.length - 1;
  return (
    <>
      <div className={'dish-heading' + (title.length > 24 || /\S{12,}/.test(title) ? ' long-title' : title.length > 16 || /\S{9,}/.test(title) ? ' medium-title' : '')}>
        <div className="dish-name">
          <h1>
            <span>{title}</span>
            {extra && <small>{extra}</small>}
          </h1>
          <PaintedLine />
          {serves && <div className="recipe-facts">
            <span><UsersRound />{serves}</span>
            {times.length > 0 && <span><Clock3 />{times.join(' · ').replace(/^Time /i, '')}</span>}
          </div>}
        </div>
        <img className="dish-painting" src={dishArt(recipe)} alt={recipe.title} fetchPriority="high" />
      </div>
      {recipe.setup && <p className="dish-setup">{recipe.setup}</p>}
      <div className={'ingredient-list' + (twoColumns ? ' columns-pair' : '') + (featured ? ' peanut-list' : '')}>
        {groups.map((group, i) => (
          <section key={i}>
            <h2>{group.title}<PaintedLine /></h2>
            {garnish && !twoColumns && i === 0 && <img className="garnish" src={garnish} alt="" />}
            <ul>
              {group.items.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
            {featured && i === 2 && <img className="peanuts" src={art('deco-0')} alt="" />}
            {garnish && twoColumns && i === (featured ? 1 : shortSide) && <img className="garnish" src={garnish} alt="" />}
          </section>
        ))}
      </div>
    </>
  );
}

function Method({ recipe }: { recipe: Recipe }) {
  const steps = directions(recipe);
  return (
    <ol className={'instructions' + (steps.length > 5 ? ' many-steps' : '')}>
      {steps.map(({ title, text, img }, i) => (
        <li key={i} className="method-step">
          <div>
            <h2><b aria-hidden="true">{i + 1}</b>{title}</h2>
            <p>{text}</p>
          </div>
          <img src={img} alt="" />
        </li>
      ))}
    </ol>
  );
}

// Each page scrolls independently when a recipe is longer than the paper.
// Measure after fonts and illustrations settle too, so the cue is accurate.
function PageText({ children, label }: { children: ReactNode; label: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useLayoutEffect(() => {
    const el = scroller.current!;
    const update = () => setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 6);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    el.addEventListener('scroll', update);
    update();
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, []);
  return (
    <>
      <div className={'page-scroll' + (more ? ' has-more' : '')} ref={scroller} aria-label={label} role="region" tabIndex={0}>
        <div className="page-text">{children}</div>
      </div>
      {more && <button className="more-lines" aria-label={'Read more ' + label} onClick={() => {
        const el = scroller.current!;
        el.scrollBy({ top: el.clientHeight * .72, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }}><ChevronDown size={19} /></button>}
    </>
  );
}

export const RecipePage = memo(function RecipePage({ side, recipe, number }: { side: 'left' | 'right'; recipe: Recipe; number: number }) {
  const left = side === 'left';
  return (
    <div className={'paper paper-' + side}>
      <PageText label={left ? 'ingredients' : 'directions'}>
        {left ? <Ingredients recipe={recipe} /> : <Method recipe={recipe} />}
      </PageText>
      <span className="page-shade" aria-hidden="true" />
      <span className="folio" aria-hidden="true">{number * 2 - (left ? 1 : 0)}</span>
    </div>
  );
});
