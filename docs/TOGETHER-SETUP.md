# Turning on "Together" (reading groups)

The streak works on every phone already. Reading groups need one small free online
database so phones can see each other's dots. This takes about 10 minutes, once.
Nobody in a group ever needs an account: they join with the invite code.

## 1. Make a free Supabase project
1. Go to https://supabase.com and press **Start your project**. Sign in with GitHub (easiest).
2. Press **New project**. Name it `bible-together`, make up a database password
   (you won't need it again, but keep it somewhere), pick the region closest to you
   (for Chicago: *East US* or *Central US*), and keep the **Free** plan.
3. Wait about a minute until the project is ready.

## 2. Create the tables
1. In the left menu open **SQL Editor**, then **New query**.
2. Open `supabase/together.sql` from this repository, copy **all** of it, paste it in, and press **Run**.
   You should see "Success. No rows returned". (Running it again later is safe.)

## 3. Copy two values into the app
1. In Supabase open **Project Settings > API** (or the **Connect** button at the top).
2. Copy the **Project URL** (looks like `https://abcdefgh.supabase.co`) and the
   **anon public** key (a long text; newer projects call it the *publishable* key).
   Never use the `service_role` / *secret* key.
3. Put them in `src/together-config.js` (or just send both to Claude in the project chat and it will do it):
   ```js
   export const TOGETHER = {
     url: 'https://abcdefgh.supabase.co',
     anonKey: 'eyJhbGciOi...',
   };
   ```
4. After the app redeploys, open **Together** from the side menu: it will ask for your name and color.

## Good to know
- **The invite code is the only key.** Anyone who has a group's code can see that group's
  names, colors, streaks, and which days each person read. Share codes only with people you'd invite.
- What is stored online: a display name, a color, a streak number, and for the group's plan
  which readings were done on which day (keys like `Jhn.3` or `ls:john.3`). Never notes,
  highlights, prayers, emails, or Bible/Life-study text.
- The app keeps working offline; marks sync when the phone is back online.
- Free-tier Supabase projects pause after a week with no use at all. If groups stop syncing
  after a long break, open the Supabase dashboard and press **Restore project**.
- Reminders: iPhone home-screen apps can't schedule a reminder on their own (that would need a
  push server), so there is no reminder for now. Nothing in the app nags you.

## Trying it without a server
Open the app with `?together=mock` at the end of its address (for example
`https://<you>.github.io/holy-bible-app/?together=mock`). Groups then live only in that browser, and
the browser console has `__together.fakeJoin(code, 'Anna')` / `__together.fakeMark(...)` to pretend
to be other people. `?together=off` turns it back off.
