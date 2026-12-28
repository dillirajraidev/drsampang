# Member learning library

This library is separate from the public article pipeline. Each lesson has an
original video, a poster and a bilingual practice notebook. The video player
supports both short and longer MP4 lessons; the five starter videos are 24-second
silent instructional demonstrations, not recordings of actual platform interfaces.

## Add a lesson
1. Add an item to `lessons.json` using a new lowercase hyphenated slug and accurate
   `duration_seconds`, with original teaching content, a practical example and
   English/Nepali exercises.
2. Add an MP4 (H.264, faststart recommended) and JPEG poster to `members/media`,
   named `{slug}.mp4` and `{slug}.jpg`.
3. Run `python .editorial/learning/build.py` from the repository. It produces the
   member lesson grid and Markdown notebooks.
4. Verify the content, rights, playback and sign-in access, then commit the data,
   media, notebooks and generated member page together. Do not add member pages
   to the public sitemap.

Long videos may exceed GitHub or Cloudflare asset limits. If that happens, use an
approved private video streaming host with proper access controls; do not simply
paste public or unlisted video URLs and call them private. No paid hosting or
streaming connection is configured by this change. Public GitHub source is not
a confidential document store.
