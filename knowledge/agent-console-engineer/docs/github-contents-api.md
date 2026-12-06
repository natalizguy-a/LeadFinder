# GitHub contents API (source: https://docs.github.com/en/rest/repos/contents)

- GET /repos/{owner}/{repo}/contents/{path}?ref=branch → returns `sha` and base64 `content`.
- PUT /repos/{owner}/{repo}/contents/{path} with {message, content(base64), sha (if updating), branch} creates or updates a file.
- Create a branch: POST /repos/{owner}/{repo}/git/refs {ref:'refs/heads/x', sha}.
