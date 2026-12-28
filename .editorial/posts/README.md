# Approved articles
Use the JSON format in ../article-example.json (or export from /studio/).
After review change status to published, fill the real reviewer and review notes, then run:
python3 .editorial/build.py
python3 .editorial/build.py --check
Commit the JSON, image and generated changes together in a branch and open a PR.
Do not delete or rename existing posts without a redirect/cleanup plan.
