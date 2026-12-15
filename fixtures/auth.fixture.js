import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { createAdvertisement, deleteAdvertisementIfOwned } from '../helpers/advertisements.js';

export const test = base.extend({
    authData: async ({ request }, use) => {
        const auth = await login(request, loadCredentials());
        await use(auth);
    },

    authedPage: async ({ authData, page }, use) => {
        await applyAuthToLocalStorage(page, authData);
        await use(page);
    },

    // Регистрирует ID созданного в тесте объявления и удаляет его после завершения теста (проверяя владельца)
    registerAdForCleanup: async ({ request, authData }, use) => {
        const createdIds = [];
        await use((id) => {
            if (id) createdIds.push(id);
        });

        for (const id of createdIds) {
            try {
                await deleteAdvertisementIfOwned(request, authData.token, id, authData.user.id);
            } catch (error) {
                console.error(`Не удалось удалить тестовое объявление ${id}:`, error);
            }
        }
    },


    // Создаёт одно объявление через API от имени учебного пользователя для тестов избранного гостем
    testAd: async ({ request, authData, registerAdForCleanup }, use) => {
        const idSuffix = randomUUID().slice(0, 8);
        const ad = await createAdvertisement(request, authData.token, {
            title: `Тестовый товар ${idSuffix}`,
            description: `Описание тестового товара ${idSuffix}`,
            price: 2500,
            quantity: 3,
        });
        registerAdForCleanup(ad.id);
        await use(ad);
    },

    // Создаёт два объявления через API от имени учебного пользователя для проверки поиска в избранном
    twoTestAds: async ({ request, authData, registerAdForCleanup }, use) => {
        const ad1 = await createAdvertisement(request, authData.token, {
            title: `Альфа ноутбук ${randomUUID()}`,
            description: 'Описание первого товара',
            price: 50000,
            quantity: 1,
        });
        registerAdForCleanup(ad1.id);

        const ad2 = await createAdvertisement(request, authData.token, {
            title: `Бета смартфон ${randomUUID()}`,
            description: 'Описание второго товара',
            price: 30000,
            quantity: 1,
        });
        registerAdForCleanup(ad2.id);

        await use([ad1, ad2]);
    },
});

export { expect };
