# D. Sampang editorial workflow for Muse
Website: https://drsampang.pages.dev/
Repository: https://github.com/dillirajraidev/drsampang
Host: Cloudflare Pages (main branch).

Start read-only. Use the Studio at /studio/ or create JSON matching
.editorial/article-example.json. Research current reliable sources and
long-tail search intent; never invent keyword volumes or statistics.
Prioritize AI, technology, science, digital marketing, SEO and education.
Write original useful articles, independently verify factual claims,
document source URLs, and use an original/licensed image with credit.
Distinguish verified reporting from opinion and AI illustrations.
Never store secrets or confidential material in the public repository.

For each daily run, prepare one draft in your local workspace and notify
the owner with sources, quality review, SEO findings and image rights.
Only after the owner approves, create a separate editorial branch,
add the reviewed JSON to .editorial/posts/<slug>.json, fill actual
reviewer and review_notes, actual dates and status=published, and add
the image. Run python3 .editorial/build.py then
python3 .editorial/build.py --check. Commit the JSON, image and generated
HTML, index, feed, sitemap and category changes together. Open a PR,
not a direct production push. The owner merges once approved.
Never delete existing files, change the Google verification, introduce
new analytics or ad scripts, or expose API credentials.
If connection or image generation is unavailable, report the blocker.
Schedule draft research at 06:00 Asia/Kathmandu only after confirming
it works. Do not invent a successful connection or scheduled run.
