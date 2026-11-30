# XForms binds

## Introduction

The XForms `xf:bind` element is used to point to data in the data model. It allows to associate with data:

* an `id`
* a `name` (see [Model Bind Variables](model-bind-variables.md))
* properties, called Model Item Properties (MIPs)

This serves the following functions:

* in the model
  * determine which part of the data is valid, readonly, and relevant
  * apply calculations to the data (formulas)
  * export variables used in calculations (see [Model Bind Variables](model-bind-variables.md))
* in the model and in the view
  * as an indirection to the data model, with the `bind` attribute or the `bind()` function

## Extensions

### Nested MIP elements

\[SINCE Orbeon Forms 4.3 for `xf:constraint`, and 4.9 for other elements]

Instead of the `type`, `readonly`, `required`, `relevant`, `calculate`, `constraint`, and `xxf:default` attributes, you can use nested elements:

* `xf:type`
* `xf:readonly`
* `xf:required`
* `xf:relevant`
* `xf:calculate`
* `xf:constraint`
* `xxf:default` (see below)

All elements except `xf:type` (whose value is not an XPath expression but a type literal) have a `value` attribute. The following binds are equivalent:

```markup
<xf:bind
    ref="control-1"
    type="xf:decimal"
    xxf:default="42"
    constraint=". ge 10"
    required="true()"/>
```

and:

```markup
<xf:bind ref="control-1">
    <xf:type>xs:decimal</xf:type>
    <xxf:default value="42"/>
    <xf:constraint value=". ge 10"/>
    <xf:required value="true()"/>
    <xf:relevant value="$qty gt 0"/>
</xf:bind>
```

This enables two features:

* the ability to assign a specific `id` attribute to a MIP and [refer to it from an \`](validation.md#nested-validation-elements)
* the ability to specify multiple `readonly`, `required`, `relevant`, and `constraint` rules (which are combined using either a boolean "or" or a boolean "and")

See [XForms Validation](validation.md) for details about the validation-related elements (`xf:type`, `xf:required`, and `xf:constraint`).

### Multiple binds pointing to the same node

_NOTE: This is scheduled to be standardized in XForms 2._

Model Item Properties (MIPs) have a default value:

* required: `false`
* valid: `true` (depends on a series of conditions, including `required`)
* relevant: `true`
* readonly: `false`

The resulting value of a MIP on a given node when multiple binds touch that node is the result of a boolean combination:

* required: boolean "or"
* valid: boolean "and"
* relevant: boolean "and"
* readonly: boolean "or"

The values are also combined this way when multiple nested elements are specified on a same bind.

Consider the following example:

```markup
<xf:model>
    <xf:instance>
        <instance>
            <some-node/>
        </instance>
    </xf:instance>
    <xf:bind ref="instance()//*" required="true()"/>
    <xf:bind ref="instance()/some-node" required="false()"/>
</xf:model>
```

`some-node`'s required property is here set to true, and the order of the two binds doesn't matter.

_NOTE: This is the behavior with Orbeon Forms 3.9 onwards. With Orbeon Forms 3.8, the combination was based on bind order._

### Extension XPath functions

* The `xxf:bind()` function returns the node-set of a given bind.
  * _NOTE: This is also available as a plain_ `bind()` _function since it is proposed for XForms 2.0._
* The `xxf:evaluate-bind-property()` function evaluates a property of a given bind.
* The `xxf:type()` function returns the type of the instance data node passed as parameter.

For details, see [XPath Function Library](xpath/standard-functions.md).

### Custom MIPs

You can place user-defined Model Item Properties (MIPs) on the `<xf:bind>` element.

When `xxf:custom-mips` is missing (see below), any attribute not in a standard Orbeon namespace is interpreted as a custom MIP:

```markup
<xf:bind ref="*" foo:bar="if (starts-with(., 'g')) then 'is-g' else 'is-not-g'"/>
```

The value of the attribute must be a valid XPath expression. The expression result is converted to a string to set the MIP value.

Custom MIPs have the side effect of placing CSS classes on controls bound to affected nodes. Class names are computed as the concatenation of:

* MIP attribute prefix
* "-"
* MIP attribute local name
* "-"
* MIP value

With the example above, the following class names can be set: `foo-bar-is-g` or `foo-bar-is-not-g`.

\[SINCE Orbeon Forms 4.0.1]

The model supports the `xxf:custom-mips` attribute, which lists the names of the custom MIPs in use. When this attribute is present, only the attributes with names listed are interpreted as MIPs. Other non-built-in attributes are ignored.

When this attribute is missing, the backward-compatible behavior is enabled and all non-built-in attributes are considered custom MIPs.

It is recommended to use the `xxf:custom-mips` attribute to specify which attributes are custom MIPs.

```markup
<xf:model xxf:custom-mips="foo:bar foo:baz">
    <xf:bind ref="name" foo:bar="normalize-space(.) = ''" foo:baz="42"/>
</xf:model>
```

### Dynamic initial values

#### The xxf:default MIP

In XForms, default or initial values can be set by pre-populating an instance document's elements and attributes with initial data, for example:

```markup
<xf:instance>
    <form>
        <username>jdoe</username>
        ...
    </form>
</xf:instance>
```

For dynamic values, for example coming from request parameters or session values, there is no declarative notation and you must use `xforms-submit-done`, `xforms-model-construct-done`, or `xforms-submit-ready`, which is sometimes cumbersome:

```markup
<xf:setvalue
    event="xforms-model-construct-done"
    ref="username"
    value="xxf:get-request-header('MY_USER')"/>
```

For convenience, Orbeon Forms supports an extension MIP: `xxf:default`. It works like the standard `calculate`, except that it is evaluated only once, just before the first evaluation of the `calculate` expressions if any.

```markup
<xf:bind ref="username" xxf:default="xxf:get-request-header('MY_USER')"/>
```

#### Forcing recalculation of initial values with the recalculate action

`<xf:recalculate>` supports an extension attribute, `xxf:defaults`, which, when set to `true`, forces the re-evaluation of initial values before performing the recalculation.

```markup
<xf:recalculate xxf:defaults="true"/>
```

The `xxf:defaults` attribute is an AVT and can include XPath expressions between curly brackets:

```markup
<xf:recalculate xxf:defaults="{instance()/status = 'dirty'}"/>
```

#### Evaluation of initial values upon insert

See [Evaluation of initial values upon insert](actions/repeat-insert-delete.md).

### Whitespace processing

#### The xxf:whitespace MIP

\[SINCE Orbeon Forms 2016.1]

The `xxf:whitespace` MIP controls whitespace trimming. When the MIP is absent, there is no whitespace trimming.

`xxf:whitespace` can take one of two values:

* `preserve`: there is no change to the value's whitespace (the default).
* `trim`: leading and trailing whitespace is removed.

_NOTE: The value is static and cannot be the result of an XPath expression._

When using `trim`, all leading and trailing characters which are spaces, including non-breakable spaces, or ISO control characters, are removed.

Example:

```markup
<xf:bind
    id="first-name-bind"
    ref="first-name"
    xxf:whitespace="trim"/>
```

#### Processing model

`xxf:whitespace` processing takes place during XForms recalculate processing before `xxf:default` and `calculate` processing. This means that calculations have access to data which already had whitespace processed.

The result of `xxf:default` and `calculate` follows the `xxf:whitespace` MIP. This means that at the time of revalidation and refresh, all values including calculated values have up to date whitespace.

### Handling of non-relevant values

#### The xxf:nonrelevant MIP

[\[SINCE Orbeon Forms 2026.1\]](../release-notes/orbeon-forms-2026.1.md)

The `xxf:nonrelevant` MIP controls whether instance nodes bound to non-relevant binds have their values immediately cleared during XForms recalculate processing. When the MIP is absent, non-relevant values are kept.

`xxf:nonrelevant` can take one of two values (aligned with the `nonrelevant` attribute on `<xf:submission>`):

* `keep`: non-relevant node values are preserved (the default).
* `empty`: non-relevant node values are immediately cleared to empty during recalculation.

_NOTE: The value is static and cannot be the result of an XPath expression._

Example:

```markup
<xf:bind
    id="fr-form-binds"
    ref="instance('fr-form-instance')"
    xxf:nonrelevant="empty">
    <xf:bind
        id="section-1-bind"
        ref="section-1"
        relevant="$show-section = 'true'">
        <xf:bind id="details-bind" ref="details"/>
        <xf:bind id="preserved-bind" ref="preserved" xxf:nonrelevant="keep"/>
    </xf:bind>
</xf:bind>
```

In this example, when `section-1` becomes non-relevant, `details` inherits `xxf:nonrelevant="empty"` and is immediately cleared, while `preserved` overrides the inherited policy with `xxf:nonrelevant="keep"` and keeps its value.

#### Inheritance and precedence

Unlike boolean MIPs such as `relevant` or `readonly`, `xxf:nonrelevant` uses **closest-ancestor-wins** inheritance:

* A node inherits the `xxf:nonrelevant` policy of its nearest ancestor that specifies one.
* A descendant bind can override an ancestor's policy in either direction (`keep` overriding `empty`, or `empty` overriding `keep`).
* If multiple binds specify `xxf:nonrelevant` directly on the same node, `empty` takes precedence over `keep`.
* When no `xxf:nonrelevant` MIP is specified on a node or any of its ancestors, the effective policy is `keep`.

#### Processing model

`xxf:nonrelevant` clearing runs during XForms `recalculate` (including initial model construction):

1. Model relevance is evaluated.
2. Any bound node whose inherited relevance is `false` and whose inherited `xxf:nonrelevant` policy is `empty` is cleared:
   * Leaf elements and bound attributes have their text value set to `""`.
   * Composite elements (elements with attributes or unbound child elements) have their non-namespaced unbound attributes and unbound descendant leaf elements cleared, while namespaced annotation attributes (such as `xxf:*`) and child elements with their own binds are left untouched (each bound child follows its own inherited policy).
3. `calculate` expressions are skipped for nodes that are currently non-relevant with policy `empty`. When such a node becomes relevant again, its `calculate` expression is automatically re-evaluated (following calculation dependencies when `xxf:analysis.calculate` is enabled). `xxf:default` expressions are not re-evaluated when a node becomes relevant again.
4. If clearing a node changes instance data, recalculation iterates (up to a bounded limit to guard against cycles) so that downstream `relevant`, `calculate`, `readonly`, `required`, and `constraint` MIPs depending on the cleared node immediately reflect the empty value within the same recalculation cycle.

Clearing applies only to model-level non-relevance (`relevant="false()"`). It does not apply to read-only nodes (`readonly="true()"`) or UI-level non-relevance such as inactive `<xf:switch>` / `<xf:case>` branches.

See also [Clearing values of hidden controls](../configuration/properties/form-runner-detail-page.md#clearing-values-of-hidden-controls) for Form Runner and Form Builder configuration.

### Deferred rebuild, recalculate and revalidate

XForms provides actions to force a given model's rebuild, recalculate, revalidate. As XForms specifies it, these actions have an immediate effect.

Orbeon Forms provides an extension on those actions to defer the behavior of those actions by just setting the appropriate flags defined in the XForms specification, but not actually running the actions immediately. The actions will run as needed the next time the flags are checked.

```markup
<xf:rebuild     xxf:deferred="true"/>
<xf:recalculate xxf:deferred="true"/>
<xf:revalidate  xxf:deferred="true"/>
```

### Static appearance for read-only controls

Sometimes, read-only controls don't appear very nicely in web browsers. For example, a combo box will appear grayed out. It may be hard to read, and there is not much point showing a combo box since the user can't interact with it. Furthermore, with some browsers, like IE 6 and earlier, it is not even possible to make disabled controls appear nicer with CSS. In order to make read-only versions of forms look nicer, Orbeon Forms supports a special extension attribute that allows you to produce a "static" appearance for read-only controls. You enable this on your first XForms model:

```markup
<xf:model xxf:readonly-appearance="static">
    ...
</xf:model>
```

The attribute takes one of two values: `static` or `dynamic` (the default). When using the value `static`, read-only controls do not produce disabled HTML form controls. This has one major limitation: you can't switch a control back to being read-write once it is displayed as read-only.

You can also set the `xxf:readonly-appearance` attribute directly on individual XForms controls.

See Form Runner's _Preview_ mode for an example of this feature in action.

## Tips

### Making an entire instance read-only

You often want to present a form without allowing the user to enter data. An easy solution is to use the `readonly` MIP in the model. By making for example the root element of an instance read-only, all the controls bound to any node of that instance will appear read-only (because the read-only property is inherited in an instance):

```markup
<xf:instance>
    <form>
        ...
    </form>
</xf:instance>
<xf:bind ref="instance()" readonly="true()"/>
```

## See also

* [XForms Validation](validation.md)
* [XForms Model bind variables](model-bind-variables.md)
* [Better formulas with XPath type annotations](https://blog.orbeon.com/2013/01/better-formulas-with-xpath-type.html)
* [Formulas for summing values, done right](https://blog.orbeon.com/2013/08/formulas-for-summing-values-done-right.html)
* [Control required values with formulas in Orbeon Forms 4.7](https://blog.orbeon.com/2014/09/control-required-values-with-formulas.html)
* [Evaluation of initial values upon insert](actions/repeat-insert-delete.md)
* [Grid component](../form-runner/component/grid.md)
* Blog post: [Required fields: more subtle than you might think](https://blog.orbeon.com/2016/02/required-fields-more-subtle-than-you.html)
