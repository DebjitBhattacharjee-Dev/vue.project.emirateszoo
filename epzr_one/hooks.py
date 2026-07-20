from . import __version__ as app_version

app_name = "epzr_one"
app_title = "EPZR One"
app_publisher = "Emirates Park Zoo & Resort Group"
app_description = "Unified Digital Experience Layer — One Park. One Team. One Platform."
app_email = "it@emiratesparkzoo.com"
app_license = "Proprietary"

# ------------------------------------------------------------------
# Website Route Rules
# Allows /epzr-one/any-subpath to keep serving the SPA (Vue Router)
# ------------------------------------------------------------------
website_route_rules = [
    {"from_route": "/epzr-one/<path:app_path>", "to_route": "epzr-one"},
]

# ------------------------------------------------------------------
# Include app-level CSS/JS on Frappe Desk (optional desk widget)
# ------------------------------------------------------------------
# app_include_css = []
# app_include_js = []

# ------------------------------------------------------------------
# Home page redirect — visiting /epzr-one shows the SPA
# ------------------------------------------------------------------
home_page = "epzr-one"
