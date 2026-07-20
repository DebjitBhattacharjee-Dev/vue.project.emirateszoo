import frappe

# Disable Frappe's page cache for this SPA
no_cache = 1
no_sitemap = 1

def get_context(context):
    """
    Auth gate for EPZR One SPA.
    - Guest users are redirected to Frappe login.
    - After login, Frappe redirects back to /epzr-one.
    - Logged-in users get session data injected into context.
    """
    # Redirect unauthenticated users to the Frappe login page
    if frappe.session.user == "Guest":
        redirect_to = frappe.local.request.path or "/epzr-one"
        frappe.local.flags.redirect_location = f"/login?redirect-to={redirect_to}"
        raise frappe.Redirect

    # Provide user metadata to the Jinja template
    context.no_cache = 1
    context.epzr_user = frappe.session.user
    context.epzr_full_name = frappe.utils.get_fullname(frappe.session.user)
    context.epzr_user_roles = frappe.get_roles(frappe.session.user)
    context.epzr_csrf_token = frappe.session.data.get("csrf_token", "")
    context.epzr_site_url = frappe.utils.get_url()
