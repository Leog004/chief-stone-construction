# Behind the Build

Route: `/behind-the-build`. A top-level item immediately after Projects in the shared header navigation.

The gallery uses existing project cover photos and slider images from `src/data/projects/*.md`. Only files present in `public` are included. Photos retain their project order inside the viewer; the main feed mixes series. The gallery loads 24 items at a time. Titles and project descriptions come from the same project records; no dates or episode claims are invented.

Curated idea boards are configured in `src/data/behind-the-build.json` by project category. Visitors can create and save to their own boards. Guest boards use browser storage. When email access is configured, visitors can verify a one-time code on each device and explicitly move guest pins into their account. Only board titles and post IDs are stored in the database. Sign-out returns to guest mode. Boards refresh on focus and every 30 seconds while visible.

## Enable passwordless access

1. Apply `supabase/migrations/202612300001_idea_boards.sql` to the intended Supabase project. Row-level security scopes every record to the verified user. Leave the API row limit at 500 or higher.
2. Enable email sign-ups, email confirmation and email OTP in Supabase. Configure custom SMTP in the dashboard and keep credentials there. Set the code length to 8 digits and expiry to 3600 seconds. Under Authentication → Emails, use [confirmation.html](../supabase/templates/confirmation.html) for Confirm sign up and [magic_link.html](../supabase/templates/magic_link.html) for Magic link or OTP. Both use the subject “Your Chief Stone verification code”. Apply template edits in the dashboard as well as Git. The site verifies codes directly, so preview redirect wildcards are unnecessary.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Next.js environment. Use only the publishable key. Restart development or rebuild for deployment. Without both settings the site stays in guest mode.
4. Verify with two separate browser profiles. Create a guest board, save an idea, verify email, then move the board into the account. Verify the same email in the second browser and check additions and removals both ways. Sign out and verify the board is absent. A different email must not see it.

## Add a video

Put a web-compatible MP4 or WebM and its cover image in `public`, then add a record to `videos` in `src/data/behind-the-build.json`:

```json
{
  "id": "bathroom-waterproofing-video",
  "seriesId": "project-01",
  "title": "Waterproofing the shower",
  "description": "Add a factual description of this clip.",
  "category": "home-improvement",
  "src": "/videos/bathroom-waterproofing.mp4",
  "poster": "/img/bathroom-waterproofing.jpg",
  "alt": "Waterproofing work in the bathroom"
}
```

The project series must exist. Videos display a poster in the feed and play only when visitors use the native player in the viewer. They do not autoplay. Add caption tracks when uploading clips with speech; the current content contains no videos. Restart development or rebuild deployment after changing content files. No upload dashboard or social network connection is included.

## Homepage preview

The homepage preview replaces the About3 section below the consultation form. `src/components/sections/BehindTheBuildPreview.jsx` shows four project series selected in `src/pages/index.jsx`; counts come from the journal dataset. Preview links use `?series=project-01#build-gallery` and `?view=boards#build-gallery` to open the appropriate gallery view.

The photo slideshow rotates every 5.5 seconds while visible. It pauses for hover, keyboard focus, a hidden tab, or the Pause control. Manual selection stops automatic rotation. Reduced-motion visitors get manual navigation without automatic transitions. No video footage is implied by the photo-series labels.
