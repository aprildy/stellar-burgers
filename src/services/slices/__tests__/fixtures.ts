import type { TIngredient } from '@utils-types';

export const bun: TIngredient = {
  _id: 'bun',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: '/ingredients/bun-01-large.png',
  image_large: '/ingredients/bun-01-large.png',
  image_mobile: '/ingredients/bun-01-large.png',
};

export const patty: TIngredient = {
  ...bun,
  _id: 'patty',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  price: 424,
};
