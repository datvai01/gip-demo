import { proxyActivities } from "@temporalio/workflow";
import type * as ingestionActivities from "../activities/ingestion.js";

const { validateDicom, deidentify, scoreMetadata, checkProtocolCompliance, linkClinicalData, publishBatch } =
  proxyActivities<typeof ingestionActivities>({
    startToCloseTimeout: "5 minutes",
    retry: {
      maximumAttempts: 3,
      initialInterval: "5 seconds",
      backoffCoefficient: 2,
    },
  });

export async function ingestBatchWorkflow(batchId: number): Promise<void> {
  await validateDicom(batchId);
  await deidentify(batchId);
  await scoreMetadata(batchId);
  await checkProtocolCompliance(batchId);
  await linkClinicalData(batchId);
  await publishBatch(batchId);
}
