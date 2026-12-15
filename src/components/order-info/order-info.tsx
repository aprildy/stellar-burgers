import { selectCatalogMessage, selectIngredients, selectOrderDetails } from '@selectors';
import { loadOrder } from '@slices/feed';
import { Preloader, OrderInfoUI } from '@ui';
import { useMemo, useEffect } from 'react';
import { useMatch, useParams } from 'react-router-dom';

import { useSelector, useDispatch } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = ({
  fromList = false,
}: {
  fromList?: boolean;
}): React.JSX.Element => {
  const number = Number(useParams().number);
  const isHistory = Boolean(useMatch('/profile/orders/:number'));
  const ingredients = useSelector(selectIngredients);
  const catalogMessage = useSelector(selectCatalogMessage);
  const dispatch = useDispatch();
  const { publicList, history, order, orderError } = useSelector(selectOrderDetails);
  const currentOrders = isHistory ? history.orders : publicList.orders;
  const knownOrder = fromList
    ? currentOrders.find((item) => item.number === number)
    : undefined;
  const invalid = !Number.isSafeInteger(number) || number <= 0;
  useEffect(() => {
    if (knownOrder || invalid) return;
    const request = dispatch(loadOrder(number));
    return (): void => request.abort();
  }, [dispatch, number, invalid, knownOrder]);

  const orderData = knownOrder ?? (order?.number === number ? order : null);
  /* Готовим данные для отображения */
  const orderInfo = useMemo(() => {
    if (!orderData) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (invalid || (!knownOrder && orderError)) return <p>Заказ не найден</p>;
  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} catalogMessage={catalogMessage} />;
};
