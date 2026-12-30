# Form Builder HTTP services

## Introduction

The HTTP Service Editor allows you to create simple REST services. The idea is that a form can call a service, typically passing XML back and forth.

To create a new HTTP service, click the Add icon under "HTTP Services". The HTTP Service Editor opens.

The following screenshot shows an example of a configured HTTP service in [Orbeon Forms 2026.1](../release-notes/orbeon-forms-2026.1.md):

![Form Builder HTTP Service Editor dialog](images/fb-http-service-editor.webp)

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

* **Custom HTTP headers & Secret picker**: Configure default or formula-driven HTTP headers and bind credentials directly from encrypted [configuration secrets](../configuration/advanced/secrets.md).
* **Test with `echo:` URLs**: Use `echo:` URLs to test request payloads and headers locally without an external endpoint.
* **Formatted JSON Response Body tab**: Inspect pretty-printed JSON responses directly in a dedicated tab when testing JSON services.

## Service definition

### Basic settings

The "Definition" tab allows you to set the basic service parameters:

* **Service Name**
  * This is the name of the service, as seen by Form Builder. Must start with a letter, and may not contain spaces.
  * [\[SINCE Orbeon Forms 2020.1\]](../release-notes/orbeon-forms-2020.1.md) The service can be renamed, and actions that use the service are automatically updated.
* **Resource URL**
  * `HTTP` or `HTTPS` URL to which the service must be called.
  * [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) External `http://` and `https://` URLs are governed by the [Allowed external HTTP service URLs](../configuration/properties/form-runner-allowed-external-urls.md) allowlist (denied by default unless allowlisted for the form, with non-public IP addresses blocked by default), and internal Orbeon Forms service paths (such as `/fr/service/persistence/search/...`) are governed by the [Allowed internal service paths](../configuration/properties/form-runner-allowed-internal-paths.md) allowlist. Both policies are validated live in the editor and by [Check Form](check-form.md), and enforced when using the **Test** button and at runtime (`echo:` URLs remain available for local testing; other non-HTTP URI schemes such as `oxf:` and `file:` are not allowed).
  *   The value is an XPath Value Template, which means that the URL can be dynamic. For example, with Orbeon Forms 2018.1's `fr:control-string-value()` function:

      ```xpath
      https://example.org/{fr:control-string-value('control-1')}
      ```
  * [\[SINCE Orbeon Forms 2024.1\]](../release-notes/orbeon-forms-2024.1.md) The resource URL can contain variable references to refer to the values of form controls (e.g. `$control-1`).
* **Method**
  * The HTTP method to use: `GET`, `POST`, `PUT` or `DELETE`.
* **Request Body**
  * This applies to the `POST` and `PUT` methods.
  * The XML document to send to the service. When using the "HTML Form" serialization, this is converted to name/value pairs.

### Serializations

#### Basics

Serializations apply to the `POST` and `PUT` methods only.

#### XML serialization

With the "XML" serialization, the XML data is passed using the [external data format](../form-runner/data-format/form-data.md).

On the wire, this serialization uses the `application/xml` content type.

#### HTML Form serialization

With the "HTML Form" serialization, leaf XML elements in the XML request body are converted to name/value pairs.

On the wire, this serialization uses the `application/x-www-form-urlencoded` encoding, like for standard web forms.

### URL parameters

\[SINCE Orbeon Forms 2016.1]

* This applies to the `GET` and `DELETE` methods.
* You can add as many URL parameters as needed.
* A non-blank URL parameter specifies a default value for the parameter.
* An action can set the value of a parameter.

Here is [how to set URL parameters from an action](actions.md#passing-url-parameters-to-get-and-delete-methods).

### HTTP headers

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The HTTP headers section allows you to specify custom HTTP headers to send with the service request, similar to how URL parameters work.

* You can add as many HTTP headers as needed using the "+" button.
* Under **Default Value**, choose how each header's default value is provided:
  * **Text**: A static literal default value (or leave blank when set dynamically by an action).
  * **Formula**: An XPath expression evaluated when the service is called.
  * **Secret**: A named [configuration secret](../configuration/advanced/secrets.md) in scope for the form, formatted either as a **Raw value** or as a **Bearer token** (`Bearer <secret>`).
* An action can override the value of a header when calling the service.

Here is [how to set HTTP headers from an action](actions.md#setting-http-headers).

### JSON support

\[SINCE Orbeon Forms 2016.1]

A JSON _response_ from a service is processed and converted to an XML document following the XForms 2.0 scheme (see [JSON support](../xforms/submission-json.md)).

See [#2480](https://github.com/orbeon/orbeon-forms/issues/2480) for details about sending JSON to services.

### URL Parameters before Orbeon Forms 2016.1

Prior to Orbeon Forms 2016.1, a "request body" is mandatory for the `GET` and `DELETE` methods. The body is not sent to the service, but instead is used to configure request parameters.

The content of the "Request Body" form has to be a well-formed XML document. The name of the root element doesn't matter, but usually `params` or `request` is used. Each child element defines a parameter as shown in the following example:

```xml
<params>
    <userId>1</userId>
    <userName>test</userName>
</params>
```

Here Orbeon invokes the URL:

```
$<Resource URL>?userId=1&userName=test
```

where `$<Resource URL>` is the content of the input field "Resource URL".

Make sure to select `HTML Form` in the `Serialization` dropdown, otherwise the URL parameters are not appended to the request URL.

## Advanced parameters

The "Advanced" tab allows you to set advanced service parameters:

* **Service Response has Binary Content**
  * [\[SINCE Orbeon Forms 2020.1\]](../release-notes/orbeon-forms-2020.1.md)
  * Check this if you know that the service returns binary content, such as an image. This is necessary if the [`<fr:control-setattachment>`](actions-syntax.md#setting-the-value-of-an-attachment-control) action makes use of the response.
* **HTTP Authentication**
  * Whether to use HTTP Basic authentication.
  * **Username:** Username to use.
  * **Password:** Choose **Password** to enter a password directly, or **Secret** to select or enter the name of a [configuration secret](../configuration/advanced/secrets.md).
* **SOAP Service**
  * Whether this is a SOAP service
* **SOAP Action**
  * If selected, the value of the `SOAPAction` header.

<figure><img src="images/fb-http-service-advanced.webp" alt="Advanced tab"><figcaption><p>Advanced tab</p></figcaption></figure>

## Testing a service

### Basics

The "Test" button allows you to test the service. Before doing this, you have to set data in the request body for a `POST` or `PUT` request, or you might want to set URL parameters for a `GET` or `DELETE`. Form Builder executes the service, and then provides information about the response returned, including:

* Whether an error occurred (green or red highlight)
* URL called
* Response status code
* Response headers
* Response body

This helps you troubleshoot the service call.

<figure><img src="images/fb-http-service-test-headers.webp" alt="Test Results tab with response headers"><figcaption><p>Test Results tab with response headers</p></figcaption></figure>

<figure><img src="images/fb-http-service-test-response-body.webp" alt="Test Results tab with response body"><figcaption><p>Test Results tab with response body</p></figcaption></figure>

### XML view of JSON responses

[\[SINCE Orbeon Forms 2019.1\]](../release-notes/orbeon-forms-2019.1.md)

When the service response is in JSON format, you can view the JSON response _translated into XML_ following [XForms 2.0](https://www.w3.org/community/xformsusers/wiki/XForms_2.0#External_JSON_values).

This is useful when you want to use XPath expressions to access a JSON response, for example with [datasets](../form-runner/feature/datasets.md) or [item choices](actions.md#setting-the-choices-of-a-selection-control).

See also [JSON support](../xforms/submission-json.md).

<figure><img src="images/fb-http-service-test-xml.webp" alt="Test Results tab with XML response body"><figcaption><p>Test Results tab with XML response body</p></figcaption></figure>

## Saving the service

Once your service is defined, the "Save" button saves it to the form. You can come back to it and modify it later by clicking on the "Edit" icon next to the service name. You can also delete the service using the trashcan icon.

## Deleting a service

You can delete a saved service using the "Remove" button.

[\[SINCE Orbeon Forms 2020.1\]](../release-notes/orbeon-forms-2020.1.md)

Orbeon Forms warns you if there are existing actions that refer to the service.

## See also

* Blog post: [Making sense of Form Runner Actions](https://www.orbeon.com/2024/09/making-sense-form-runner-actions)
* [Simple Actions](actions.md)
* [Database services](database-services.md)
* [Allowed external HTTP service URLs](../configuration/properties/form-runner-allowed-external-urls.md)
* [Allowed internal service paths](../configuration/properties/form-runner-allowed-internal-paths.md)
* [Synchronizing repeated content](synchronize-repeated-content.md)
* [Datasets](../form-runner/feature/datasets.md)
* [JSON support](../xforms/submission-json.md)
