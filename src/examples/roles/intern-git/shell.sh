git switch -c fix/page-count       # one branch per change
# ...edit code, run the tests...
git status                         # what changed?
git diff                           # review your own change first
git add src/pagination.py tests/test_pagination.py
git commit -m "Fix off-by-one error in page count"
git push -u origin fix/page-count  # then open a pull request
