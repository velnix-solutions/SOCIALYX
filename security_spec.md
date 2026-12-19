# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **User Isolation (PII)**: A user profile at `/users/{userId}` can only be read, created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId` (or a verified Super Admin for read). No `list` queries are permitted on `/users`.
2. **Platform Super Admin Gate**: `/admins/{userId}` records require `request.auth.token.email_verified == true` and may only be created by an existing verified Super Admin or the bootstrapped platform operator email (`velnixsolutions@gmail.com`). Regular users cannot self-assign `super_admin`.
3. **Organization & Workspace Isolation (Master Gate)**:
   - Workspaces (`/workspaces/{workspaceId}`) belong to an `orgId` and `ownerId`. Only Super Admins, the workspace owner, or users with an active `/memberships/{workspaceId}_{uid}` record (`status == 'active'`) may read workspace data or subcollections.
   - Users cannot access workspaces across organizations or by guessing/tampering with `workspaceId` in URLs or API requests.
4. **Role-Based Access Control (RBAC)**:
   - Roles: `super_admin`, `org_admin`, `manager`, `member`, `viewer`.
   - `viewer` has read-only access and is denied writes to `/brands`, `/ideas`, `/drafts`, `/media`, `/calendarPosts`, `/socialAccounts`, `/memberships`, `/invitations`, and `/workspaces`.
   - `member` can create/edit editorial content (`/brands`, `/ideas`, `/drafts`, `/media`, `/calendarPosts`) in assigned workspaces, and is denied `/socialAccounts` mutations, `/memberships` management, and `/workspaces` settings updates.
   - `manager` can manage assigned workspace settings, social accounts, and `manager`/`member`/`viewer` memberships, but cannot assign or modify `org_admin` or `super_admin` roles.
   - `org_admin` can manage all workspaces, settings, lifecycle, and non-super-admin roles within their organization's workspaces.
   - `super_admin` holds platform-wide administrative access.
5. **Privilege Escalation Prevention**:
   - Membership updates never allow a user to promote themselves or elevate a role above their own authority.
   - Invitation acceptance requires `request.auth.token.email_verified == true`, exact lowercase email match (`inv.email == request.auth.token.email.lower()`), `inv.status == 'pending'`, and exact role match (`incoming().role == inv.role`).
6. **Immutable Append-Only Audit Logs**: `/auditLogs/{logId}` entries require `actorUid == request.auth.uid` and `createdAt == request.time` on create; updates and deletes are unconditionally denied (`allow update, delete: if false`).
7. **Immutability, Temporal Integrity & Strict Bounds**: IDs match `^[a-zA-Z0-9_-]+$`, all creates enforce `createdAt == request.time && updatedAt == request.time`, updates keep `id`, `ownerId`, `workspaceId`, `orgId`, and `createdAt` immutable, and all strings/arrays are length-bounded.

## 2. Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/workspaces/ws-1` or calling `/api/ai/*` without a verified Firebase Auth token.
2. **Unverified Email Access**: Attempting Firestore operations or `/api/ai/*` with `email_verified: false`.
3. **Self-Promotion to Super Admin**: Normal user creating `/admins/{uid}` or `/memberships/{ws}_{uid}` with `role: "super_admin"`.
4. **Manager Privilege Escalation**: A `manager` promoting themselves or another user to `org_admin` or `super_admin`.
5. **Invitation Role Tampering**: Invited `viewer` accepting an invitation while writing `role: "org_admin"` to `/memberships`.
6. **Cross-Tenant IDOR**: Member of `ws-A` reading or writing `/workspaces/ws-B/brands/b1` or passing `workspaceId: "ws-B"` to `/api/ai/*`.
7. **Viewer Write Attempt**: A `viewer` attempting to create/update a `Brand`, `ContentDraft`, or `CalendarPost` or call `/api/ai/generate-content`.
8. **Member Social Account Tampering**: A `member` attempting to add or revoke a `SocialAccount` under `/workspaces/{wsId}/socialAccounts`.
9. **Revoked Membership Persistence**: A suspended (`status == 'suspended'`) or deleted member attempting to read/write workspace documents.
10. **Audit Log Tampering**: Any user attempting to `update` or `delete` a record in `/auditLogs`.
11. **Shadow Field / Oversized Input Injection**: Injecting undeclared keys or oversized strings exceeding `firebase-blueprint.json` limits.
12. **PII Scraping**: Running `list` on `/users` or `get` on `/users/{otherUid}` as a non-admin.
