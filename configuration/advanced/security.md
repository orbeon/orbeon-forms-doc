# Security configuration
  
## Rationale

Orbeon Forms is used by health care, financial companies, government entities, and other organizations for which security is paramount. So we take security very seriously and believe Orbeon Forms provides a solid foundation in terms of security. What follows goes through common attacks and what Orbeon Forms is doing to counter those attacks.  

## Type of security flaws

### Buffer overflows

Until recently, the most publicly reported security flaws were [buffer overflows][1]. The server-side code in Orbeon Forms is entirely written in Java and Scala, languages which perform bounds checking and other measures to shield programs from similar issues.

### Cross site scripting

Cross-site scripting ([XSS][2]) attacks come from the application taking some users' input, through form elements, request parameters, or otherwise, and displaying it on the page without proper escaping, thus allowing a malicious user to inject code into the page. To prevent this, Orbeon Forms:  

* always encodes content provided by the user
* the content is stored in a safe container: XML
* uses standard XML parsers and serializers (which do proper escaping)  to read/write the data   
* when users can enter rich content (HTML), Orbeon Forms automatically performs [HTML cleanup][3] on the data provided by users even before it reaches your application, so only HTML known to be safe is kept
* control values sent to the server are never inserted literally into queries

### HTML sanitization

[\[SINCE Orbeon Forms 2024.1.1\]](/release-notes/orbeon-forms-2024.1.1.md)

Form Builder automatically sanitizes HTML content entered by form authors, including HTML labels, hints, and help messages. This helps security by preventing a malicious or inattentive form author from injecting script elements into a form, for example.  

In addition, all Orbeon Forms HTML output goes through HTML sanitization as well. This also covers cases where HTML might be produced dynamically, for example using formulas.

### Allowed XPath functions in user forms

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

User forms created with Form Builder can contain formulas and XPath expressions for calculations, validations, visibility, initial values, and actions. To prevent form authors from accessing sensitive server resources, Orbeon Forms enforces a strict list of allowed XPath functions.

Form Builder catches disallowed functions during editing, and Form Runner enforces the restriction at compile time and runtime. Administrators can selectively allow specific functions for individual forms when needed.

For more details, see:

* [Allowed XPath functions in Form Runner formulas](../properties/form-runner-allowed-functions.md)
* [XForms allowed functions configuration](../properties/xforms.md#allowed-xpath-functions)

### Allowed internal service paths in user forms

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

User forms can invoke HTTP services, dynamic dropdown endpoints, external instances, and process `send()` actions. Because requests targeting the same Orbeon Forms server are executed internally with server-side trust, Form Runner restricts which internal paths user forms are permitted to call and blocks non-HTTP URI schemes (such as `oxf:` and `file:`).

By default, only custom services under `/fr/service/custom/**` (excluding Form Builder and custom CRUD persistence endpoints) are allowed; internal persistence providers, persistence proxy endpoints, and administrative services are denied unless explicitly allowlisted per form in `properties-local.xml`. Custom `Orbeon-*` headers on internal calls from user forms are also stripped automatically.

For more details, see:

* [Allowed internal service paths](../properties/form-runner-allowed-internal-paths.md)
* [XForms allowed internal service paths configuration](../properties/xforms.md#allowed-internal-service-paths)

### Allowed external HTTP service URLs in user forms

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Because server-side HTTP calls from user forms originate from the Orbeon Forms server, unrestricted external URLs could otherwise be abused for Server-Side Request Forgery (SSRF) or unauthorized data exfiltration. By default, Form Runner denies external `http://` and `https://` service calls from user forms unless the target URL matches an administrator-configured allowlist (`oxf.fr.service.http.allowed-urls.*.*`, configurable in the Configuration page or `properties-local.xml`).

In addition, outbound connections, DNS resolutions, and HTTP `30x` redirects from user forms are blocked from reaching non-public IP addresses (loopback, link-local and cloud metadata services such as `169.254.169.254`, private RFC 1918 / IPv6 ULA networks, and Carrier-Grade NAT) unless explicitly permitted for a scope via the boot-only `oxf.fr.service.http.allow-private-ips.*.*` property in `properties-local.xml`.

For more details, see:

* [Allowed external HTTP service URLs](../properties/form-runner-allowed-external-urls.md)
* [XForms allowed external HTTP service URLs configuration](../properties/xforms.md#allowed-external-http-service-urls)

### Allowed processes in user forms

[\[SINCE Orbeon Forms 2026.1\]](/release-notes/orbeon-forms-2026.1.md)

To prevent form definitions from invoking arbitrary administrator-defined or internal processes, Orbeon Forms enforces an allow-list of property-defined processes callable from form actions (`<fr:process-call>`), restricted `fr:run-process-by-name()` calls, and sub-processes invoked by form-defined processes.

Form Builder filters the process pickers in the Actions Editor and Process Editor and validates process calls against this policy, while Form Runner enforces it at runtime.

For more details, see [Allowed processes callable from forms](../properties/form-runner-allowed-processes.md).

### Authentication and cookie security

Orbeon Forms doesn't handle aspects of the infrastructure that can be handled in a better, more versatile, and more secure way by your application server. For instance, Orbeon Forms doesn't do user authentication itself, but relies on your application server. In a similar manner, it doesn't keep track of users' sessions, but leaves that to the application server, which, say, you could set up to tie cookies to IP addresses to prevent cookie stealing.

### Request and session hardening

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

Orbeon Forms enforces several additional request and session protections out of the box:

* **Maximum Ajax request body size**: Ajax requests to `/xforms-server` are capped at 10 MB by default (`413 Request Entity Too Large` when exceeded), configurable via [`oxf.xforms.ajax.max-request-size`](../properties/xforms.md#maximum-request-size).
* **Early rejection of unknown Detail modes**: Requests to unrecognized mode names under `/fr/<app>/<form>/<mode>` return `404 Not Found` immediately before reading the form or creating an XForms document (only built-in modes and modes declared in `oxf.fr.detail.custom-modes.*.*` are accepted).
* **Stateless service calls**: Service endpoints under `/fr/service/...` remain stateless by default; preserving a form session with `fr-keep-form-session=true` requires a valid internal `Orbeon-Token` header (see [Run form in the background API](../../form-runner/api/other/run-form-background.md#session-handling)).
* **Absolute authorizer URLs**: The `oxf:page-flow` `authorizer` property strictly requires an absolute URL with a scheme; relative or scheme-less paths are rejected with `403 Forbidden` (see [Authorization service](../../xml-platform/controller/authorization-of-pages-and-services.md#authorization-service)).
* **Java embedding session isolation**: Proxied browser requests in the Java Embedding API cannot create or overwrite the remote Form Runner session and automatically strip spoofed `Orbeon-*` credential headers (see [Session isolation and credential headers](../../form-runner/link-embed/java-api.md#session-isolation-and-credential-headers)).
* **Disabled Configuration Summary page**: `/fr/orbeon/configuration/summary` unconditionally returns `404 Not Found` (see [Access control for built-in and admin pages](../../form-runner/access-control/pages.md#configuration-page)).

### Modification of the internal state

#### Rationale

Your XForms manipulates a number of XML documents called _instances_ in XForms. You capture the data users enter in instances, but also use instances to store the internal state of your XForms pages. Some XForms implementations expose those instances to the client (the browser, a plug-in running in the browser, or JavaScript running in the browser). When this happens, malicious users can access and modify your application internal state, potentially leading to security flaws.  

#### Direct access to XForms instance data

XForms state is kept on the server, so it is just not exposed to users. Only the values that are displayed to users are sent to the browsers, and only values the user is authorized to change will be taken into account when received from the browser.

_NOTE: There is a deprecated option to keep state on the client. In this case, it is encrypted with a password you set. The password doesn't leave the server, and even if the encrypted value is visible to the client, it cannot be decrypted by users and can only be decrypted on the server with a valid key._

#### Indirect access to XForms instance data via the Fetch API

The Orbeon Forms XForms engine typically interacts with the client using Fetch API requests (also known as XHR or Ajax requests) sent from the client browser. These requests are protected as follows:

* Fetch requests are only allowed to modify controls, not XML data directly.
* Fetch requests are only allowed to modify visible, read-write controls.
* Each page has a unique UUID generated each time the page is produced. The page has a finite lifetime, typically expiring with the user's session. Once the session has expired, any attempt to use that UUID fails.
* Each Fetch request has a unique sequence number. The server rejects incorrect sequence numbers. This prevents simply replaying incoming requests.
* Only requests via `POST` can have a side-effect on Orbeon Forms internal state. This excludes attacks via simply loading a URL via an image or a link.

### Cross site request forgery

Cross-site request forgery is often abbreviated CSRF or XSRF. We'll use CSRF here. There are two ways to think about CSRF:

1. The first is the risk of using Orbeon to launch CSRF attacks on another site. This would require users to be able to inject content into an Orbeon Forms page. Orbeon takes steps to prevent this, as covered in the documentation above.
2. The second is the risk of another site tricking Orbeon Forms into performing an action the user didn't want. In this scenario, the malicious site would make the browser do a form POST to the Orbeon Forms server. Two things prevent this:
    - When Orbeon Forms creates a page, it generates a random unique UUID for that page. Any request from that page needs this UUID. An attacker would need to know that UUID to pull off a CSRF attack.
    - For extra protection, you can configure your application server to create cookies with `SameSite=Strict` or `SameSite=Lax` ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value)). With Tomcat, you can do this by adding `<CookieProcessor sameSiteCookies="strict"/>` inside the `<Context>` you use for Orbeon Forms.

### Communication with services

XForms pages communicate with the "outside world", say to load data initially shown in your page or to save data entered by users, by calling _services_. Services are usually HTTP services, such as REST or web services. These services typically implement your application backend logic: they provide data to your form and receive data from your form. With some XForms implementations, the calls to those services are made from the browser. This can potentially pose a significant security risk: it means you can't keep those services behind your firewall, and that the user can doctor the data sent to the services.

With Orbeon Forms, calls to services are made from the Orbeon Forms server. You can keep the services running behind your firewall, and users won't be able to doctor the data sent to the services, or even see what that data is. Starting with [Orbeon Forms 2026.1](../../release-notes/orbeon-forms-2026.1.md), external service URLs in user forms must also be explicitly allowlisted (see [Allowed external HTTP service URLs](../properties/form-runner-allowed-external-urls.md)).

### Constraints on selection controls

Forms often constrain the values that can be entered by users with drop-downs, lists, radio buttons, or checkboxes. Say users need to rate a service and you provide radio buttons they can select to choose a grade from 1 to 5. The values for the radio buttons will be 1, 2, 3, 4, and 5. In most web applications, users can easily doctor the value they send back to the server, and send, say 100. If you don't perform in your server-side code an additional check on the value received from the browser, you will take the 100 at face value, and users will be able to game an average of all the ratings you later compute based on that value.

With Orbeon Forms, the values you choose to use to represent the different items in drop-downs, lists, radio buttons, and checkboxes are encoded (either encrypted or represented as an opaque number) before they are sent to the browser. So not only they can't be doctored by users, but they won't even be sent to the browser, and you don't incur the risk of malicious users injecting an out-of-range value.

When the option of not encoding such values is chosen, the server still checks that the incoming value is allowed and rejects it if that is not the case. 

[1]: https://en.wikipedia.org/wiki/Buffer_overflow
[2]: https://en.wikipedia.org/wiki/Cross-site_scripting
[3]: /xforms/controls/textarea.md#html-cleanup
[4]: https://en.wikipedia.org/wiki/Cross-site_request_forgery

## See also 

- [Security checklist](security-checklist.md)
- [Content-Security-Policy header](content-security-policy.md)
- [FIPS 140-3 compliance](fips.md)
- [Encrypted configuration secrets and root key rotation](secrets.md)
