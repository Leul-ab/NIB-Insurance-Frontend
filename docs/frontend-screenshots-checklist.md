# Frontend Screenshot Checklist

Use this checklist to capture screenshots and copy-ready captions for your frontend documentation. For each image include: "What to capture", "Why", and "Files".

## Admin — User Management (one-page example)
- What to capture: Full page (header, role tabs, search/filter, table, modals, pagination) and the `fetchData()` code block.
- Why: Demonstrates UI composition, filtering, pagination and how the page calls backend APIs with token usage.
- Files: [src/pages/Actors/Admin/User-managment/UserManagementPage.tsx](src/pages/Actors/Admin/User-managment/UserManagementPage.tsx)

## API Integration
- What to capture: `axios` instance (baseURL, interceptors), a couple of API helper functions, and a Network tab with an authenticated request.
- Why: Shows global request config, auth header injection, error handling and concrete endpoint usage.
- Files: [src/api/axios.ts](src/api/axios.ts), [src/api/Admin/userManagementTableApi.ts](src/api/Admin/userManagementTableApi.ts), [src/api/auth/auth.ts](src/api/auth/auth.ts)

## Responsiveness
- What to capture: Desktop full-layout, mobile viewport (e.g. 375px) showing stacked controls, and the JSX lines with responsive classes.
- Why: Shows how layout, grids and navigation adapt across breakpoints (Tailwind `sm|md|lg` utilities, `flex-col lg:flex-row`, `md:grid-cols-*`).
- Files: [src/pages/Actors/Admin/User-managment/UserManagementPage.tsx](src/pages/Actors/Admin/User-managment/UserManagementPage.tsx), [src/components/AdminUsermanagment/MobileHeader.tsx](src/components/AdminUsermanagment/MobileHeader.tsx), [src/components/Bars/TopBar.tsx](src/components/Bars/TopBar.tsx), [src/components/Modals/CreateClientModal.tsx](src/components/Modals/CreateClientModal.tsx), [tailwind.config.js](tailwind.config.js)

## Front-End Security
- What to capture: Auth provider/token handling, the `axios` request interceptor adding `Authorization`, route protection usage, and a devtools Network header showing the token.
- Why: Documents authentication flow, how tokens are attached to requests, and role-based route guarding.
- Files: [src/context/AuthContext.tsx](src/context/AuthContext.tsx), [src/api/axios.ts](src/api/axios.ts), [src/Routes/routes.tsx](src/Routes/routes.tsx), [src/api/auth/auth.ts](src/api/auth/auth.ts)

## Reusable UI (small snippets)
- What to capture: Compact components for documentation examples (search bar, add button, pagination, modals).
- Why: Provide copyable usage examples and prop lists for designers/devs.
- Files: [src/reusable/UI/SearchBar.tsx](src/reusable/UI/SearchBar.tsx), [src/reusable/UI/AddButton.tsx](src/reusable/UI/AddButton.tsx), [src/reusable/UI/Pagination.tsx](src/reusable/UI/Pagination.tsx), [src/reusable/UI/EditUserModal.tsx](src/reusable/UI/EditUserModal.tsx)

## Capture Tips
- Take both code and UI screenshots: code (component JSX + key logic lines), UI (desktop and mobile), and a Network tab (for API/auth examples).
- For code screenshots: crop to show the component/function plus surrounding 5–10 lines so readers see context.
- Add one-line captions beside each image: Purpose, Files (link), and one-sentence note of what to look for.

---
Generated: frontend-screenshots-checklist.md
