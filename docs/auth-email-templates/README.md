# NepalBuddy auth email templates

Brand-matched HTML for the Supabase auth emails. These live in **Supabase**, not
in the app bundle, so they are applied by pasting them into the dashboard:

**Supabase → project `sfyrgvdboarqkjsprhxc` → Authentication → Emails → Templates**

Pick the template on the left, replace the "Message body" with the matching file
here, and Save. Do **not** change the SMTP or URL configuration — only the message
body.

| Supabase template | File here | Used by NepalBuddy? | Link variable |
|---|---|---|---|
| Confirm signup | `confirm-signup.html` | Yes — every new account | `{{ .ConfirmationURL }}` |
| Reset password | `reset-password.html` | Yes — forgot/reset flow | `{{ .ConfirmationURL }}` |
| Magic Link | reuse `confirm-signup.html`, change heading to "Your sign-in link" | Not currently (app uses password) | `{{ .ConfirmationURL }}` |
| Invite user | reuse `confirm-signup.html`, change heading to "You're invited to NepalBuddy" | Only if admins invite users | `{{ .ConfirmationURL }}` |
| Change email address | reuse `confirm-signup.html`, change heading to "Confirm your new email" | Only if a user changes email | `{{ .ConfirmationURL }}` |

## Design notes
- Terracotta brand accent `#c85a2e` on warm stone `#faf7f4`, matching the site.
- Table-based layout with inline styles for email-client compatibility (custom
  web fonts don't load reliably in email, so a system font stack is used).
- Minimal copy, one primary action, plain-text fallback link, and a safe-to-ignore
  line. No tracking pixels, no fabricated claims.
- The confirmation links resolve against Site URL `https://www.nepalbuddy.com`
  (already configured), so buttons land on the live site.
