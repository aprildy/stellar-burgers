import { expect, test, type Page, type Request } from '@playwright/test';

const bun = 'Краторная булка N-200i';
const patty = 'Биокотлета из марсианской Магнолии';
const sauce = 'Соус Spicy-X';

async function openConstructor(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByTestId('burger-constructor')).toBeVisible();
}

async function addIngredient(page: Page, name: string): Promise<void> {
  const card = page.getByRole('listitem').filter({ hasText: name });
  await card.getByRole('button', { name: 'Добавить' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/api.har', {
    url: '**/api/**',
    notFound: 'abort',
  });
  page.on('requestfailed', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) {
      throw new Error(`Не выполнен запрос к API: ${request.method()} ${request.url()}`);
    }
  });
});

test.describe('Конструктор бургера для гостя', () => {
  test.beforeEach(async ({ page }) => {
    await openConstructor(page);
  });

  test('добавляет булку сверху и снизу, начинку и соус в середину', async ({ page }) => {
    const burger = page.getByTestId('burger-constructor');
    const fillings = burger.getByRole('listitem');

    await expect(burger.getByText('Выберите булки')).toHaveCount(2);
    await expect(fillings).toHaveText(['Выберите начинку']);
    await expect(burger.getByText(bun)).toHaveCount(0);
    await addIngredient(page, bun);
    await expect(burger.getByText(bun + ' (верх)')).toBeVisible();
    await expect(burger.getByText(bun + ' (низ)')).toBeVisible();

    await expect(burger.getByText(patty)).toHaveCount(0);
    await addIngredient(page, patty);
    await expect(fillings).toHaveCount(1);
    await expect(burger.getByText(patty)).toBeVisible();

    await expect(burger.getByText(sauce)).toHaveCount(0);
    await addIngredient(page, sauce);
    await expect(fillings).toHaveCount(2);
    await expect(burger.getByText(patty)).toBeVisible();
    await expect(burger.getByText(sauce)).toBeVisible();
    await expect(burger.getByText('3024', { exact: true })).toBeVisible();
  });

  test.describe('Модальное окно ингредиента', () => {
    test('показывает название и калорийность выбранной начинки и закрывается крестиком', async ({
      page,
    }) => {
      const modal = page.getByRole('dialog');
      await expect(modal).toBeHidden();
      await page.getByRole('link', { name: patty }).click();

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
      const modal = page.getByRole('dialog');
      await expect(modal).toBeHidden();
      await page.getByRole('link', { name: bun }).click();

      await expect(modal).toBeVisible();
      await expect(modal.getByRole('heading', { name: bun })).toBeVisible();
      await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });
      await expect(modal).toBeHidden();
      await expect(page).toHaveURL('/');
    });
  });

  test('перенаправляет гостя на страницу входа', async ({ page }) => {
    await addIngredient(page, bun);
    await addIngredient(page, patty);
    await page.getByRole('button', { name: 'Оформить заказ' }).click();
    await expect(page).toHaveURL('/login');
  });
});

test.describe('Оформление заказа авторизованным пользователем', () => {
  const accessToken = 'Bearer test-access';

  test.beforeEach(async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'accessToken',
        value: encodeURIComponent(accessToken),
        domain: 'localhost',
        path: '/',
      },
    ]);
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh');
    });

    const [profileRequest] = await Promise.all([
      page.waitForRequest('**/api/auth/user'),
      openConstructor(page),
    ]);
    expect(profileRequest.method()).toBe('GET');
    expect(profileRequest.headers().authorization).toBe(accessToken);
    await expect(page.getByRole('link', { name: 'Дарья' })).toBeVisible();
  });

  test('отправляет заказ один раз, показывает его номер и очищает конструктор', async ({
    page,
  }) => {
    await addIngredient(page, bun);
    await addIngredient(page, patty);
    await addIngredient(page, sauce);

    const burger = page.getByTestId('burger-constructor');
    const modal = page.getByRole('dialog');
    await expect(modal).toBeHidden();

    const orderRequests: Request[] = [];
    page.on('request', (request) => {
      if (
        request.method() === 'POST' &&
        new URL(request.url()).pathname === '/api/orders'
      ) {
        orderRequests.push(request);
      }
    });

    await burger.getByRole('button', { name: 'Оформить заказ' }).click();
    await expect(modal).toBeVisible();
    await expect(
      modal.getByRole('heading', { name: '123456', exact: true })
    ).toBeVisible();
    await expect(burger.getByText('Выберите булки')).toHaveCount(2);
    await expect(burger.getByText('Выберите начинку')).toBeVisible();
    await expect(burger.getByText('0', { exact: true })).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeHidden();

    expect(orderRequests).toHaveLength(1);
    const [orderRequest] = orderRequests;
    expect(orderRequest.headers().authorization).toBe(accessToken);
    expect(orderRequest.postDataJSON()).toEqual({
      ingredients: ['bun', 'patty', 'sauce', 'bun'],
    });
  });
});
