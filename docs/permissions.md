# Using permissions in the frontend

The permissions of the logged-in user come from `GET /api/auth/me` and are available from `useAuth()`.
They only control what the user SEES. The real protection is on the API, which returns 401 / 403.

## Codes
Use the constants in `src/routes/permissions.ts` (`PERMISSIONS.productCreate`), never plain strings.

## Hide or show part of a screen
```tsx
import Can from "../auth/Can";
import { PERMISSIONS } from "../routes/permissions";

<Can anyOf={[PERMISSIONS.productCreate]}>
    <button>Add product</button>
</Can>

// all permissions required, with a fallback
<Can allOf={[PERMISSIONS.inventoryAccess, PERMISSIONS.lowStockAlertView]} fallback={<p>No access</p>}>
    ...
</Can>
```

## In code
```tsx
const { hasPermission } = useAuth();
if (hasPermission(PERMISSIONS.stockAdjust)) { ... }
```

## Protect a whole page
Wrap the route with `RequirePermission` in `src/App.tsx` (`anyOf` = at least one, `allOf` = all).
The pages and their permissions are listed in section 9 of the specification.

## API errors
A 403 from the API means the permission is missing (it can change after the page loaded): show the message from `ApiError`
(for example with `ErrorState`). A 401 logs the user out automatically.