import { Modal } from '@components';
import { selectBurger, selectOrder, selectSession } from '@selectors';
import { closeOrder, submitOrder } from '@slices/orders';
import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { useSelector, useDispatch } from '@services/store';

import type { TConstructorIngredient } from '@utils-types';

export const BurgerConstructor = (): React.JSX.Element | null => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, checked } = useSelector(selectSession);
  const constructorItems = useSelector(selectBurger);
  const { orderRequest, orderModalData, error } = useSelector(selectOrder);
  const onOrderClick = (): void => {
    if (!checked || orderRequest) return;
    if (!user) {
      void navigate('/login');
      return;
    }
    const { bun, ingredients } = constructorItems;
    if (!bun) return;
    void dispatch(
      submitOrder([bun._id, ...ingredients.map((item) => item._id), bun._id])
    );
  };
  const closeOrderModal = (): void => {
    if (!orderRequest) dispatch(closeOrder());
  };
  const price = useMemo(
    () =>
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      constructorItems.ingredients.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      ),
    [constructorItems]
  );

  return (
    <>
      <BurgerConstructorUI
        price={price}
        orderRequest={orderRequest}
        constructorItems={constructorItems}
        orderModalData={orderModalData}
        onOrderClick={onOrderClick}
        closeOrderModal={closeOrderModal}
      />
      {error && (
        <Modal title="Ошибка заказа" onClose={closeOrderModal}>
          {error}
        </Modal>
      )}
    </>
  );
};
