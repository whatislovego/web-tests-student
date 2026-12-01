import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Пустая форма', async ({ page }) => {
  // Arrange
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  await main.open();
  await main.openLogin();

  // Act
  await popup.submit();

  // Assert
  await expect(popup.emailError).toHaveText('Email обязателен');
  await expect(popup.passwordError).toHaveText('Пароль обязателен');
});

test('Вход через API', async ({ authedPage }) => {
  // Arrange
  const { email } = loadCredentials();
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);

  // Act
  await main.openProfile();

  // Assert
  await expect(profile.userEmail).toHaveText(email);
});