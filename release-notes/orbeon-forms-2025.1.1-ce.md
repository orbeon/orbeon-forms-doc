# Orbeon Forms 2025.1.1 CE

**Wednesday, December 2, 2026**

Today we released Orbeon Forms 2025.1.1 CE! This Community Edition maintenance release primarily contains security updates, along with select bug-fixes and third-party library upgrades, and is recommended for all users of:

* [Orbeon Forms 2025.1 CE](orbeon-forms-2025.1.md)

_NOTE: This is a Community Edition (CE) security release built from the `2025.1-ce` branch. It does not include the PE-only features and non-security enhancements from [Orbeon Forms 2025.1.1 PE](orbeon-forms-2025.1.1.md), [2025.1.2 PE](orbeon-forms-2025.1.2.md), or [2025.1.3 PE](orbeon-forms-2025.1.3.md). Orbeon Forms PE users should upgrade to [Orbeon Forms 2025.1.3 PE](orbeon-forms-2025.1.3.md) instead._

## Security updates

**This release includes important security updates. We strongly recommend that all [Orbeon Forms 2025.1 CE](orbeon-forms-2025.1.md) users upgrade to Orbeon Forms 2025.1.1 CE as soon as possible.** See the [Compatibility and upgrade notes](#compatibility-and-upgrade-notes) and the full list of fixes under [Issues addressed](#issues-addressed) below.

## Compatibility and upgrade notes

### Cookie forwarding and session cookie name

In previous versions, Orbeon Forms assumed by convention that the first cookie listed in the `oxf.http.forward-cookies` property was the session cookie name. If that cookie was not found in the incoming request or did not match the session, Orbeon Forms synthesized a cookie using the session ID. This could inadvertently overwrite a custom cookie's value with the session ID.

Starting with this release:

* The session cookie name is no longer determined by the position of cookies in `oxf.http.forward-cookies`.
* A new property, `oxf.http.forward-cookies.session-cookie-name`, explicitly defines the session cookie name (defaulting to `JSESSIONID`).
* Non-session cookies listed in `oxf.http.forward-cookies` are always forwarded with their incoming values and will never have a session ID synthesized for them.
* Incoming cookies are parsed directly from the incoming `Cookie` header, ensuring custom cookies (such as JWT tokens) and container routing suffixes are preserved.

**Backward incompatibility:** If your application server uses a custom session cookie name other than `JSESSIONID` and you previously relied on placing it first in `oxf.http.forward-cookies`, you must now explicitly configure `oxf.http.forward-cookies.session-cookie-name`:

```xml
<property
    as="xs:string"
    name="oxf.http.forward-cookies.session-cookie-name"
    value="MYSESSIONID"/>
```

For more details, see [Cookies forwarding](../configuration/properties/properties-general-http-client.md#cookies-forwarding).

### Authorizer URL must be absolute

In previous versions, the `authorizer` property of the `oxf:page-flow` processor accepted an absolute path (such as `/orbeon-auth`), which was resolved relative to the current host.

Starting with this release, the authorizer property strictly requires an absolute URL with a scheme (e.g. `http://localhost:8080/orbeon-auth`). If the property contains a relative or scheme-less path, Orbeon Forms will log an error and deny access ([\#7957](https://github.com/orbeon/orbeon-forms/issues/7957)).

### File upload media type detection based on file extension

When uploading files, Orbeon Forms now determines the MIME type primarily based on the file extension rather than relying on the client-provided `Content-Type` header sent by the browser ([\#7698](https://github.com/orbeon/orbeon-forms/issues/7698)).

### Maximum Ajax request body size

Starting with this release, Orbeon Forms limits the maximum size of Ajax request bodies sent to `/xforms-server` to 10 MB by default via the `oxf.xforms.ajax.max-request-size` property ([\#7974](https://github.com/orbeon/orbeon-forms/issues/7974)). See [Maximum request size](../configuration/properties/xforms.md#maximum-request-size) for details.

## Issues addressed

In this release, we have addressed the following issues:

* Security
    * Disallow `xxforms-upload-store` as an untrusted client event ([\#7975](https://github.com/orbeon/orbeon-forms/issues/7975))
    * Email: stricter validation of attachment URLs, including support for `data:` URLs and `base64Binary` controls ([\#7970](https://github.com/orbeon/orbeon-forms/issues/7970))
    * Email: normalize line breaks in header values ([\#7969](https://github.com/orbeon/orbeon-forms/issues/7969))
    * Email: escape non-HTML values in HTML templates ([\#7971](https://github.com/orbeon/orbeon-forms/issues/7971))
    * Port fix for CVE-2022-23437 in Apache Xerces ([\#7972](https://github.com/orbeon/orbeon-forms/issues/7972))
    * Enhanced protocol filtering on `xf:output` ([\#7952](https://github.com/orbeon/orbeon-forms/issues/7952))
    * Restrict serving some assets ([\#7923](https://github.com/orbeon/orbeon-forms/issues/7923))
    * Improve sanitation of HTML attributes ([\#7930](https://github.com/orbeon/orbeon-forms/issues/7930))
    * Filter sensitive properties sent to the client / JS environment ([\#7931](https://github.com/orbeon/orbeon-forms/issues/7931))
    * Allow `fr:component-param-value()` to read sensitive properties from inner scope (reCAPTCHA / Friendly Captcha private key) ([\#8069](https://github.com/orbeon/orbeon-forms/issues/8069))
    * Require absolute URL to the authorizer ([\#7957](https://github.com/orbeon/orbeon-forms/issues/7957))
    * Match service base URL at start of URL only, send token to internal requests only ([\#7944](https://github.com/orbeon/orbeon-forms/issues/7944))
    * Check user is authorized on form publish ([\#7990](https://github.com/orbeon/orbeon-forms/issues/7990))
    * Form Builder `/new` to return 403 on load if user is not authorized ([\#7997](https://github.com/orbeon/orbeon-forms/issues/7997))
    * Only the host app can establish the Form Runner session in embedding ([\#7948](https://github.com/orbeon/orbeon-forms/issues/7948))
    * Limit Ajax request body size ([\#7974](https://github.com/orbeon/orbeon-forms/issues/7974))
    * Reject requests for unknown modes early ([\#8111](https://github.com/orbeon/orbeon-forms/issues/8111))
    * Cookie incorrectly forwarded to the persistence layer ([\#7066](https://github.com/orbeon/orbeon-forms/issues/7066))
    * Form Runner service calls: enforce stateless request handling and prevent `Set-Cookie` ([\#7929](https://github.com/orbeon/orbeon-forms/issues/7929))
    * Upload/attachments: consider using file extension as source of truth ([\#7698](https://github.com/orbeon/orbeon-forms/issues/7698))
    * Third-party library updates (including Apache Xerces, Apache PDFBox, Bouncy Castle, Tink, Jackson, Apache Commons Codec, Log4j, SLF4J, AWS SDK, Netty, SQLite JDBC, and WildFly Elytron)
* Form Builder
    * Keyboard shortcuts work erratically ([\#7954](https://github.com/orbeon/orbeon-forms/issues/7954))
* Form Runner
    * Avoid session creation during service calls ([\#8008](https://github.com/orbeon/orbeon-forms/issues/8008))
    * Publish API produces a session error, and stateless session handling in other Form Runner services ([\#8083](https://github.com/orbeon/orbeon-forms/issues/8083))
    * Share token validity might not survive restarts ([\#7727](https://github.com/orbeon/orbeon-forms/issues/7727))
    * Property to disable warning the user when data is unsafe is not honored anymore ([\#7736](https://github.com/orbeon/orbeon-forms/issues/7736))
    * Dark mode enhancements ([\#7407](https://github.com/orbeon/orbeon-forms/issues/7407))
* XForms Engine
    * Check file size and mediatype constraints ([\#7522](https://github.com/orbeon/orbeon-forms/issues/7522))
    * Use native crypto and weak reference JS implementations ([\#7665](https://github.com/orbeon/orbeon-forms/issues/7665))
    * Don't include `infinispan-jcache` in build ([\#7465](https://github.com/orbeon/orbeon-forms/issues/7465))

You can download the latest version of Orbeon Forms from the [downloads](https://www.orbeon.com/download) page.

Don't forget to [grab a trial license](https://prod.orbeon.com/prod/fr/orbeon/register/new) for the PE version.

Please send feedback via [Twitter](https://twitter.com/orbeon), [Bluesky](https://bsky.app/profile/orbeon.bsky.social), or the [forum](https://groups.google.com/g/orbeon).

We hope you enjoy this release!
