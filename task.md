This library need to become context aware, so when processing inputs such as AsyncAPI, OpenAPI and JSON Schema. For example JSON Schema/openapi schemas can be embeded in AsyncAPI, and JSON Schema can contain multiple different versions of schema with different reference resolvement logic based on version. Remember AsyncAPI and JSON Schema can contain multiple versions and schemas inside each other and should change context based on where we are in the document.

We are gonna split out this task into multiple branches. 
- `become_context_aware` branch should contain all the necessary changes the rest of the branches need, can contain input specific types and detections when needed.
- `asyncapi_context` branch should contain all asyncapi specific changes for the library to accurately handle asyncapi references.
- `openapi_context` branch should contain all the openapi changes for the library to accurately handle OpenAPI references.
- `jsonschema_context` branch should contain all the json schema changes for the library to accurately handle json schema references.

Here is some research for you to get started.

- OpenAPI research comparision resources/research/openapi_reference_comparison.md
- AsyncAPI research comparision resources/research/asyncapi_reference_comparison.md
- JSON Schema research comparision resources/research/json_schema_reference_comparison.md

We have already built an entire test kit for all 3 inputs to get started:
- OpenAPI test/specs/openapi
- AsyncAPI test/specs/asyncapi
- JSON Schema test/specs/jsonschema

Start by creating the initial plan for `become_context_aware`.

Right now we are on the branch `add_input_support` which contains commmited tests and uncommited docs.Lets start creating branches, splits out tests and docs so they only exist on the appropriate branches, and then create the initial context aware branch and implementation. Then each input branch needs their own created plan document. 

NOTHING FURTHER, to keep the context as minimal as possible.