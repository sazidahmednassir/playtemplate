# JSDoc Conventions

## Page Object

### Class-level

```javascript
/**
 * Page Object for the Login page.
 *
 * Provides locator access to all interactive elements on the
 * authentication screen. Does NOT contain business logic.
 *
 * @class LoginPage
 */
```

### Method-level

```javascript
  /**
   * Email address input field.
   *
   * @returns {import('@playwright/test').Locator}
   */
  getEmailInput() { ... }

  /**
   * Submit / Sign-In button on the login form.
   *
   * @returns {import('@playwright/test').Locator}
   */
  getSubmitBtn() { ... }
```

## Action Class

### Class-level

```javascript
/**
 * Authentication workflows.
 *
 * Provides business-logic methods for login, logout, and session
 * management. Composes LoginPage and DashboardPage methods.
 *
 * @class LoginActions
 */
```

### Method-level

```javascript
  /**
   * Log in with the given credentials and verify successful redirect.
   *
   * @param {string} email    - User email address.
   * @param {string} password - User password.
   * @returns {Promise<boolean>} `true` if dashboard is visible.
   * @throws {Error} If login fails or dashboard does not load.
   */
  async login(email, password) { ... }
```
