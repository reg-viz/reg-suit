import assert from "assert";
import { createLogger } from "reg-suit-util";
import { S3PublisherPlugin } from "../src/s3-publisher-plugin";

class TestPublisher extends S3PublisherPlugin {
  protected createList() {
    return Promise.resolve([{ path: "index.html", absPath: "index.html", mimeType: "text/html" }]);
  }
}

async function checkReportUrl(customDomain: string | undefined, expected: string) {
  const plugin = new TestPublisher();
  plugin.init({
    coreConfig: { actualDir: "", workingDir: "" },
    workingDirs: { base: "", actualDir: "", expectedDir: "", diffDir: "" },
    logger: createLogger(),
    noEmit: true,
    options: { bucketName: "snapshots", customDomain },
  });
  const { reportUrl } = await plugin.publish("abc");
  assert.strictEqual(reportUrl, expected);
}

Promise.all([
  checkReportUrl(undefined, "https://snapshots.s3.amazonaws.com/abc/index.html"),
  checkReportUrl("example.org", "https://example.org/abc/index.html"),
  checkReportUrl("http://127.0.0.1:9000", "http://127.0.0.1:9000/abc/index.html"),
  checkReportUrl("https://example.org/", "https://example.org/abc/index.html"),
]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
