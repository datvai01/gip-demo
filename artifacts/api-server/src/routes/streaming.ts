import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/streaming/topics", (_req, res): void => {
  const topics = [
    { id: "t1", name: "dicom.ingest.raw", vendor: "IQVIA", partitions: 12, messagesPerHour: 4820, consumerLag: 42, status: "healthy", bytesPerSec: 18200 },
    { id: "t2", name: "dicom.ingest.raw", vendor: "Covance", partitions: 8, messagesPerHour: 3105, consumerLag: 18, status: "healthy", bytesPerSec: 12400 },
    { id: "t3", name: "dicom.deidentify.out", vendor: "ALL", partitions: 16, messagesPerHour: 7200, consumerLag: 125, status: "warning", bytesPerSec: 28900 },
    { id: "t4", name: "dicom.validate.results", vendor: "ALL", partitions: 8, messagesPerHour: 6950, consumerLag: 9, status: "healthy", bytesPerSec: 5600 },
    { id: "t5", name: "fair.metadata.scored", vendor: "ALL", partitions: 6, messagesPerHour: 6890, consumerLag: 0, status: "healthy", bytesPerSec: 9800 },
    { id: "t6", name: "ai.inference.triggers", vendor: "ALL", partitions: 4, messagesPerHour: 1240, consumerLag: 77, status: "warning", bytesPerSec: 3200 },
    { id: "t7", name: "lakehouse.commit.events", vendor: "ALL", partitions: 8, messagesPerHour: 6720, consumerLag: 5, status: "healthy", bytesPerSec: 11100 },
    { id: "t8", name: "audit.trail.stream", vendor: "ALL", partitions: 4, messagesPerHour: 2340, consumerLag: 0, status: "healthy", bytesPerSec: 1400 },
    { id: "t9", name: "dicom.ingest.raw", vendor: "BioClinica", partitions: 6, messagesPerHour: 1870, consumerLag: 211, status: "degraded", bytesPerSec: 7300 },
    { id: "t10", name: "clinical.linkage.events", vendor: "ALL", partitions: 4, messagesPerHour: 890, consumerLag: 14, status: "healthy", bytesPerSec: 2100 },
  ];
  res.json(topics);
});

router.get("/streaming/summary", (_req, res): void => {
  res.json({
    totalEventsPerHour: 35025,
    avgConsumerLagMs: 49,
    activeTopics: 10,
    healthyTopics: 7,
    warningTopics: 2,
    degradedTopics: 1,
    totalBytesPerSec: 100000,
    uptime: 99.93,
  });
});

router.get("/streaming/throughput", (_req, res): void => {
  const now = Date.now();
  const data = Array.from({ length: 24 }, (_, i) => {
    const base = 3000 + Math.sin(i / 4) * 800;
    return {
      hour: `${String(i).padStart(2, "0")}:00`,
      ingest: Math.round(base + Math.random() * 400),
      validated: Math.round(base * 0.97 + Math.random() * 300),
      lakehouse: Math.round(base * 0.94 + Math.random() * 250),
      ts: now - (23 - i) * 3600000,
    };
  });
  res.json(data);
});

export default router;
