import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
    constructor(page) {
        super(page);
        this.loginButtonDesktop = page.locator('[data-marker="login-button-desktop"]');
        this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
        this.profileLink = page.locator('[data-marker="profile-link"]');
        this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
        this.favoritesLinkGuest = page.locator('[data-marker="favorites-link-guest"]');

        this.searchInput = page.locator('[data-marker="search-input"]');
        this.cards = page.locator('[data-marker="advertisement-card"]');
    }

    async openLogin() {
        await this.loginButtonDesktop.click();
    }

    async openProfile() {
        await this.userMenuButton.click();
        await this.profileLink.click();
    }

    async openMyAds() {
        await this.myAdsLink.click();
    }

    async openFavoritesAsGuest() {
        await this.favoritesLinkGuest.click();
    }

    async search(query) {
        await this.searchInput.fill(query);
        await this.searchInput.press('Enter');
    }

    getCardByTitle(title) {
        return this.cards.filter({
            has: this.page.locator('[data-marker="ad-card-title"]', { hasText: title }),
        });
    }

    getCardTitleByTitle(title) {
        return this.getCardByTitle(title).locator('[data-marker="ad-card-title"]');
    }


    getCardFavoriteButton(title) {
        return this.getCardByTitle(title).locator('[data-marker="favorite-button"]');
    }

    async toggleFavoriteByTitle(title) {
        await this.getCardFavoriteButton(title).click();
    }

    async openCardByTitle(title) {
        await this.getCardByTitle(title).locator('[data-marker="ad-card-title"]').click();
    }
}
