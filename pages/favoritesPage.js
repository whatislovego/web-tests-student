import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
    constructor(page) {
        super(page);
        this.title = page.locator('[data-marker="favorites-title"]');
        this.searchInput = page.locator('[data-marker="favorites-search"]');
        this.cards = page.locator('[data-marker="advertisement-card"]');
        this.emptyMessage = page.getByText('В избранном пока пусто');
    }

    async open() {
        await super.open('/favorites');
    }

    async search(query) {
        await this.searchInput.fill(query);
    }

    async clearSearch() {
        await this.searchInput.fill('');
    }

    getCardByTitle(title) {
        return this.cards.filter({
            has: this.page.locator('[data-marker="ad-card-title"]', { hasText: title }),
        });
    }

    getCardLinkByTitle(title) {
        return this.getCardByTitle(title).locator('a').first();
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
}
