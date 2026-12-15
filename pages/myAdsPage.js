import { BasePage } from './basePage.js';

export class MyAdsPage extends BasePage {
    constructor(page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Мои объявления', level: 1 });
    }

    getAdTitleByName(title) {
        return this.page.getByRole('heading', { name: title, exact: true });
    }
}
