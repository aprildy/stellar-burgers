import type { TIngredient } from './types';

const localImages = [
  'bun-01-large.png',
  'bun-02-large.png',
  'cheese-large.png',
  'core-large.png',
  'meat-01-large.png',
  'meat-02-large.png',
  'meat-03-large.png',
  'meat-04-large.png',
  'mineral_rings-large.png',
  'salad-large.png',
  'sauce-01-large.png',
  'sauce-02-large.png',
  'sauce-03-large.png',
  'sauce-04-large.png',
  'sp_1-large.png',
];

export const resolveIngredientImages = (ingredient: TIngredient): TIngredient => {
  const file = ingredient.image_large?.split('/').pop();
  if (!file || !localImages.includes(file)) return ingredient;

  const image = '/ingredients/' + file;
  return { ...ingredient, image, image_mobile: image, image_large: image };
};
