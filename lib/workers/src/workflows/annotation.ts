import { proxyActivities } from "@temporalio/workflow";
import type * as annotationActivities from "../activities/annotation.js";

const { prepareAnnotationDataset, assignAnnotationTask, runStructuredAnnotation, validateAnnotationQuality, publishAnnotations } =
  proxyActivities<typeof annotationActivities>({
    startToCloseTimeout: "10 minutes",
    retry: {
      maximumAttempts: 3,
      initialInterval: "5 seconds",
      backoffCoefficient: 2,
    },
  });

export async function annotationWorkflow(batchId: number): Promise<void> {
  await prepareAnnotationDataset(batchId);
  await assignAnnotationTask(batchId);
  await runStructuredAnnotation(batchId);
  await validateAnnotationQuality(batchId);
  await publishAnnotations(batchId);
}
