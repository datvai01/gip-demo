import { Worker, bundleWorkflowCode } from "@temporalio/worker";
import * as ingestionActivities from "./activities/ingestion.js";
import * as annotationActivities from "./activities/annotation.js";
import { fileURLToPath } from "url";

async function main() {
  const [ingestionBundle, annotationBundle] = await Promise.all([
    bundleWorkflowCode({
      workflowsPath: fileURLToPath(new URL("./workflows/ingestion.ts", import.meta.url)),
    }),
    bundleWorkflowCode({
      workflowsPath: fileURLToPath(new URL("./workflows/annotation.ts", import.meta.url)),
    }),
  ]);

  const [ingestionWorker, annotationWorker] = await Promise.all([
    Worker.create({
      workflowBundle: ingestionBundle,
      activities: ingestionActivities,
      taskQueue: "ingestion",
    }),
    Worker.create({
      workflowBundle: annotationBundle,
      activities: annotationActivities,
      taskQueue: "annotation",
    }),
  ]);

  console.log("Workers started — task queues: ingestion, annotation");
  await Promise.all([ingestionWorker.run(), annotationWorker.run()]);
}

main().catch((err) => {
  console.error("Worker failed:", err);
  process.exit(1);
});
