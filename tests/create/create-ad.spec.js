import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { AdDetailPage } from '../../pages/adDetailPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test.describe('Создание объявления', () => {
    test('Успешная публикация объявления и проверка в профиле, поиске и карточке', async ({ authedPage, registerAdForCleanup }) => {
        // Arrange
        const uniqueSuffix = randomUUID().slice(0, 8);
        const adData = {
            title: `Уникальный велосипед ${uniqueSuffix}`,
            description: `Подробное описание велосипеда ${uniqueSuffix}`,
            price: 15000,
            quantity: 4,
        };
        const formattedPrice = String(adData.price).replace(/\B(?=(\d{3})+(?!\d))/g, '\\s*');
        const expectedPricePattern = new RegExp(`^${formattedPrice}\\s*₽$`);

        const createPage = new CreateAdPage(authedPage);
        const mainPage = new MainPage(authedPage);
        const myAdsPage = new MyAdsPage(authedPage);
        const detailPage = new AdDetailPage(authedPage);

        await createPage.open();

        // Act
        await createPage.fillTitle(adData.title);
        await createPage.fillDescription(adData.description);
        await createPage.fillPrice(adData.price);
        await createPage.setQuantity(adData.quantity);
        await createPage.uploadPhoto();

        const createResponse = await createPage.submitAndWaitForCreateResponse();
        const createdJson = await createResponse.json();
        expect(createdJson?.id).toBeTruthy();
        registerAdForCleanup(createdJson.id);
        expect(createResponse.status()).toBe(201);

        // Assert 1: Проверка в «Мои объявления»
        await mainPage.openMyAds();
        await expect(myAdsPage.heading).toBeVisible();
        const myAdTitle = myAdsPage.getAdTitleByName(adData.title);
        await expect(myAdTitle).toBeVisible();
        await expect(myAdTitle).toHaveText(adData.title);

        // Assert 2: Проверка в поиске по каталогу
        await mainPage.open();
        await mainPage.search(adData.title);
        await expect(mainPage.getCardByTitle(adData.title)).toBeVisible();
        await expect(mainPage.getCardTitleByTitle(adData.title)).toHaveText(adData.title);

        // Assert 3: Открытие карточки и проверка всех полей
        await mainPage.openCardByTitle(adData.title);
        await expect(detailPage.title).toHaveText(adData.title);
        await expect(detailPage.description).toHaveText(adData.description);
        await expect(detailPage.price).toHaveText(expectedPricePattern);
        await expect(detailPage.quantity).toHaveText(`В наличии ${adData.quantity} шт.`);
        await expect(detailPage.photos.first()).toBeVisible();
    });

    test('Отправка пустой формы показывает ошибки обязательных полей', async ({ authedPage }) => {
        // Arrange
        const createPage = new CreateAdPage(authedPage);
        await createPage.open();

        // Act
        await createPage.submit();

        // Assert
        await expect(createPage.form).toBeVisible();
        await expect(createPage.titleError).toHaveText('Введите название объявления');
        await expect(createPage.descriptionError).toHaveText('Добавьте описание');
        await expect(createPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
    });

    test('Цена больше 1 000 000 ₽ вызывает ошибку валидации и не отправляет запрос', async ({ authedPage }) => {
        // Arrange
        const createPage = new CreateAdPage(authedPage);
        await createPage.open();
        const requestTracker = createPage.watchCreateRequests();

        await createPage.fillTitle('Тестовое объявление с большой ценой');
        await createPage.fillDescription('Корректное описание товара');
        await createPage.fillPrice(1000001);
        await createPage.setQuantity(5);
        await createPage.uploadPhoto();

        // Act
        await createPage.submit();

        // Assert
        await expect(createPage.priceError).toBeVisible();
        await expect(createPage.titleInput).toHaveValue('Тестовое объявление с большой ценой');
        await expect(createPage.descriptionInput).toHaveValue('Корректное описание товара');
        await expect(createPage.priceInput).toHaveValue('1000001');
        await expect(createPage.quantityInput).toHaveValue('5');
        expect(requestTracker.sent).toBe(false);
    });

    test('Количество больше 100 вызывает ошибку валидации и не отправляет запрос', async ({ authedPage }) => {
        // Arrange
        const createPage = new CreateAdPage(authedPage);
        await createPage.open();
        const requestTracker = createPage.watchCreateRequests();

        await createPage.fillTitle('Тестовое объявление с большим количеством');
        await createPage.fillDescription('Корректное описание товара');
        await createPage.fillPrice(5000);
        await createPage.setQuantity(101);
        await createPage.uploadPhoto();

        // Act
        await createPage.submit();

        // Assert
        await expect(createPage.quantityError).toBeVisible();
        await expect(createPage.titleInput).toHaveValue('Тестовое объявление с большим количеством');
        await expect(createPage.descriptionInput).toHaveValue('Корректное описание товара');
        await expect(createPage.priceInput).toHaveValue('5000');
        await expect(createPage.quantityInput).toHaveValue('101');
        expect(requestTracker.sent).toBe(false);
    });

    test('Открытие страницы создания объявления гостем переводит на /auth/login', async ({ page }) => {
        // Arrange
        const createPage = new CreateAdPage(page);
        const loginPage = new LoginPage(page);

        // Act
        await createPage.open();

        // Assert
        await expect(page).toHaveURL(/\/auth\/login/);
        await expect(loginPage.header).toContainText('Вход в аккаунт');
    });
});
