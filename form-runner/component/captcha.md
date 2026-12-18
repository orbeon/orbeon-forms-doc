# Captcha component

## Introduction

If you are creating a public form, you might want to add a [captcha](https://en.wikipedia.org/wiki/CAPTCHA) to avoid spam. You can do so by enabling the Orbeon Forms _captcha_ feature. Under this umbrella, Orbeon Forms supports several captcha implementations.

## Which captcha is right for you

[reCAPTCHA](https://en.wikipedia.org/wiki/ReCAPTCHA) is almost a de facto standard on the web: more than a hundred million reCAPTCHA challenges are solved every day, it is used by a large number of mainstream sites, and it is constantly updated, providing a high level of security. This service is owned by Google.

Because of the high level of safety provided by reCAPTCHA, we recommend you use it, unless doing so isn't possible in your situation. Maybe, for instance, you don't want the server on which Orbeon Forms runs to connect to any external service, which the reCAPTCHA component does to verify the answer provided. If you can't use reCAPTCHA, Orbeon Forms provides an on-premise component which runs entirely within Orbeon Forms, without the need to connect to any external server.

[\[SINCE Orbeon Forms 2023.1.4\]](../../release-notes/orbeon-forms-2023.1.4.md)

Using [Friendly Captcha](https://friendlycaptcha.com/) is another solid option. Friendly Captcha is an alternative to Google's reCAPTCHA and, in their own words, "GDPR-Compliant Bot Protection".

## Enabling and choosing a component

[\[SINCE Orbeon Forms 2026.1\]](../../release-notes/orbeon-forms-2026.1.md)

In Orbeon Forms PE, you can select a captcha component and configure its settings and encrypted private keys directly in the Configuration UI (`/fr/orbeon/configuration`, under **Detail Page → Captcha**; see [Secrets](../../configuration/advanced/secrets.md)).

You can also enable a captcha in `properties-local.xml`. For example:

[\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.component.*.*"
    value="fr:recaptcha"
    xmlns:fr="http://orbeon.org/oxf/xml/form-runner"/>
```

[\[UNTIL Orbeon Forms 2019.2\]](../../release-notes/orbeon-forms-2019.2.md)

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.*.*"
    value="reCAPTCHA"/>
```

The property name changed in [Orbeon Forms 2020.1](../../release-notes/orbeon-forms-2020.1.md) with the introduction of additional captcha-related properties (see below). The old property name, without the `component` part, is still supported, but deprecated. Allowed values are:

* Blank or empty string: no captcha is added to your form (default).
* `fr:recaptcha`:
  * Enables [reCAPTCHA](https://en.wikipedia.org/wiki/ReCAPTCHA).
  * The deprecated token `reCAPTCHA` is still accepted for backward compatibility.
* `fr:friendly-captcha`:
  * [\[SINCE Orbeon Forms 2023.1.4\]](../../release-notes/orbeon-forms-2023.1.4.md)
  * Enables [Friendly Captcha](https://friendlycaptcha.com/).
* `fr:on-premise-captcha`:
  * [\[SINCE Orbeon Forms 2023.1.1\]](../../release-notes/orbeon-forms-2023.1.1.md)
  * Enables the built-in [Kaptcha](https://github.com/youkol/kaptcha) implementation.
  * The deprecated tokens `OnPremiseCaptcha` and `SimpleCaptcha` are still accepted for backward compatibility ([\[UNTIL Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md), `SimpleCaptcha` used the SimpleCaptcha implementation).
* Qualified name of a custom XBL component that implements a captcha:
  * \[SINCE Orbeon Forms 2017.2]
  * Example: `acme:custom-captcha`

When using a qualified component name, make sure the corresponding namespace prefix is declared in `properties-local.xml`: `xmlns:fr="http://orbeon.org/oxf/xml/form-runner"` for the built-in `fr:*` components (present by default on `<properties>`), or your custom namespace (e.g. `xmlns:acme="http://acme.org/"`).

If using reCAPTCHA or Friendly Captcha, you also need to configure public and private keys, as described below.

## Captcha implementations

### reCAPTCHA

#### Supported versions

Orbeon Forms supports reCAPTCHA v2 since Orbeon Forms 2018.1 and 2017.2.2, and reCAPTCHA v3 since [Orbeon Forms 2024.1](../../release-notes/orbeon-forms-2024.1.md). Google [stopped supporting reCAPTCHA v1](https://developers.google.com/recaptcha/docs/faq#what-happens-to-recaptcha-v1) used by earlier versions of Orbeon Forms after March 31, 2018. Hence, if you're using reCAPTCHA on an older version of Orbeon Forms, you'll want to upgrade to a newer version which supports reCAPTCHA v2 or v3.

#### Usage

You can use this component to show users a captcha, like the one shown in the following screenshot:

<figure><img src="images/xbl-recaptcha.gif" alt="" width="308"><figcaption></figcaption></figure>

1. First, you need to [sign up with reCAPTCHA](https://www.google.com/recaptcha/admin#list) to get your own public/private key pair(s).
2. Store your public keys ("site keys") and private keys ("secret keys") in the Configuration UI or in `properties-local.xml`:
   * [\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)
     * To use **reCAPTCHA v2** only, set the `v2` public and private keys (and leave the `v3` keys blank).
     * To use **reCAPTCHA v3**, set **both** the `v3` and `v2` key pairs: reCAPTCHA v3 runs invisibly first, and automatically falls back to the visible reCAPTCHA v2 challenge when the v3 score is at or below the configured threshold.
     * For Form Builder / Form Runner forms, you can append `.*.*` or `.<app>.<form>` to scope any `oxf.xforms.xbl.fr.recaptcha.*` property to a specific application or form (bare property names apply globally and to standalone XForms pages):

       ```xml
       <property
           as="xs:string"
           name="oxf.xforms.xbl.fr.recaptcha.v2.public-key"
           value="..."/>
       <property
           as="xs:string"
           name="oxf.xforms.xbl.fr.recaptcha.v2.private-key"
           value="..."/>
       <property
           as="xs:string"
           name="oxf.xforms.xbl.fr.recaptcha.v3.public-key"
           value="..."/>
       <property
           as="xs:string"
           name="oxf.xforms.xbl.fr.recaptcha.v3.private-key"
           value="..."/>
       ```
   * [\[UNTIL Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

       ```xml
       <property
           as="xs:string"
           name="oxf.xforms.xbl.fr.recaptcha.public-key"
           value="..."/>
       <property
           as="xs:string"
           name="oxf.xforms.xbl.fr.recaptcha.private-key"
           value="..."/>
       ```
3. Add the reCAPTCHA component to your form:
   * For forms created in Form Builder, enable reCAPTCHA by setting:
     * [\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)

         ```xml
         <property
             as="xs:string"
             name="oxf.fr.detail.captcha.component.*.*"
             value="fr:recaptcha"
             xmlns:fr="http://orbeon.org/oxf/xml/form-runner"/>
         ```
     * [\[UNTIL Orbeon Forms 2019.2\]](../../release-notes/orbeon-forms-2019.2.md)

         ```xml
         <property
             as="xs:string"
             name="oxf.fr.detail.captcha.*.*"
             value="reCAPTCHA"/>
         ```
   * For standalone XForms pages written by hand, add the component to your page and listen for `fr-verify-done` (and optionally `fr-verify-error`):

       ```xml
       <fr:recaptcha id="my-recaptcha"/>
       ```

#### Configuration

You can configure:

* The reCAPTCHA v2 widget color theme (`light` or `dark`):
  * For forms created with Form Builder:

      ```xml
      <property
          as="xs:string"
          name="oxf.xforms.xbl.fr.recaptcha.theme.*.*"
          value="light"/>
      ```
  * For standalone XForms pages written by hand:

      ```xml
      <property
          as="xs:string"
          name="oxf.xforms.xbl.fr.recaptcha.theme"
          value="light"/>
      ```
* The language with the `lang` attribute on the `<html>` element.
* When a control is invalid, an alert message appears directly below it. This applies to reCAPTCHA as well. However, the error summary typically appears just below the captcha, causing the alert to be shown twice: once below the captcha and again in the summary. To address this, the reCAPTCHA alert is hidden by default using CSS. If you want the alert to be visible below reCAPTCHA, perhaps because you're not showing the error summary, you can use the following CSS:

    ```css
    .orbeon .fr-captcha .xbl-fr-recaptcha.xforms-visited .xforms-alert.xforms-active {
        display: block;
    }
    ```
* The score threshold (for reCAPTCHA v3 only). When verifying the response, the reCAPTCHA API returns a score between `0.0` and `1.0`. If the score is strictly higher than the threshold, verification succeeds; otherwise, the component switches to reCAPTCHA v2 (visible challenge) for further verification. The default score threshold is `0.5`. You can customize this threshold (with or without an `.*.*` / `.<app>.<form>` suffix) using:

    ```xml
    <property
        as="xs:decimal"
        name="oxf.xforms.xbl.fr.recaptcha.v3.score-threshold"
        value="0.5"/>
    ```

See the [reCAPTCHA documentation](https://developers.google.com/recaptcha/docs/display), under _Look & Feel Customizations_, for more information on the possible values for `theme` and `lang`.

#### Resetting the captcha

When users submit a form with a captcha and subsequently navigate away from the page containing that form, they can use their browser's back functionality to return to the form. By default, the captcha will appear as already resolved. In some cases, you might prefer to require users to complete a new captcha for each submission they make. If so, you'll want to _reset_ the captcha.

[\[SINCE Orbeon Forms 2023.1.4\]](../../release-notes/orbeon-forms-2023.1.4.md) [\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md)

Add the following to the process you are running, before the action that navigates away from the page:

```xml
then captcha-reset
then navigate(uri = "https://www.orbeon.com")
```

[\[SINCE Orbeon Forms 2022.1.8\]](../../release-notes/orbeon-forms-2022.1.8.md) [\[SINCE Orbeon Forms 2023.1.3\]](../../release-notes/orbeon-forms-2023.1.3.md)

Add the following to the process you are running, before the action that navigates away from the page:

```xml
then xf:dispatch(
    name     = 'fr-reload',
    targetid = 'fr-captcha'
)
```

### On-premise captcha

#### Usage

You can use this component to show users a simple captcha like the one shown in the following screenshot:

![](images/xbl-simple-captcha.png)

Note that this doesn't offer as much security as reCAPTCHA or Friendly Captcha, for example, but it is entirely handled by Orbeon Forms and does not call external services.

#### Configuration

You enable the on-premise captcha by setting the following property in the Configuration UI or in `properties-local.xml`:

[\[SINCE Orbeon Forms 2023.1.1\]](../../release-notes/orbeon-forms-2023.1.1.md)

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.component.*.*"
    value="fr:on-premise-captcha"
    xmlns:fr="http://orbeon.org/oxf/xml/form-runner"/>
```

**NOTE: The older `OnPremiseCaptcha` and `SimpleCaptcha` values are still accepted for backward compatibility, but deprecated.**

[\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md) [\[UNTIL Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.component.*.*"
    value="SimpleCaptcha"/>
```

[\[UNTIL Orbeon Forms 2019.2\]](../../release-notes/orbeon-forms-2019.2.md)

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.*.*"
    value="SimpleCaptcha"/>
```

#### XForms usage

To use this component with plain XForms, where you want the captcha to show in your form, add:

[\[SINCE Orbeon Forms 2023.1.1\]](../../release-notes/orbeon-forms-2023.1.1.md)

```xml
<fr:on-premise-captcha id="my-on-premise-captcha"/>
```

[\[UNTIL Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md)

```xml
<fr:simple-captcha id="my-simple-captcha"/>
```

You'll also want to add listeners on the `fr-verify-done` and `fr-verify-error` events; see _Events_ below.

### Friendly Captcha

[\[SINCE Orbeon Forms 2023.1.4\]](../../release-notes/orbeon-forms-2023.1.4.md)

Similar to reCAPTCHA, you can configure Friendly Captcha in the Configuration UI or in `properties-local.xml`. Start by enabling Friendly Captcha:

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.component.*.*"
    value="fr:friendly-captcha"
    xmlns:fr="http://orbeon.org/oxf/xml/form-runner"/>
```

You must configure keys, which you obtain by signing up with [Friendly Captcha](https://friendlycaptcha.com/) and following their [documentation](https://docs.friendlycaptcha.com/). In Form Runner, all `oxf.xforms.xbl.fr.friendly-captcha.*` properties below can also be suffixed with `.*.*` or `.<app>.<form>` to scope them to specific applications or forms.

The public key (or application / "site key") is set with:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.friendly-captcha.public-key"
    value="..."/>
```

The private key is set with:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.friendly-captcha.private-key"
    value="..."/>
```

The private key remains on the Orbeon Forms server and is sent server-side to the Friendly Captcha API endpoint to verify the captcha. It is never exposed to the end-user.

As of [Orbeon Forms 2023.1.4](../../release-notes/orbeon-forms-2023.1.4.md), Orbeon Forms uses version 0.9.16 of the Friendly Captcha widget. You can change the URL to the widget script with the following property:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.friendly-captcha.script-url"
    value="https://cdn.jsdelivr.net/npm/friendly-challenge@0.9.16/widget.min.js"/>
```

You can configure the Friendly Captcha start mode with the following property:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.friendly-captcha.start-mode"
    value="auto"/>
```

Allowed values:

* `auto`: the solver starts as soon as possible after the page loads (the default)
* `focus`: the solver starts when the user focuses in the form or presses the start button in the widget
* `none`: the solver only starts when the user presses the start button

[\[SINCE Orbeon Forms 2023.1.7\]](../../release-notes/orbeon-forms-2023.1.7.md) [\[SINCE Orbeon Forms 2024.1.1\]](../../release-notes/orbeon-forms-2024.1.1.md)

If you use Friendly Captcha's dedicated EU endpoints (or custom proxy endpoints), you can override the server verification URL and client puzzle endpoint:

```xml
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.friendly-captcha.server-endpoint"
    value="https://eu-api.friendlycaptcha.eu/api/v1/siteverify"/>
<property
    as="xs:string"
    name="oxf.xforms.xbl.fr.friendly-captcha.client-endpoint"
    value="https://eu-api.friendlycaptcha.eu/api/v1/puzzle"/>
```

## Advanced configuration

### Captcha location

#### Configuration

[\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)

The following property allows you to configure where the captcha is shown, if enabled. The possible values are:

* `form-bottom`: displays the captcha at the bottom of the form (default).
* `inside-wizard`: displays the captcha on every page of the wizard.
* `inside-wizard-first-page`: [\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md) displays the captcha on the first visible page of the wizard.
* `inside-wizard-last-page`: [\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md) displays the captcha on the last visible page of the wizard.

Only use `inside-wizard`, `inside-wizard-first-page`, or `inside-wizard-last-page` if your form is using the [wizard view](../feature/wizard-view.md). If you use one of these tokens without the wizard view, the captcha will not be displayed.

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.location.*.*"
    value="inside-wizard"/>
```

#### Limitations

When all the following conditions are met:

* The captcha is shown inside the wizard.
* You have set the `oxf.fr.detail.captcha.visible.*.*` property (see below) to have the captcha show only on certain pages.
* Users attempt to save or submit the form, or otherwise perform an action that requires data to be valid.
* The captcha hasn't been solved yet.

Then:

* While an error will show in the error summary to inform users that the captcha needs to be solved, when users click on the error message, Form Runner will not switch to the page where the captcha appears. (The situation here is somewhat different relative to what happens with normal fields, as depending on how you set the `oxf.fr.detail.captcha.visible.*.*` property, the captcha could appear on multiple pages.)
* The page or pages in which the captcha appears won't be highlighted, as is the case for other invalid fields.

### Captcha visibility

[\[SINCE Orbeon Forms 2020.1\]](../../release-notes/orbeon-forms-2020.1.md)

When the captcha is enabled, you can control its visibility with the following property. The default value is `true` (shown below), and you can use a [value template](../../xforms/attribute-value-templates.md) to make it dynamic.

Even when not visible according to this property (i.e. your value template returns `false`), as long as the captcha is enabled, solving it is required; so this property isn't intended to be used to dynamically decide whether to have a captcha on a page or not, but it is to decide at what point during the form filling process you want the captcha to show.

```xml
<property
    as="xs:string"
    name="oxf.fr.detail.captcha.visible.*.*"
    value="true"/>
```

### Events

The `fr:recaptcha`, `fr:on-premise-captcha` (formerly `fr:simple-captcha`), and `fr:friendly-captcha` components support the same events:

1. **Triggering verification**:
   * [\[SINCE Orbeon Forms 2024.1\]](../../release-notes/orbeon-forms-2024.1.md) Verification happens automatically as soon as the user completes the captcha challenge (or enters an answer in `fr:on-premise-captcha`).
   * [\[UNTIL Orbeon Forms 2023.1\]](../../release-notes/orbeon-forms-2023.1.md) To trigger verification of the answer entered by the user (for example when clicking a _Save_ button), dispatch an `fr-verify` event to the captcha component.
2. **Verification succeeded** — When verification succeeds, the component dispatches an `fr-verify-done` event. The example below, using `fr:recaptcha`, listens to that event to run a submission.
3. **Verification failed** — When verification fails, the component dispatches an `fr-verify-error` event. The example below listens to that event to show a case with id `failure-case` (which might tell users verification failed).
4. **Loading another challenge** — Dispatching `fr-reload` to the captcha component resets it and loads a new challenge. Specifically for `fr:recaptcha`, as part of the context information for the `fr-verify-error` event, you can read the error code via `event('fr-error-code')`:
   * `empty` — users didn't complete the challenge; you can notify users and keep the same challenge.
   * One of the values listed in the [reCAPTCHA API documentation](https://developers.google.com/recaptcha/docs/verify?csw=1) (under _Error Code Reference_) — when this happens, you can notify users and dispatch `fr-reload` to load a new challenge (for added safety, reCAPTCHA does not allow retrying the same challenge).

   ```xml
   <fr:recaptcha id="my-captcha">
       <xf:send event="fr-verify-done" submission="save-submission"/>
       <xf:action event="fr-verify-error">
           <xf:toggle case="failure-case"/>
           <xf:dispatch targetid="my-captcha" name="fr-reload"/>
       </xf:action>
   </fr:recaptcha>
   ```

## See also

* [Secrets](../../configuration/advanced/secrets.md)
* [Stop spammers by adding a CAPTCHA to your forms](https://blog.orbeon.com/2011/12/stop-spammer-by-adding-captcha-to-your.html)
