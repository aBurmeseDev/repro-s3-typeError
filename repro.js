// Add an enumerable property to Object.prototype before importing the SDK.
// This simulates libraries/codebases that extend Object.prototype.
Object.defineProperty(Object.prototype, "sortByKeys", {
  value() {
    return Object.fromEntries(Object.entries(this).sort());
  },
  enumerable: true,
  configurable: true,
});

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "us-east-1",
  endpoint: "https://s3.example.com",
  credentials: { accessKeyId: "x", secretAccessKey: "x" },
  forcePathStyle: true,
});

await client.send(new PutObjectCommand({ Bucket: "b", Key: "k", Body: "hi" }));
