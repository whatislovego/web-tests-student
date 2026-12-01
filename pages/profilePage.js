import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
    constructor(page) {
        super(page);
        this.userEmail = page.locator('main span:has-text("Email:") + span');
    }
}