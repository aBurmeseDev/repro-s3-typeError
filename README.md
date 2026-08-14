# Repro: `TypeError: endpoint.headers[name].join is not a function`

Minimal repro for [smithy-lang/smithy-typescript#2182](https://github.com/smithy-lang/smithy-typescript/issues/2182) / [aws/aws-sdk-js-v3#8115](https://github.com/aws/aws-sdk-js-v3/issues/8115).

## Setup

```bash
npm install
node repro.js
```

## Output

```
Test 1: without Object.prototype extension
   OK (network error expected)

Test 2: with enum property on Object.prototype
  FAIL: endpoint.headers[name].join is not a function
  at: at toEndpointV1 (.../node_modules/@smithy/core/dist-cjs/submodules/transport/index.js:164:85)
```

Test 1 shows the baseline works fine, the request serializes and only fails because there's no real server.

Test 2 adds an enumerable property to `Object.prototype` and the SDK crashes during serialization before even reaching the network.

## Potential Root Cause

`toEndpointV1` in `@smithy/core` uses `for (const name in endpoint.headers)` to iterate headers. `for...in` enumerates inherited properties from `Object.prototype`. When any enumerable property exists on `Object.prototype`, the loop picks it up and calls `.join()` on a non-array value.

## Potential Fix

```diff
-for (const name in endpoint.headers) {
+for (const name of Object.keys(endpoint.headers)) {
   v1Endpoint.headers[name.toLowerCase()] = endpoint.headers[name].join(", ");
 }
```

## Versions

- `@aws-sdk/client-s3`: 3.1074.0
- `@smithy/core`: 3.26.0
- Node.js: v20+
