import { resolve } from 'node:path';
import { BasePage } from './basePage.js';

export class CreateAdPage extends BasePage {
    constructor(page) {
        super(page);
        this.form = page.locator('[data-marker="create-ad-form"]');
        this.titleInput = page.locator('[data-marker="title-input"]');
        this.descriptionInput = page.locator('[data-marker="description-input"]');
        this.priceInput = page.locator('[data-marker="price-input"]');
        this.photoInput = page.locator('[data-marker="photo-input"]');
        this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
        this.quantityInput = page.locator('[data-marker="quantity-input"]');
        this.submitButton = page.locator('[data-marker="submit-button"]');

        this.titleError = page.locator('[data-marker="title-error"]');
        this.descriptionError = page.locator('[data-marker="description-error"]');
        this.photoError = page.locator('[data-marker="photo-error"]');
        this.priceError = page.locator('[data-marker="price-field"]').getByText('Цена не должна превышать 1 000 000 ₽');
        this.quantityError = page.locator('[data-marker="quantity-section"]').getByText('Количество не должно превышать 100');
    }

    async open() {
        await super.open('/advertisements/create');
    }

    async fillTitle(value) {
        await this.titleInput.fill(value);
    }

    async fillDescription(value) {
        await this.descriptionInput.fill(value);
    }

    async fillPrice(value) {
        await this.priceInput.fill(String(value));
    }

    async uploadPhoto(filePath = 'assets/test-photo.png') {
        await this.photoInput.setInputFiles(resolve(filePath));
    }

    async setQuantity(value) {
        if (!(await this.quantityInput.isVisible().catch(() => false))) {
            await this.quantityToggle.click();
        }
        await this.quantityInput.waitFor({ state: 'visible' });
        await this.quantityInput.fill(String(value));
    }

    async submit() {
        await this.submitButton.click();
    }

    async submitAndWaitForCreateResponse() {
        const responsePromise = this.page.waitForResponse(
            (res) => res.url().includes('/api/v1/advertisement') && res.request().method() === 'POST'
        );
        await this.submit();
        return responsePromise;
    }

    watchCreateRequests() {
        const tracker = { sent: false };
        this.page.on('request', (req) => {
            if (req.url().includes('/api/v1/advertisement') && req.method() === 'POST') {
                tracker.sent = true;
            }
        });
        return tracker;
    }
}
