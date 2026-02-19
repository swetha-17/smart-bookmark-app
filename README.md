
# Smart Bookmark App

A production-ready Bookmark Manager built with Next.js 14+, Supabase, and Tailwind CSS.

## Features

- **Google Authentication**: Secure login via Supabase Auth.
- **Private Bookmarks**: RLS ensures users only see their own data.
- **Realtime Updates**: Instant UI updates across devices/tabs using Supabase Realtime.
- **Responsive UI**: Clean, minimal interface with Tailwind CSS.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Backend/Auth**: Supabase
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Fill in your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Supabase Configuration

1. **Create a Project**: Go to [Supabase](https://supabase.com) and create a new project.

2. **Enable Google OAuth**:
   - Go to **Authentication** -> **Providers** -> **Google**.
   - Enable it and paste your Client ID and Secret from Google Cloud Console.
   - Add `https://<your-project>.supabase.co/auth/v1/callback` to Google's Redirect URIs.

3. **Database Setup**:
   - Go to **SQL Editor** and run the following script (also found in `supabase_schema.sql`):
   
   ```sql
   -- Create bookmarks table
   create table bookmarks (
     id uuid default gen_random_uuid() primary key,
     user_id uuid references auth.users not null,
     title text not null,
     url text not null,
     created_at timestamp with time zone default timezone('utc'::text, now()) not null
   );

   -- Enable RLS
   alter table bookmarks enable row level security;

   -- Policies
   create policy "Users can view their own bookmarks"
   on bookmarks for select using (auth.uid() = user_id);

   create policy "Users can insert their own bookmarks"
   on bookmarks for insert with check (auth.uid() = user_id);

   create policy "Users can delete their own bookmarks"
   on bookmarks for delete using (auth.uid() = user_id);
   ```

4. **Enable Realtime**:
   - Go to **Database** -> **Replication**.
   - Click **0 tables** (Source) -> Toggle **bookmarks** -> **Enable**.

## Row Level Security (RLS)

RLS is enabled to ensure data privacy.
- `auth.uid() = user_id`: This condition matches the logged-in user's ID with the `user_id` column in the `bookmarks` table.
- Policies are set for SELECT, INSERT, and DELETE operations.

## Deployment on Vercel

1. **Push to GitHub/GitLab/Bitbucket**.
2. **Import Project** in Vercel.
3. **Environment Variables**:
   - Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel project settings.
4. **Deploy**.

## Realtime Implementation

We use `@supabase/ssr` for client-side subscription.
- `components/BookmarkList.tsx` subscribes to the `bookmarks` channel.
- It filters events by `user_id` to ensure efficiency (though RLS/filtering on server is safer, here we filter client-side for the subscription logic combined with RLS on the database).
- `Effect` hook handles `INSERT`, `UPDATE`, and `DELETE` events to update the local state instantly.

## Known Issues & Solutions
- **Auth Redirect**: Ensure `SITE_URL` and Redirect URIs are correctly set in SupabaseAuth settings for production vs localhost.
- **Middleware**: For strict route protection, Middleware is recommended, but for simplicity, we check session in `page.tsx` (Server Component).

