# How to Add a New Theme to StreamTheme

Follow this step-by-step guide to create, register, and activate a new theme on the platform.

## Prerequisites
- Access to the codebase (`client` and `server` directories).
- Terminal access to run helper scripts.

---

## Step 1: Create the Theme (Client Side)

1.  **Duplicate an Existing Theme**:
    - Navigate to `client/src/themes`.
    - Copy an existing theme folder (e.g., `MasterStandard` or `PROCustom`).
    - Rename the folder to your new theme name (e.g., `CyberPunk`).

2.  **Update Theme Configuration**:
    - Open `client/src/themes/CyberPunk/index.ts`.
    - Update the `id` and `name` properties.
    ```typescript
    const CyberPunkTheme: ThemeModule = {
        id: 'cyberpunk-theme', // UNIQUE ID: Use lowercase and hyphens
        name: 'CyberPunk 2077',
        // ... update other properties as needed
    };
    export default CyberPunkTheme;
    ```

3.  **Customize the Theme**:
    - Edit `Layout.tsx`, `Controls.tsx`, and add a `thumbnail.png` within your new folder.

---

## Step 2: Register the Theme (Client Side)

1.  **Add to Registry**:
    - Open `client/src/themes/registry.ts`.
    - Import your new theme module.
    - Add it to the `themes` object.

    ```typescript
    import CyberPunkTheme from './CyberPunk'; // <--- Import

    export const themes: Record<string, ThemeModule> = {
        // ... existing themes
        'cyberpunk-theme': CyberPunkTheme, // <--- Add to map
    };
    ```

---

## Step 3: Register in Database (Server Side)

The theme needs to be in the MongoDB database to be visible in the user dashboard.

**Option A: Use the interactive script**
```powershell
cd server
node scripts/register-theme.js
```
Follow the prompts to enter ID, Name, and Price.

**Option B: Add to seed function**
Add the theme to `seedDB()` in `server/server.js` so it auto-creates on startup:
```javascript
const myTheme = await Layout.findById('cyberpunk-theme');
if (!myTheme) {
    await Layout.create({
        _id: 'cyberpunk-theme',
        name: 'CyberPunk 2077',
        description: 'Your description here.',
        thumbnailUrl: 'linear-gradient(135deg, #000 0%, #0ff 100%)',
        isActive: true,
        displayOrder: 5,
    });
}
```

---

## Step 4: Verify

1.  Restart the Client and Server if they were running.
2.  Go to the **Dashboard**.
3.  You should see your new theme listed.
4.  Try activating and configuring it to ensure everything works.
