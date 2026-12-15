import { expect, test, type Page } from '@playwright/test';

const bun = 'Краторная булка N-200i';
const patty = 'Биокотлета из марсианской Магнолии';
const sauce = 'Соус Spicy-X';

async function addIngredient(page: Page, name: string): Promise<void> {
  const card = page.getByRole('listitem').filter({ hasText: name });
  await card.getByRole('button', { name: 'Добавить' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/ingredients.har', { url: '**/api/ingredients' });
});

test.describe('Конструктор бургера', () => {
  test('добавляет булку сверху и снизу, начинку и соус в середину', async ({ page }) => {
    await page.goto('/');
    const burger = page.getByTestId('burger-constructor');

    await addIngredient(page, bun);
    await expect(burger.getByText(bun + ' (верх)')).toBeVisible();
    await expect(burger.getByText(bun + ' (низ)')).toBeVisible();

    await addIngredient(page, patty);
    await addIngredient(page, sauce);
    await expect(burger.getByRole('listitem')).toHaveCount(2);
    await expect(burger.getByText(patty)).toBeVisible();
    await expect(burger.getByText(sauce)).toBeVisible();
    await expect(burger.getByText('3024', { exact: true })).toBeVisible();
  });
});

test.describe('Модальное окно ингредиента', () => {
  test('показывает название и калорийность выбранной начинки и закрывается крестиком', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: patty }).click();

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await expect(modal.getByRole('heading', { name: patty })).toBeVisible();
    const calories = modal.getByRole('listitem').filter({ hasText: 'Калории, ккал' });
    await expect(calories.getByText('375', { exact: true })).toBeVisible();
    await expect(page).toHaveURL('/ingredients/patty');

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeHidden();
    await expect(page).toHaveURL('/');
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: bun }).click();

    const modal = page.getByRole('dialog');
    await expect(modal.getByRole('heading', { name: bun })).toBeVisible();
    await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });
    await expect(modal).toBeHidden();
    await expect(page).toHaveURL('/');
  });
});

test.describe('Оформление заказа', () => {
  test('перенаправляет гостя на страницу входа', async ({ page }) => {
    await page.goto('/');
    await addIngredient(page, bun);
    await addIngredient(page, patty);
    await page.getByRole('button', { name: 'Оформить заказ' }).click();
    await expect(page).toHaveURL('/login');
  });

  test('отправляет состав бургера, показывает номер заказа и очищает конструктор', async ({
    page,
    context,
  }) => {
    await page.routeFromHAR('tests/hars/user.har', { url: '**/api/auth/user' });
    await page.routeFromHAR('tests/hars/order.har', { url: '**/api/orders' });
    await context.addCookies([
      {
        name: 'accessToken',
        value: encodeURIComponent('Bearer test-access'),
        domain: 'localhost',
        path: '/',
      },
    ]);
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh');
    });

    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Дарья' })).toBeVisible();
    await addIngredient(page, bun);
    await addIngredient(page, patty);
    await addIngredient(page, sauce);

    const burger = page.getByTestId('burger-constructor');
    const orderRequest = page.waitForRequest('**/api/orders');
    await burger.getByRole('button', { name: 'Оформить заказ' }).click();
    const request = await orderRequest;
    expect(request.method()).toBe('POST');
    expect(request.headers().authorization).toBe('Bearer test-access');
    expect(request.postDataJSON()).toEqual({
      ingredients: ['bun', 'patty', 'sauce', 'bun'],
    });

    const modal = page.getByRole('dialog');
    await expect(
      modal.getByRole('heading', { name: '123456', exact: true })
    ).toBeVisible();
    await expect(burger.getByText('Выберите булки')).toHaveCount(2);
    await expect(burger.getByText('Выберите начинку')).toBeVisible();
    await expect(burger.getByText('0', { exact: true })).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeHidden();
  });
});
