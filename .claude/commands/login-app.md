Automate login to the Angular app using Chrome DevTools or Playwright MCP.

## Test Credentials
- Email: `alva85@gmail.com`
- Password: `Test123456`
- App URL: `http://localhost:4200/auth/login`

## Steps to Execute

1. **Check if app is running**
   - Verify dev server is active on port 4200
   - If not running, inform user to start with `npm start`

2. **Navigate to login page**
   - Use `mcp__chrome-devtools__navigate_page` (preferred)
   - Fallback: `mcp__playwright__browser_navigate`
   - URL: `http://localhost:4200/auth/login`

3. **Take page snapshot**
   - Use `mcp__chrome-devtools__take_snapshot` (preferred)
   - Fallback: `mcp__playwright__browser_snapshot`
   - Parse snapshot to find form element UIDs

4. **Fill login form**
   - Use `mcp__chrome-devtools__fill_form` (preferred)
   - Fallback: `mcp__playwright__browser_fill_form`
   - Fields to fill:
     - Email input: `alva85@gmail.com`
     - Password input: `Test123456`
     - Remember Me checkbox: `true` (optional)

5. **Submit form**
   - Use `mcp__chrome-devtools__click` (preferred)
   - Fallback: `mcp__playwright__browser_click`
   - Click the submit button

6. **Wait for authentication**
   - Use `mcp__chrome-devtools__wait_for` (preferred)
   - Fallback: `mcp__playwright__browser_wait_for`
   - Wait for URL to change to `http://localhost:4200/`
   - Or wait for specific text indicating successful login

7. **Verify success**
   - Confirm tokens are saved in localStorage/sessionStorage
   - Confirm user is on the root route (/)
   - Report success to user

## Error Handling

- If navigation fails: Check if dev server is running
- If form fields not found: Take screenshot and show to user
- If login fails: Check for error messages on page
- If using Chrome DevTools fails: Automatically fallback to Playwright

## Notes

- Prefer Chrome DevTools MCP over Playwright
- Test both tools in that order if one fails
- Remember Me checkbox sets localStorage vs sessionStorage
- Tokens are automatically saved by AuthService on successful login
