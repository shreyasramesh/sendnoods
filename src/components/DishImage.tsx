import React, { useEffect, useState } from 'react';
import type { Recipe } from '../types/recipe';
import { getDishImage } from '../lib/dishPhotos';

/**
 * Renders a recipe's continuous one-line black-ink illustration inside its parent frame.
 * Blends seamlessly into Light mode (mix-blend-multiply) and auto-inverts to chalk-white in Dark mode.
 * Set `darkSurface` when rendered on an always-dark card regardless of theme (e.g. Couple Swipe).
 */
export const DishImage: React.FC<{
  recipe: Recipe;
  className?: string;
  alt?: string;
  eager?: boolean;
  darkSurface?: boolean;
}> = ({
  recipe,
  className = '',
  alt,
  eager,
  darkSurface = false,
}) => {
  const info = getDishImage(recipe);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [info.src]);

  const src = failed && info.fallback ? info.fallback : info.src;

  return (
    <img
      src={src}
      alt={alt ?? recipe.title}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => info.fallback && setFailed(true)}
      className={`${darkSurface ? 'dish-line-art-dark' : 'dish-line-art'} ${className}`}
    />
  );
};
