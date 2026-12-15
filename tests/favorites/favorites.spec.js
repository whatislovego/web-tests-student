import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test.describe('Работа с избранным (гость)', () => {
    test('Первое открытие избранного показывает пустое состояние', async ({ page }) => {
        // Arrange
        const favoritesPage = new FavoritesPage(page);

        // Act
        await favoritesPage.open();

        // Assert
        await expect(favoritesPage.title).toHaveText('Избранное');
        await expect(favoritesPage.emptyMessage).toBeVisible();
        await expect(favoritesPage.cards).toHaveCount(0);
    });

    test('Добавление объявления в избранное из каталога', async ({ page, testAd }) => {
        // Arrange
        const mainPage = new MainPage(page);
        const favoritesPage = new FavoritesPage(page);
        await mainPage.open();
        await mainPage.search(testAd.title);

        // Act
        await mainPage.toggleFavoriteByTitle(testAd.title);

        // Assert
        await expect(mainPage.getCardFavoriteButton(testAd.title)).toHaveAttribute('data-favorited', 'true');
        await mainPage.openFavoritesAsGuest();

        await expect(favoritesPage.getCardByTitle(testAd.title)).toBeVisible();
        await expect(favoritesPage.getCardTitleByTitle(testAd.title)).toHaveText(testAd.title);
        await expect(favoritesPage.getCardLinkByTitle(testAd.title)).toHaveAttribute('href', `/advertisements/${testAd.id}`);
    });

    test('Избранное сохраняется после перезагрузки страницы', async ({ page, testAd }) => {
        // Arrange
        const mainPage = new MainPage(page);
        const favoritesPage = new FavoritesPage(page);
        await mainPage.open();
        await mainPage.search(testAd.title);
        await mainPage.toggleFavoriteByTitle(testAd.title);
        await favoritesPage.open();

        // Act
        await page.reload();

        // Assert
        await expect(favoritesPage.getCardByTitle(testAd.title)).toBeVisible();
        await expect(favoritesPage.getCardFavoriteButton(testAd.title)).toHaveAttribute('data-favorited', 'true');
    });

    test('Удаление объявления из избранного синхронизируется с каталогом', async ({ page, testAd }) => {
        // Arrange
        const mainPage = new MainPage(page);
        const favoritesPage = new FavoritesPage(page);
        await mainPage.open();
        await mainPage.search(testAd.title);
        await mainPage.toggleFavoriteByTitle(testAd.title);
        await favoritesPage.open();

        // Act
        await favoritesPage.toggleFavoriteByTitle(testAd.title);

        // Assert
        await expect(favoritesPage.cards).toHaveCount(0);
        await expect(favoritesPage.emptyMessage).toBeVisible();

        await mainPage.open();
        await mainPage.search(testAd.title);
        await expect(mainPage.getCardFavoriteButton(testAd.title)).toHaveAttribute('data-favorited', 'false');
    });

    test('Поиск по несуществующему слову в избранном и сброс поиска', async ({ page, twoTestAds }) => {
        // Arrange
        const [ad1, ad2] = twoTestAds;
        const mainPage = new MainPage(page);
        const favoritesPage = new FavoritesPage(page);

        await mainPage.open();
        await mainPage.search(ad1.title);
        await mainPage.toggleFavoriteByTitle(ad1.title);

        await mainPage.open();
        await mainPage.search(ad2.title);
        await mainPage.toggleFavoriteByTitle(ad2.title);

        await favoritesPage.open();
        await expect(favoritesPage.cards).toHaveCount(2);

        // Act 1: Поиск по несуществующему слову
        await favoritesPage.search('НесуществующийТоварXYZ999');

        // Assert 1
        await expect(favoritesPage.cards).toHaveCount(0);
        await expect(favoritesPage.emptyMessage).toBeVisible();

        // Act 2: Очистка поиска
        await favoritesPage.clearSearch();

        // Assert 2
        await expect(favoritesPage.cards).toHaveCount(2);
        await expect(favoritesPage.getCardFavoriteButton(ad1.title)).toHaveAttribute('data-favorited', 'true');
        await expect(favoritesPage.getCardFavoriteButton(ad2.title)).toHaveAttribute('data-favorited', 'true');
    });
});
