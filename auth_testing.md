# Emergent Google Auth - Testing Playbook

Saved from integration playbook. Critical points:
- redirect URL must use `window.location.origin` — NEVER hardcode
- Emergent auth endpoint: `https://auth.emergentagent.com/?redirect=<URL>`
- After Google: lands at `<URL>#session_id=<sid>` (URL fragment)
- Backend must exchange session_id at `https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data` with header `X-Session-ID`
- Returns: `{id, email, name, picture, session_token}`

Our implementation:
- We keep JWT-based auth as primary. Google sign-in is an ADDITIONAL button on `/login`.
- New backend endpoint `POST /api/auth/google/session` accepts `{session_id}`,
  calls Emergent, upserts user in `users` collection (matching by email),
  and returns our standard `{token, user}` JWT response so existing frontend
  state machine works unchanged.
- Frontend `AuthCallback` page detects `#session_id=` in URL fragment,
  POSTs to backend, stores JWT in localStorage, navigates to `/`.

Test admin accounts:
- Admin: `stlouisedouard32@gmail.com` / `Edouard1234@` (JWT email/password — primary)
- Any Google account can sign in via the Google button, will be auto-created as a regular `user` (not admin).
