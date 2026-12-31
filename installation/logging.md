# Logging configuration

## Introduction 

Most applications support some form of [*logging*](https://en.wikipedia.org/wiki/Logging_(software)). Orbeon Forms is no different.

- Internally, the Orbeon Forms web application uses the [SLF4J](http://www.slf4j.org/) API, which allows using various Java logging implementations such as Log4j or logback.
- Out of the box, Orbeon Forms uses [Log4j](https://logging.apache.org/log4j/2.x/) as logging implementation.

## Version of Log4j

Due to late 2021 security vulnerabilities with Log4j, and even though Orbeon Forms was not directly affected by those vulnerabilities, Orbeon Forms switched from Log4j 1.x to the latest [Log4j 2.x](https://logging.apache.org/log4j/2.x/) version in order to respond faster to future vulnerabilities should they arise. See the following blog posts:

- [Vulnerability in the log4j library](https://blog.orbeon.com/2021/12/vulnerability-in-log4j-library.html)
- [Orbeon Forms PE Log4j maintenance releases](https://blog.orbeon.com/2021/12/orbeon-forms-pe-log4j-maintenance.html)
- [More Orbeon Forms PE Log4j maintenance releases](https://blog.orbeon.com/2021/12/more-orbeon-forms-pe-log4j-maintenance.html)

The following versions of Orbeon Forms use Log4j 2.x:

- 2022.1 CE and PE and newer
- 2021.1 CE and PE and newer
- 2020.1.6 PE and newer
- 2019.2.4 PE and newer
- 2019.1.2 PE and newer
- 2018.2.5 PE and newer
- 2018.1.4 PE and newer

## Log4j configuration

Log4j 2.x uses different configuration files than Log4j 1.x.

However, until Orbeon Forms 2024.1.x, Orbeon Forms provides backward compatibility support for the older Log4j 1.x configuration file. This means that in most cases, you do not have to update your configuration file immediately if you are upgrading from an older version of Orbeon Forms.

__WARNING: With 2025.1 onward, there is no longer Log4j 1.x configuration file compatibility. Use a `log4j2.xml` configuration file.__ 

Here is the location and names of the configuration files:

| Log4j version | Location and Name                     | From Orbeon Forms version | Until Orbeon Forms version |
|---------------|---------------------------------------|---------------------------|----------------------------|
| Log4j 1.x     | `WEB-INF/resources/config/log4j.xml`  | From the beginning        | Orbeon Forms 2024.1.x      |
| Log4j 2.x     | `WEB-INF/resources/config/log4j2.xml` | See above                 | ongoing                    |

Versions of Orbeon Forms that support Log4j 2.x no longer ship with a `log4j.xml` configuration file, but ship with a `log4j2.xml` configuration file.

- If you have a pre-existing `log4j.xml` configuration file, for example because you are upgrading from an older version, you can still use that configuration file, which will take precedence over the new `log4j2.xml` file. However, we do recommend that you consider moving to a `log4j2.xml` configuration file.
- If you do not yet have an existing `log4j.xml` file, we recommend that you update the `log4j2.xml` configuration file that ships with Orbeon Forms and that you do not create a `log4j.xml`.
    
_WARNING: With versions of Orbeon Forms that use Log4j 2.x, and whether you are using `log4j.xml` or `log4j2.xml`, you must make sure that you do not have __duplicate log file names in the configuration__, even if some of them are unused, or Log4j 2.x will complain about that and ignore the configuration. Log4j 1.x did not use to consider this an error, but Log4j 2.x does._

_WARNING: If you are creating or updating a `log4j2.xml` file, you __cannot__ simply copy the contents of an existing `log4j.xml` to `log4j2.xml` as the two formats are incompatible! Instead, start with the `log4j2.xml` provided, and visit the [Log4j 2 configuration](https://logging.apache.org/log4j/2.x/manual/configuration.html) online to understand and make changes._

## How Orbeon Forms initializes logging

First, when the Orbeon Forms web application starts, it attempts to initialize a minimal, predefined Log4j configuration:

- Appender: `<Console>`
- Level: `info`
- Pattern: `"%date{ISO8601} %-5level %logger{1} - %message%n"`

Second, once Orbeon Forms is able to read `log4j.xml` or `log4j2.xml`, it reconfigures Log4j with the specified configuration. 

You can disable Orbeon Forms's Log4j initialization in `WEB-INF/web.xml` with:

```xml
<context-param>
    <param-name>oxf.initialize-logging</param-name>
    <param-value>false</param-value>
</context-param>
```

Doing so is necessary if you want to configure Log4j with your own configuration files, or if you want to remove Log4j and use a different SLF4J backend.

## Selecting a specific file path

By default, logging information is output to a file path relative to the directory where you start your application server. This is usually not what you want, as that makes it hard to know where the log file is.

Log4j 2.x (`WEB-INF/resources/config/log4j2.xml`):

```xml
<File
    name="SingleFileAppender"
    fileName="../logs/orbeon.log"
    append="false">
    <PatternLayout pattern="%date{ISO8601} - %tid - %-5level %logger{1} %X{orbeon-incoming-http-header-host} - %message%n"/>
</File>
```

Log4j 1.x (`WEB-INF/resources/config/log4j.xml`):

```xml
<appender name="SingleFileAppender" class="org.apache.log4j.FileAppender">
    <param name="File" value="../logs/orbeon.log"/>
    <param name="Append" value="false" />
    <param name="Encoding" value="UTF-8"/>
    <layout class="org.apache.log4j.PatternLayout">
        <param name="ConversionPattern" value="%d{ISO8601} %-5p %c{1} %x - %m%n"/>
    </layout>
</appender>
```

You can change this by modifying the `fileName` (Log4j 2.x) or `File` (Log4j 1.x) parameter and set an _absolute file path_ to the log file.

Log4j 2.x (`WEB-INF/resources/config/log4j2.xml`):

```xml
<File
    name="SingleFileAppender"
    fileName="/path/to/logs/orbeon.log"
    append="false">
    <PatternLayout pattern="%date{ISO8601} - %tid - %-5level %logger{1} %X{orbeon-incoming-http-header-host} - %message%n"/>
</File>
```

Log4j 1.x (`WEB-INF/resources/config/log4j.xml`):

```xml
<appender name="SingleFileAppender" class="org.apache.log4j.FileAppender">
    <param name="File" value="/path/to/logs/orbeon.log"/>
    <param name="Append" value="false" />
    <param name="Encoding" value="UTF-8"/>
    <layout class="org.apache.log4j.PatternLayout">
        <param name="ConversionPattern" value="%d{ISO8601} %-5p %c{1} %x - %m%n"/>
    </layout>
</appender>
```

Note that on Windows, you must use forward slashes.

Log4j 2.x (`WEB-INF/resources/config/log4j2.xml`):

```xml
<File
    name="SingleFileAppender"
    fileName="C:/My Path/To/Logs/orbeon.log"
    append="false">
    <PatternLayout pattern="%date{ISO8601} - %tid - %-5level %logger{1} %X{orbeon-incoming-http-header-host} - %message%n"/>
</File>
```

Log4j 1.x (`WEB-INF/resources/config/log4j.xml`):

```xml
<appender name="SingleFileAppender" class="org.apache.log4j.FileAppender">
    <param name="File" value="C:/My Path/To/Logs/orbeon.log"/>
    <param name="Append" value="false" />
    <param name="Encoding" value="UTF-8"/>
    <layout class="org.apache.log4j.PatternLayout">
        <param name="ConversionPattern" value="%d{ISO8601} %-5p %c{1} %x - %m%n"/>
    </layout>
</appender>
```

The benefit of changing this configuration is that you know exactly where the file is stored. This can be really handy when trying to troubleshoot issues.

## Reducing the amount of logging

By default, Orbeon Forms logs quite a lot of information at the `info` level. In case this is too much, you can set the level to `warning` or even `error`. Similarly, for debugging, you can set the level to the more verbose `debug`.

Log4j 2.x (`WEB-INF/resources/config/log4j2.xml`):

```xml
<File
    name="SingleFileAppender"
    fileName="/path/to/logs/orbeon.log"
    append="false">
    <PatternLayout pattern="%date{ISO8601} - %tid - %-5level %logger{1} %X{orbeon-incoming-http-header-host} - %message%n"/>
    <ThresholdFilter level="error"/>
</File>
```

Log4j 1.x (`WEB-INF/resources/config/log4j.xml`):

```xml
<appender name="SingleFileAppender" class="org.apache.log4j.FileAppender">
    <param name="File" value="/path/to/logs/orbeon.log"/>
    <param name="Append" value="false" />
    <param name="Encoding" value="UTF-8"/>
    <layout class="org.apache.log4j.PatternLayout">
        <param name="ConversionPattern" value="%d{ISO8601} %-5p %c{1} %x - %m%n"/>
    </layout>
    <filter class="org.apache.log4j.varia.LevelRangeFilter">
        <param name="LevelMin" value="error"/>
    </filter>
</appender>
```

## Logging request and Form Runner context

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

When troubleshooting warnings or errors in production (where `debug` logging is typically turned off), it is often useful to know which request, form session, application, or form triggered a log entry — including during `/xforms-server` Ajax updates and asynchronous HTTP service submissions.

By default, Orbeon Forms populates the [SLF4J Mapped Diagnostic Context (MDC)](https://www.slf4j.org/manual.html#mdc) — exposed in Log4j 2 as the [Thread Context](https://logging.apache.org/log4j/2.x/manual/thread-context.html) — with the following `orbeon.*` keys whenever available, and cleans them up automatically when the request or asynchronous connection completes:

| Key               | Description                                                                                     | Enabled by default |
|-------------------|-------------------------------------------------------------------------------------------------|--------------------|
| `orbeon.request`  | Monotonically increasing request number (matching `request` in `org.orbeon.lifecycle` logs)     | Yes                |
| `orbeon.method`   | HTTP method (`GET`, `POST`, `PUT`, etc.)                                                        | Yes                |
| `orbeon.path`     | Incoming (or internal service) request path (for example `/fr/acme/order/new` or `/xforms-server`) | Yes             |
| `orbeon.uuid`     | XForms form session UUID, when associated with a form session                                   | Yes                |
| `orbeon.app`      | Form Runner application name (omitted on global pages where the application is `*`)             | Yes                |
| `orbeon.form`     | Form Runner form name (omitted on global pages where the form is `*`)                           | Yes                |
| `orbeon.version`  | Form definition version number, when known                                                      | Yes                |
| `orbeon.mode`     | Form Runner mode (for example `new`, `edit`, `view`, `summary`, `landing`, `home`)              | Yes                |
| `orbeon.document` | Form Runner document ID, when present                                                           | Yes                |
| `orbeon.draft`    | Whether the document is a draft (`true` or `false`), when known                                 | Yes                |
| `orbeon.session`  | HTTP session ID, when an HTTP session already exists                                            | No (sensitive)     |
| `orbeon.username` | Authenticated username, when present                                                            | No (sensitive)     |

### Including context in `log4j2.xml`

Out of the box, the default `<PatternLayout>` in `WEB-INF/resources/config/log4j2.xml` is unchanged, so log output only includes these fields once you reference them in your layout (or use a structured layout such as Log4j 2's [JSON Template Layout](https://logging.apache.org/log4j/2.x/manual/json-template-layout.html), which includes Thread Context attributes automatically).

In `log4j2.xml`, you can use `%X{<key>}` together with Log4j 2's `%notEmpty{...}` converter so sections are omitted cleanly when a key is not present (for example during startup or on non-Form Runner requests):

```xml
<PatternLayout pattern="%date{ISO8601} - %tid - %-5level %logger{1}%notEmpty{ - [req=%X{orbeon.request}]}%notEmpty{ [%X{orbeon.method} %X{orbeon.path}]}%notEmpty{ [%X{orbeon.app}%notEmpty{/%X{orbeon.form}}%notEmpty{ v%X{orbeon.version}}]}%notEmpty{ [mode=%X{orbeon.mode}]}%notEmpty{ [doc=%X{orbeon.document}]}%notEmpty{ [uuid=%X{orbeon.uuid}]} - %message%n"/>
```

With this pattern, an error during an Ajax submission on a Form Runner page produces a log line such as:

```
2026-08-04T08:15:00,135 - 79 - ERROR XFormsServer - [req=36] [POST /xforms-server] [acme/order v2] [mode=edit] [doc=aed126ad8341b629f3b19ee7f3e9d4f7c83ebfe5] [uuid=8f3c1a9b72e04d1f9b2c4e6a8d0f1a2b] - xforms-submit-error - submission - xf:submission for submission id: `fr-send-submission`, error code received when submitting instance: 404
```

### Including sensitive fields or disabling context population

By default, potentially sensitive user/session identifiers (`orbeon.session` and `orbeon.username`) are not added to the logging context. To include them when available, set:

```xml
<property
    as="xs:boolean"
    name="oxf.logging.context.sensitive"
    value="true"/>
```

_NOTE: Enabling `oxf.logging.context.sensitive` never creates an HTTP session if one does not already exist._

To disable `orbeon.*` logging context population altogether, set:

```xml
<property
    as="xs:boolean"
    name="oxf.logging.context.enable"
    value="false"/>
```

## Logging HTTP headers

[\[SINCE Orbeon Forms 2022.1\]](../release-notes/orbeon-forms-2022.1.md)

You can set the following property to ask Orbeon Forms to add incoming HTTP headers to the SLF4J MDC / [Log4j Thread Context](https://logging.apache.org/log4j/2.x/manual/thread-context.html) for the duration of each request:

```xml
<property
    as="xs:boolean"
    name="oxf.logging.context.http-headers"
    value="true"/>
```

_NOTE: [\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md) The `oxf.logging.context.http-headers` property replaces `oxf.log4j.thread-context.http-headers` (introduced in Orbeon Forms 2022.1), which remains supported as a deprecated alias._

When this property is set, you can log specific headers using the `%X{}` syntax in your Log4j pattern, prefixing the header name in lower case with `orbeon-incoming-http-header-`. For instance, adding the following to your pattern logs the value of the `Host` header:

```
%X{orbeon-incoming-http-header-host}
```

## Client-side logging

As more work is getting done on the client (web browser), Orbeon Forms has added logging abilities there as well. In general, Orbeon Forms doesn't log much except in case of error, and then it logs to the JavaScript console, which is usually not consulted by the end-user.

As of [Orbeon Forms 2021.1](../release-notes/orbeon-forms-2021.1.md), Orbeon Forms uses [Log4s](https://github.com/Log4s/log4s) and [Scribe](https://github.com/outr/scribe) to log on the client. However, the logging configuration is currently not customizable by the user.  

## See also 

- [XForms logging](/configuration/advanced/xforms-logging.md)
- [Relational database logging](/configuration/troubleshooting/database-logging.md)
- Blog posts:
    - [Vulnerability in the log4j library](https://blog.orbeon.com/2021/12/vulnerability-in-log4j-library.html)
    - [Orbeon Forms PE Log4j maintenance releases](https://blog.orbeon.com/2021/12/orbeon-forms-pe-log4j-maintenance.html)