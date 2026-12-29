# Form Builder AI Assistant

## Availability

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

This is an Orbeon Forms PE feature.

## Overview

The **Form Builder AI Assistant** is an in-page, dockable chat drawer built directly into Form Builder. Form authors can describe what they want to build or change in natural language—such as adding sections and fields, setting up validations, localizing labels, or adjusting layouts—and watch the open form update live on the canvas via **WebMCP**.

Because the assistant operates through the same structured Form Builder tools as [Form Builder MCP](mcp.md), changes integrate cleanly with Form Builder's undo/redo history and form validation rules.

![Form Builder AI Assistant adding a control to a form](images/fb-ai-assistant.webp)

## Using the AI Assistant

1. Open any form in Form Builder (once the AI proxy is enabled by an administrator).
2. Click the **AI Assistant** button at the top of the right tool rail to open the docked chat drawer.
3. Describe the desired change in plain language (for example, *"Add an Emergency Contact section with Full Name, Relationship dropdown, and Phone Number, all required"*).
4. Review the live updates in Form Builder, continue refining in the same conversation (chat history is preserved when closing and reopening the drawer), or use Undo if you want to roll back any step.

## Enabling and configuring the AI proxy

To keep provider API keys off the browser and protect your quota, the Form Builder AI Assistant communicates through a hardened, rate-limited **server-side AI proxy** built into Orbeon Forms.

Configure it in the [Configuration page](../configuration/configuration-ui.md) under **AI Assistant** (recommended, so the provider API key is stored as an [encrypted secret](../configuration/advanced/secrets.md)):

![AI Assistant settings in the Configuration page](../configuration/images/configuration-ui-ai-assistant.webp)

### Configuration properties

All proxy settings live under `oxf.fb.ai.proxy.*` and support any OpenAI-compatible chat completions endpoint:

```xml
<property as="xs:boolean" name="oxf.fb.ai.proxy.enable"                                  value="true"/>
<property as="xs:string"  name="oxf.fb.ai.proxy.endpoint"                                value="https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"/>
<property as="xs:string"  name="oxf.fb.ai.proxy.api-key"                                 value="YOUR_API_KEY"/>
<property as="xs:string"  name="oxf.fb.ai.proxy.model"                                   value="gemini-3.8-flash"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.rate-limit.per-client-per-hour"          value="60"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.rate-limit.global-per-day"               value="1000"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.token-limit.per-client-per-hour"         value="50000"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.token-limit.global-per-day"              value="1000000"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.max-request-bytes"                       value="131072"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.max-messages"                            value="80"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.max-completion-tokens"                   value="2048"/>
<property as="xs:integer" name="oxf.fb.ai.proxy.max-tool-turns"                          value="25"/>
```

Optional Friendly Captcha protection is available for public or demo deployments via:

* `oxf.fb.ai.proxy.friendly-captcha.public-key`
* `oxf.fb.ai.proxy.friendly-captcha.private-key`
* `oxf.fb.ai.proxy.friendly-captcha.max-requests-per-grant` (default: `30`)

### Disabling end-user API key configuration

By default, form authors can open **AI Settings** in the AI Assistant drawer to configure their own API key, model, and OpenAI-compatible endpoint in their browser (which overrides the server-side proxy while set). To prevent end users from supplying their own key—hiding **AI Settings** in the drawer and ensuring all requests go through the server-side proxy—set the following property to `false` (or configure **Allow End-User API Key** in the Configuration page under **AI Assistant**):

```xml
<property as="xs:boolean" name="oxf.fb.ai.allow-user-api-key" value="false"/>
```

The default is `true`.

## Security and safeguards

* **Server-side credentials**: Provider API keys never reach the browser and can be stored encrypted at rest via the Configuration page.
* **Rate and token quotas**: Per-client hourly limits and global daily request/token caps prevent runaway usage.
* **Prompt and tool-turn bounds**: Request payload size, message history length, completion tokens, and maximum tool-call turns per prompt are bounded server-side.
* **Anti-abuse protection**: Built-in hardening against token reuse/fraud and optional Friendly Captcha verification for anonymous/demo environments.

## See also

* [Form Builder MCP](mcp.md)
* [Form Runner AI Assistant](../form-runner/feature/ai-assistant.md)
* [Configuration page](../configuration/configuration-ui.md)
* [Encrypted configuration secrets and root key rotation](../configuration/advanced/secrets.md)
