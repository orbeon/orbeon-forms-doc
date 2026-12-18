# Form Runner MCP

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The **Form Runner MCP server** (`/fr/mcp/runner`) exposes deployed Form Runner forms and form data through the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/), allowing AI agents and automated workflows to discover published forms, search records, and fill out or inspect forms interactively.

Crucially, Form Runner MCP enforces **strict end-user parity**: every interaction runs through the live XForms engine and Form Runner permissions model, so AI agents respect visibility rules, read-only rules, dynamic itemsets, repeat constraints, validation formulas, and enabled buttons just like a human user.

Orbeon Forms provides both:

* A server-side **Form Runner MCP Server** at `/fr/mcp/runner` for external AI clients and automation workflows.
* Browser-side **WebMCP** support inside Form Runner, which also powers the built-in [Form Runner AI Assistant](feature/ai-assistant.md).

## Configuration

Enable Form Runner MCP either in the [Configuration page](../configuration/configuration-ui.md) under **MCP** (recommended, so the token signing password is stored encrypted at rest) or via `properties-local.xml`:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.mcp.runner.enable"
    value="true"/>
<property
    as="xs:boolean"
    name="oxf.fr.mcp.runner.token.enable"
    value="true"/>
<property
    as="xs:integer"
    name="oxf.fr.mcp.token.validity"
    value="10080"/>
<property
    as="xs:string"
    name="oxf.fr.mcp.token.password"
    value="YOUR_STRONG_SECRET"/>
```

![MCP settings in the Configuration page](../configuration/images/configuration-ui-mcp.webp)

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `oxf.fr.mcp.runner.enable` | `xs:boolean` | `false` | Enables the `/fr/mcp/runner` MCP server endpoint. |
| `oxf.fr.mcp.runner.token.enable` | `xs:boolean` | `true` | Requires signed bearer token authentication for Form Runner MCP. |
| `oxf.fr.mcp.token.validity` | `xs:integer` | `10080` | Shared MCP token validity duration in minutes across Form Builder MCP and Form Runner MCP (default: 1 week). |
| `oxf.fr.mcp.token.password` | `xs:string` | `""` | Shared secret used to sign and verify MCP tokens across Form Builder MCP and Form Runner MCP. Managed as an encrypted secret in the Configuration page. Changing it revokes previously issued tokens. |

## Available tools

Form Runner MCP provides tools covering form discovery, data management, and interactive form sessions:

### Form discovery and data management

| Tool | Purpose |
| --- | --- |
| `form_list` | List published forms accessible to the authenticated user. |
| `data_search` | Search persisted form data records with pagination, sorting, and field filters. |
| `data_delete` | Delete a form data record (subject to form permissions). |
| `data_batch_create` | Batch-create multiple form data records in a single call. |

### Interactive form sessions

| Tool | Purpose |
| --- | --- |
| `data_new` | Open a new interactive form session for an application and form. |
| `data_edit` | Open an existing form data record in edit mode. |
| `data_view` | Open an existing form data record in read-only view mode. |
| `data_get` | Inspect the current form structure, control labels, choices, values, validity, and enabled buttons. |
| `data_update` | Update one or more control values in the active session (re-evaluating calculations, visibility, and validations). |
| `repeat_insert` / `repeat_remove` / `repeat_move` | Add, delete, or reorder iterations in repeated grids and repeated sections. |
| `generate_file_token` / `control_attach_file` / `control_download_attachment` | Upload files to attachment controls or download existing attachments safely via short-lived tokens. |
| `data_validate` | Run validation and inspect any errors, warnings, or informational alerts. |
| `data_save` | Persist the current form data (respecting configured save permissions and workflows). |
| `data_render` | Render the current form data in output formats such as PDF. |
| `data_close` | Close the interactive form session and release server resources. |

## Connecting an MCP client

Point your MCP client to `<your-orbeon-url>/fr/mcp/runner` using HTTP Streamable transport and pass your bearer token in the `Authorization: Bearer <YOUR_TOKEN>` header, following the same client configuration pattern documented on the [Form Builder MCP](../form-builder/mcp.md) page.

## Security and permissions

* **Permissions enforcement**: Every tool call runs under the identity and roles encoded in the token (or container/header authentication) and respects the form's [access control rules](access-control/deployed-forms.md).
* **No bypass of form logic**: Hidden or read-only controls cannot be modified via `data_update`, and selection controls only accept valid choices from their current itemsets.
* **Encrypted token password**: Manage `oxf.fr.mcp.token.password` in the Configuration page so it is encrypted at rest under the root key; see [Encrypted configuration secrets](../configuration/advanced/secrets.md).

## See also

* [Form Runner AI Assistant](feature/ai-assistant.md)
* [Form Builder MCP](../form-builder/mcp.md)
* [Configuration page](../configuration/configuration-ui.md)
* [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md)
