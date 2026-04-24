import dicomParser from "dicom-parser";

export interface DicomConversionResult {
  base64: string;
  mimeType: "image/png";
  previewUrl: string;
  metadata: {
    patientName?: string;
    modality?: string;
    studyDate?: string;
    rows?: number;
    cols?: number;
  };
}

function getTag(dataset: dicomParser.DataSet, tag: string): string | undefined {
  try {
    return dataset.string(tag) ?? undefined;
  } catch {
    return undefined;
  }
}

export async function convertDicomToImage(file: File): Promise<DicomConversionResult> {
  const arrayBuffer = await file.arrayBuffer();
  const byteArray = new Uint8Array(arrayBuffer);

  let dataset: dicomParser.DataSet;
  try {
    dataset = dicomParser.parseDicom(byteArray, { untilTag: undefined });
  } catch (err) {
    throw new Error("Could not parse DICOM file. The file may be corrupted or not a valid DICOM.");
  }

  const transferSyntax = getTag(dataset, "x00020010");
  const UNCOMPRESSED_TRANSFER_SYNTAXES = new Set([
    "1.2.840.10008.1.2",
    "1.2.840.10008.1.2.1",
    "1.2.840.10008.1.2.2",
    "1.2.840.10008.1.2.1.99",
  ]);
  if (transferSyntax && !UNCOMPRESSED_TRANSFER_SYNTAXES.has(transferSyntax.trim())) {
    throw new Error(
      `Compressed DICOM is not supported (Transfer Syntax: ${transferSyntax.trim()}). ` +
      "Please export the image as uncompressed DICOM, JPEG, or PNG from your DICOM viewer."
    );
  }

  const rows = dataset.uint16("x00280010");
  const cols = dataset.uint16("x00280011");

  if (!rows || !cols) {
    throw new Error("DICOM file does not contain valid image dimensions.");
  }

  const bitsAllocated = dataset.uint16("x00280100") ?? 8;
  const samplesPerPixel = dataset.uint16("x00280002") ?? 1;
  const pixelRepresentation = dataset.uint16("x00280103") ?? 0;

  const pixelDataElement = dataset.elements.x7fe00010;
  if (!pixelDataElement) {
    throw new Error("DICOM file does not contain pixel data (x7fe00010). Compressed or encapsulated DICOM is not supported.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create canvas context.");

  const imageData = ctx.createImageData(cols, rows);
  const pixels = imageData.data;

  const numPixels = rows * cols;
  let minVal = Infinity;
  let maxVal = -Infinity;

  if (samplesPerPixel === 3) {
    const rawOffset = pixelDataElement.dataOffset;
    for (let i = 0; i < numPixels; i++) {
      pixels[i * 4 + 0] = byteArray[rawOffset + i * 3 + 0];
      pixels[i * 4 + 1] = byteArray[rawOffset + i * 3 + 1];
      pixels[i * 4 + 2] = byteArray[rawOffset + i * 3 + 2];
      pixels[i * 4 + 3] = 255;
    }
  } else {
    const rawValues: number[] = new Array(numPixels);

    if (bitsAllocated === 16) {
      const rawOffset = pixelDataElement.dataOffset;
      for (let i = 0; i < numPixels; i++) {
        let val: number;
        if (pixelRepresentation === 1) {
          const unsigned = byteArray[rawOffset + i * 2] | (byteArray[rawOffset + i * 2 + 1] << 8);
          val = unsigned >= 32768 ? unsigned - 65536 : unsigned;
        } else {
          val = byteArray[rawOffset + i * 2] | (byteArray[rawOffset + i * 2 + 1] << 8);
        }
        rawValues[i] = val;
        if (val < minVal) minVal = val;
        if (val > maxVal) maxVal = val;
      }
    } else {
      const rawOffset = pixelDataElement.dataOffset;
      for (let i = 0; i < numPixels; i++) {
        const val = byteArray[rawOffset + i];
        rawValues[i] = val;
        if (val < minVal) minVal = val;
        if (val > maxVal) maxVal = val;
      }
    }

    const windowCenter = dataset.intString("x00281050");
    const windowWidth = dataset.intString("x00281051");

    let lo: number;
    let hi: number;

    if (windowCenter !== undefined && windowWidth !== undefined && windowWidth > 0) {
      lo = windowCenter - windowWidth / 2;
      hi = windowCenter + windowWidth / 2;
    } else {
      lo = minVal;
      hi = maxVal;
    }

    const range = hi - lo || 1;

    for (let i = 0; i < numPixels; i++) {
      const normalized = Math.max(0, Math.min(255, Math.round(((rawValues[i] - lo) / range) * 255)));
      pixels[i * 4 + 0] = normalized;
      pixels[i * 4 + 1] = normalized;
      pixels[i * 4 + 2] = normalized;
      pixels[i * 4 + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const previewUrl = canvas.toDataURL("image/png");
  const base64 = previewUrl.split(",")[1];

  const metadata: DicomConversionResult["metadata"] = {
    patientName: getTag(dataset, "x00100010"),
    modality: getTag(dataset, "x00080060"),
    studyDate: getTag(dataset, "x00080020"),
    rows,
    cols,
  };

  return { base64, mimeType: "image/png", previewUrl, metadata };
}
