# Form Runner AI Assistant

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The **Form Runner AI Assistant** adds an optional in-page chat drawer to Form Runner Detail pages, helping end users understand, navigate, and fill out complex forms conversationally. Powered by browser **WebMCP**, the assistant can read the live form state, explain fields, jump to sections, and enter values—while strictly respecting all form visibility, read-only, itemset, and validation rules.

![Form Runner AI Assistant filling out a live form](../images/fr-ai-assistant.webp)

The assistant is automatically excluded from read-only view and automatic PDF rendering.

## Enabling and configuring the AI Assistant

Like the [Form Builder AI Assistant](../../form-builder/ai-assistant.md), the Form Runner AI Assistant routes model calls through a hardened, rate-limited server-side AI proxy so provider credentials stay on the server.

Configure it in the [Configuration page](../../configuration/configuration-ui.md) under **AI Assistant**, or via `properties-local.xml`:

```xml
<property as="xs:boolean" name="oxf.fr.ai.proxy.enable"                                  value="true"/>
<property as="xs:string"  name="oxf.fr.ai.proxy.endpoint"                                value="https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"/>
<property as="xs:string"  name="oxf.fr.ai.proxy.api-key"                                 value="YOUR_API_KEY"/>
<property as="xs:string"  name="oxf.fr.ai.proxy.model"                                   value="gemini-3.8-flash"/>
```

### Controlling availability per form

Once `oxf.fr.ai.proxy.enable` is `true`, you can enable or disable the assistant drawer globally or for specific applications and forms using the wildcard property:

```xml
<property
    as="xs:boolean"
    name="oxf.fr.detail.ai.enable.*.*"
    value="true"/>
```

For example, to enable it only for a specific application:

```xml
<property as="xs:boolean" name="oxf.fr.detail.ai.enable.*.*"      value="false"/>
<property as="xs:boolean" name="oxf.fr.detail.ai.enable.acme.*"   value="true"/>
```

### Disabling end-user API key configuration

By default, end users can open **AI Settings** in the AI Assistant drawer to configure their own API key, model, and OpenAI-compatible endpoint in their browser (which overrides the server-side proxy while set). To prevent end users from supplying their own key—hiding **AI Settings** in the drawer and ensuring all requests go through the server-side proxy—set the following property to `false` (or configure **Allow End-User API Key** in the Configuration page under **AI Assistant**):

```xml
<property as="xs:boolean" name="oxf.fr.ai.allow-user-api-key" value="false"/>
```

The default is `true`.

### Rate limits and safeguards

The proxy supports the same rate limits, token limits, payload bounds, tool-turn caps, and optional Friendly Captcha grants as the Form Builder proxy under `oxf.fr.ai.proxy.*`:

| Property | Default | Description |
| --- | --- | --- |
| `oxf.fr.ai.proxy.rate-limit.per-client-per-hour` | `60` | Maximum requests per client per hour. |
| `oxf.fr.ai.proxy.rate-limit.global-per-day` | `1000` | Maximum total requests per day across all clients. |
| `oxf.fr.ai.proxy.token-limit.per-client-per-hour` | `50000` | Maximum tokens per client per hour. |
| `oxf.fr.ai.proxy.token-limit.global-per-day` | `1000000` | Maximum total tokens per day. |
| `oxf.fr.ai.proxy.max-request-bytes` | `131072` | Maximum request payload size in bytes. |
| `oxf.fr.ai.proxy.max-messages` | `80` | Maximum messages per conversation payload. |
| `oxf.fr.ai.proxy.max-completion-tokens` | `2048` | Maximum tokens per model completion. |
| `oxf.fr.ai.proxy.max-tool-turns` | `25` | Maximum tool-call turns per user turn. |
| `oxf.fr.ai.proxy.friendly-captcha.*` | `""` / `30` | Optional Friendly Captcha public key, encrypted private key, and max requests per grant. |

## See also

* [Form Runner MCP](../mcp.md)
* [Form Builder AI Assistant](../../form-builder/ai-assistant.md)
* [Configuration page](../../configuration/configuration-ui.md)
* [Encrypted configuration secrets and root key rotation](../../configuration/advanced/secrets.md)
