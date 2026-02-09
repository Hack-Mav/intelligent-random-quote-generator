# Redirect Rules Configuration

## SPA Routing
# All routes redirect to index.html for client-side routing
# Configured in netlify.toml:
# [[redirects]]
#   from = "/*"
#   to = "/index.html"
#   status = 200

## Custom Redirects (examples)
# Add to netlify.toml as needed:

# [[redirects]]
#   from = "/old-path"
#   to = "/new-path"
#   status = 301

# [[redirects]]
#   from = "/blog/*"
#   to = "/articles/:splat"
#   status = 301

# [[redirects]]
#   from = "http://your-domain.com/*"
#   to = "https://your-domain.com/:splat"
#   status = 301
#   force = true

## Language Redirects
# [[redirects]]
#   from = "/en/*"
#   to = "/:splat"
#   status = 302
#   conditions = {Language = ["en"]}

## API Redirects
# [[redirects]]
#   from = "/api/*"
#   to = "https://api.quotable.io/:splat"
#   status = 200

## Maintenance Page
# [[redirects]]
#   from = "/*"
#   to = "/maintenance.html"
#   status = 200
#   conditions = {Role = ["admin"]}

## Redirect Testing
# Test redirects using:
# - Netlify dashboard
# - curl commands
# - Browser developer tools
