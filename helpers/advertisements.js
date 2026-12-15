import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

export async function createAdvertisement(request, token, adData, photoPath = 'assets/test-photo.png') {
    const absolutePath = resolve(photoPath);
    const fileBuffer = readFileSync(absolutePath);

    const res = await request.post('/api/v1/advertisement', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        multipart: {
            title: adData.title,
            description: adData.description,
            price: String(adData.price),
            quantity: String(adData.quantity ?? 1),
            photos: {
                name: basename(absolutePath),
                mimeType: 'image/png',
                buffer: fileBuffer,
            },
        },
    });

    if (!res.ok()) {
        throw new Error(`Ошибка создания объявления: ${res.status()} ${await res.text()}`);
    }
    return res.json();
}

export async function getAdvertisement(request, id) {
    const res = await request.get('/api/v1/advertisement', {
        params: { id },
    });
    if (res.status() === 404) return null;
    if (!res.ok()) {
        throw new Error(`Ошибка получения объявления ${id}: ${res.status()}`);
    }
    return res.json();
}

export async function deleteAdvertisementIfOwned(request, token, id, expectedOwnerId) {
    const ad = await getAdvertisement(request, id);
    if (!ad) return; // Уже удалено (например, самим тестом)

    if (ad.user_id !== expectedOwnerId) {
        throw new Error(`Отказ в удалении: объявление ${id} принадлежит ${ad.user_id}, а не ${expectedOwnerId}`);
    }

    const res = await request.delete('/api/v1/advertisement', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        params: { id },
    });

    if (!res.ok() && res.status() !== 404) {
        throw new Error(`Ошибка удаления объявления ${id}: ${res.status()}`);
    }
}
