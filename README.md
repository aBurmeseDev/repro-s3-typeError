# Repro: `TypeError: endpoint.headers[name].join is not a function`

Minimal reproduction for [smithy-lang/smithy-typescript#2182](https://github.com/smithy-lang/smithy-typescript/issues/2182) / [aws/aws-sdk-js-v3#8115](https://github.com/aws/aws-sdk-js-v3/issues/8115).

## Setup

```bash
npm install
node repro.js
```

## Expected

Request serializes without error.

## Actual

```
TypeError: endpoint.headers[name].join is not a function
    at toEndpointV1 (node_modules/@smithy/core/dist-cjs/submodules/transport/index.js:164:85)
```

## Root Cause

`toEndpointV1` in `@smithy/core` uses `for (const name in endpoint.headers)` to iterate headers. `for...in` enumerates inherited properties from `Object.prototype`. When any enumerable property exists on `Object.prototype`, the loop picks it up and calls `.join()` on a non-array value.

## Fix

```diff
 for (const name in endpoint.headers) {
+  if (!Object.hasOwn(endpoint.headers, name)) continue;
   v1Endpoint.headers[name.toLowerCase()] = endpoint.headers[name].join(", ");
 }
```

## Versions

- `@aws-sdk/client-s3`: 3.1074.0
- `@smithy/core`: 3.26.0
- Node.js: v20+
