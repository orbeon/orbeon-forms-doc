# Access control for editing forms

## Form Builder permissions

Specific Form Builder permissions are configured with `WEB-INF/resources/config/form-builder-permissions.xml`.

If you'd like to have multiple classes of Form Builder users where some can edit, say, forms in the `hr` app, while others can edit forms in the `sales` app, then you'll want to set up the `form-builder-permissions.xml`.

_NOTE: The file used to be called `form-runner-roles.xml`._

In this file you map role names to applications and forms. For instance, the following tells Orbeon Forms that only users with the role `hr-form-editor` can edit or create forms in the `hr` app, and only users with the role `sales-form-editor` can edit or create forms in the `sales` app. As you can infer from the syntax, you could be even more specific and only give access to users with a given role to a _specific_ form in a _specific_ app.

```xml
<roles>
  <role name="hr-form-editor"    app="hr" form="*"/>
  <role name="sales-form-editor" app="sales" form="*"/>
</roles>
```

_NOTE: Each `<role>` element refers to a single role name. It is **not** possible to place multiple space-separated roles in the `name` attribute._

Orbeon Forms can infer the roles for the current user either based on information it gets from the container or from an HTTP header. Those two cases are detailed in the following two sections. Once you've defined your `form-builder-permissions.xml` and done the appropriate setup for container-driven or header-driven roles, as described below:

1. The Form Builder Summary page will only show the forms users have access to.
2. When they create a new form, if users don't have the right to create a form in any app, instead of seeing a text field where they can enter the application name, they will see a drop-down listing the possible applications, as shown in the following screenshot:

![New Form App Dropdown](../../form-builder/images/fb-new-form-app-dropdown.webp)

_NOTE: When restricting a role to a specific `form` name (instead of `form="*"`), the Form Builder Summary page, Edit/View modes, publishing, and Form Builder MCP all enforce both `app` and `form`. When creating a new form (`/fr/orbeon/builder/new`), Form Builder constrains the application choice and pre-fills the allowed form name, while the form name input in the Form Settings dialog remains editable; however, saving a draft under an unauthorized form name prevents the user from publishing it, seeing it on the Summary page, or reopening it. See [Filtering by app and form name](pages.md#filtering-by-app-and-form-name) for the full page-by-page breakdown._

## Forms Admin and other administrative pages

\[SINCE Orbeon Forms 4.3]

`form-builder-permissions.xml` also determines app/form scope on the [Forms Admin page](../feature/forms-admin-page.md) (`/fr/admin`, formerly part of the Home page).

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md) Each administrative and operational page has its own orthogonal role property:

* `oxf.fr.forms-admin.roles` gates access to `/fr/admin` when set (while still filtering visible applications and forms through `form-builder-permissions.xml` when `<role>` entries exist); when `oxf.fr.forms-admin.roles` is blank, `/fr/admin` uses `form-builder-permissions.xml` alone as in 2025.1.
* **Configuration** (`/fr/orbeon/configuration`), **System Console** (`/fr/console`), and **Analytics** (`/fr/analytics` and `/fr/<app>/<form>/analytics`) do **not** use `form-builder-permissions.xml` and are controlled exclusively via `oxf.fr.configuration.roles`, `oxf.fr.console.roles`, and `oxf.fr.analytics.roles.*.*`, respectively. For a complete overview, see [Access control for built-in and admin pages](pages.md).

In general, when `oxf.fr.forms-admin.roles` is not set, `form-builder-permissions.xml` behaves as follows:

*   by default no `<role>` elements are present

    * for the Form Builder Summary and New pages, this is equivalent to:

    ```xml
    <role name="*" app="*" form="*">
    ```
* for the Form Runner Home page
  * no `<role>` elements
    * user cannot unpublish/publish any forms
    * user cannot see unavailable forms
  * with `<role name="*" app="*" form="*">`:
    * user can unpublish/publish any forms
    * user sees unavailable forms

This logic ensures:

* that Form Builder is usable out-of-the-box even without setting Form Builder permissions
* that the Form Runner Home page, which can by default be accessed by any user unless it is explicitly protected, does not inadvertently provide access to administrative functions

## Path-based permissions

The paths used by Form Builder look as follows:

| Path                                 | Description                   |
| ------------------------------------ | ----------------------------- |
| `/orbeon/fr/orbeon/builder/new`      | Create a new form             |
| `/orbeon/fr/orbeon/builder/edit/$id` | Edit a form with the given id |
| `/orbeon/fr/orbeon/builder/view/$id` | Review a form without editing |
| `/orbeon/fr/orbeon/builder/summary`  | View all the editable forms   |

Path-based access restrictions can also be implemented to fully or partially protect Form Builder access.

Orbeon Forms does not specifically provide a mechanism to protect access based on paths, but your container or web server might.

## See also

* [Set up users for access control](users.md) - How to set up Orbeon Forms so that users and roles are provided.
* [Login & Logout](login-logout.md) - Optional user menu for providing links to login and logout functions.
* [Access control for built-in and admin pages](pages.md) - How to secure the Landing, Published Forms, Forms Admin, Configuration, System Console, and Analytics pages.
* [Access control for deployed forms](deployed-forms.md) - How to control access to deployed forms.
* [Form fields](form-fields.md) - How to control access to specific form fields based on the user's roles.
* Access control for editing forms - How to control access to Form Builder.
  * [Owner and group member permissions](owner-group.md) - Access based on ownership and groups.
  * [Organization-based permissions](organization.md) – Access based on organizational structure.
  * [Token-based permissions](tokens.md) - Token-based permissions
* [Scenarios](scenarios.md)
