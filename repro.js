import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const client = new S3Client({
	region: "us-east-1",
	endpoint: "https://s3.example.com",
	credentials: { accessKeyId: "x", secretAccessKey: "x" },
	forcePathStyle: true,
});

// Without Object.prototype extension: works fine
console.log("Test 1: without Object.prototype extension");
try {
	await client.send(
		new PutObjectCommand({ Bucket: "b", Key: "k", Body: "hi" }),
	);
} catch (e) {
	// Network error expected (no real server), but no TypeError
	console.log(
		"  ",
		e.name === "TypeError"
			? "FAIL: " + e.message
			: "OK (network error expected)",
	);
}

// With Object.prototype extension: throws TypeError
Object.defineProperty(Object.prototype, "sortByKeys", {
	value() {
		return Object.fromEntries(Object.entries(this).sort());
	},
	enumerable: true,
	configurable: true,
});

console.log("\nTest 2: with enumerable property on Object.prototype");
try {
	await client.send(
		new PutObjectCommand({ Bucket: "b", Key: "k", Body: "hi" }),
	);
} catch (e) {
	if (e.message.includes("join is not a function")) {
		console.log("  FAIL:", e.message);
		console.log("  at:", e.stack?.split("\n")[1]?.trim());
	} else {
		console.log(
			"  ",
			e.name === "TypeError"
				? "FAIL: " + e.message
				: "OK (network error expected)",
		);
	}
}
