import { BasePage } from './basePage.js';

export class AdDetailPage extends BasePage {
    constructor(page) {
        super(page);
        this.root = page.locator('[data-marker="ad-detail-page"]');
        this.title = this.root.locator('[data-marker="ad-title"]');
        this.price = this.root.locator('[data-marker="ad-price"]');
        this.description = this.root.locator('[data-marker="ad-description"]');
        this.quantity = this.root.locator('[data-marker="ad-quantity"]');
        this.photos = this.root.locator('img');
    }
}
