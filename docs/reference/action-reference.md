# Actions and interactions

An action describes behavior separately from appearance. A button may be solid or outlined while keeping exactly the same navigate action. A hyperlink and a linked text fragment can use the same contract.

| Action type | Purpose | Complete reference |
| --- | --- | --- |
| navigate | Open an existing section at an absolute canonical path | [Navigate](actions/navigate.md) |
| external | Open a validated HTTP(S) destination through the platform opener | [External](actions/external.md) |

Both require `type` and `target`; there are no optional action properties in the built-in schema. Unknown fields/types are rejected. This action object can be reused in a button, link or text fragment:

```json action
{
  "type": "navigate",
  "target": "/visit"
}
```

JSON has no variables/references for reusing the same object by name, so copy the small action object where needed. The framework reuses the same action model/handler; it does not evaluate executable expressions.

Generated section-menu cards do not accept an action object. Their links are derived from existing section paths. Images also use their own default viewer contract, not a third built-in action type. This is an important difference from a broader planned interaction system.

New custom actions require contributor code and appropriate component/action schemas; registering a handler alone does not change built-in JSON acceptance. See [adding actions](../contributors/adding-actions.md).
