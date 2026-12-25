# Cozy Bun Café

A website for a small café in Phnom Penh, with a menu, a manager page and an AI assistant that answers questions from the café's own facts.

Cozy Bun is a fictional café made for a portfolio project. The menu, prices and location are not real.

![The Cozy Bun homepage on a laptop](docs/home.jpg)

<p>
  <img src="docs/menu-phone.jpg" alt="The menu on a phone" width="300">
  <img src="docs/chat-phone.jpg" alt="The assistant suggesting two cold drinks on a phone" width="300">
</p>

## What it does

**For visitors**

- A homepage, a full menu and an FAQ that work on phones and laptops
- Live opening status, in Cambodia time
- "Ask Cozy Bun", an assistant for questions about the menu, opening hours and working at the café

**For managers**

- Sign in with an email and password
- Add, edit and hide menu items, or mark them as sold out for today
- Change the opening hours

## Built with

| Part | Tool |
| --- | --- |
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Database and sign-in | Supabase |
| AI model | Qwen3.5 4B, running locally in Ollama |
| Fact search | MiniSearch |
| Input checks | Zod |
| Tests | Vitest |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer, and Git. The commands below are for PowerShell.

```powershell
git clone https://github.com/SakPhearoth/chatbot-cafe.git
cd chatbot-cafe
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The menu comes from a file in the project, so you don't need a database to look around.

Two parts need more setup: the assistant, and the manager page, which shows an error until the database is connected.

### Turn on the assistant

1. Install [Ollama](https://ollama.com/download) and open it.
2. Download the model (3.3 GB):

   ```powershell
   ollama pull qwen3.5:4b
   ```

The settings in `.env.example` already point to it. After a few idle minutes Ollama unloads the model. The next question may then get a "short break" message while it loads again, which can take a minute.

### Turn on the database and the manager page

1. Create a project on [Supabase](https://supabase.com).
2. In its **SQL Editor**, run `supabase/migrations/0001_cafe.sql`, then `supabase/seed.sql`.
3. In the **Authentication** settings, turn off new sign-ups, then add yourself as a user.
4. In the **SQL Editor**, make that user a manager, with your own email address:

   ```sql
   insert into public.managers (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

5. Fill in `.env.local`, then restart the site:

   | Setting | Value |
   | --- | --- |
   | `DATA_SOURCE` | `supabase` |
   | `SUPABASE_URL` | your project's URL |
   | `SUPABASE_PUBLISHABLE_KEY` | the publishable key, never the secret one |

6. Sign in at <http://localhost:3000/manager>.

`.env.local` is ignored by Git. Keep your keys there and nowhere else.

## How the assistant answers

1. **Fixed rules** answer allergy questions without the AI. The reply says what the menu lists, then always asks the visitor to confirm with staff before ordering, because the kitchen handles wheat, milk, egg, soy, nuts and coconut.
2. **A search** picks the facts that fit the question from the menu, opening hours and FAQ.
3. **The AI model** writes a short answer using only those facts.
4. **A check** compares the items, prices and times in the answer with the café's own. A wrong answer gets one retry. After that, the assistant says it doesn't have that information.

On the project's 40 test questions, it gets 38 right, and it admits it doesn't know on all 10 that the café's facts can't answer. It can still make mistakes, and it only answers in English.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` | Builds the finished site |
| `npm start` | Runs the finished site after a build |
| `npm run typecheck` | Checks the types |
| `npm test` | Runs the unit tests, with no database or AI model needed |
| `npm run test:assistant` | Asks the real AI model the 40 questions and some small talk. Ollama must be running |

## Where things are

```text
content/              Text for the site and the assistant, and the starting menu
public/images/        Photos
src/app/              Pages and API endpoints
src/components/       Parts of the pages: site, chat, manager and shared ui
src/server/           Code that only runs on the server
  assistant/          Rules, search, prompt, model and answer check
  auth/               Manager sign-in
  cafe/               Reading and changing the menu and hours
src/shared/           Types and helpers used on both sides
supabase/             Database tables, permissions and starting data
tests/                Unit tests and the assistant's questions
```

## Before putting it online

The site isn't hosted yet. These are still to do:

- Choose a host, and an online AI service to replace the model on the laptop
- Keep the limits on questions and sign-in attempts in the database instead of the server's memory
- Check everything marked `PLACEHOLDER` in `content/`, because those details are invented

## Photos

Some photos were made with AI in Canva. The others are from [Unsplash](https://unsplash.com).
