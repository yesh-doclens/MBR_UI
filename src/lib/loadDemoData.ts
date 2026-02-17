import Papa from "papaparse";

function processBatchPdfData(csvText: string, jsonData: any) {
  const parsedCsv = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
  }).data as any[];

  const records = parsedCsv.map((row, idx) => ({
    ...row,
    row_id: idx,
  }));

  const metadata = {
    content_hash: "GP2-demo-hash",
    record_count: records.length,
  };

  return { records, metadata };
}

function parseAndFormatData(records: any[], pdfName: string) {
  return records.map((r) => ({
    page: Number(r.page ?? 0),
    label: r.label ?? "Unknown",
    confidence: Number(r.confidence ?? 0),
    source_pdf: pdfName,
  }));
}

function saveToCache(key: string, data: any) {
  localStorage.setItem(key, JSON.stringify(data));
}

function checkUserCache(key: string) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}

function cleanDict(obj: any) {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, v]) => v !== null && v !== undefined
    )
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      resolve((reader.result as string).split(",")[1]);
    reader.readAsDataURL(blob);
  });
}

/**
 * JS equivalent of:
 * @app.post("/load-demo-data")
 */

export async function loadDemoData() {
  try {
    console.log("Loading demo data...");

    // === Define paths (public replaces filesystem) ===
    const pdfUrl =
      "/demo/GP2.pdf";
    const csvUrl =
      "/demo/GP2 Page Classification - Sheet1.csv";
    const jsonUrl =
      "/demo/b98d314f-2b46-49f3-9986-1dc7249cb449__document_uuid__GP2.json";

    console.log("Checking files:", pdfUrl, csvUrl, jsonUrl);

    // === Read files (fetch replaces Path + read_bytes) ===
    const [pdfRes, csvRes, jsonRes] = await Promise.all([
      fetch(pdfUrl),
      fetch(csvUrl),
      fetch(jsonUrl),
    ]);

    if (!pdfRes.ok || !csvRes.ok || !jsonRes.ok) {
      throw new Error("Demo files not found");
    }

    console.log("Reading files...");
    const pdfBlob = await pdfRes.blob();
    const csvText = await csvRes.text();
    const jsonData = await jsonRes.json();

    console.log("Files loaded");

    // === Convert PDF to base64 (matches backend response) ===
    const pdfBase64 = await blobToBase64(pdfBlob);

    // === process_batch_pdf_data ===
    console.log("Processing batch data...");
    const { records, metadata } =
      processBatchPdfData(csvText, jsonData);

    console.log("Batch processing complete");

    let data: any[] = [];
    let user_data: any = null;

    // === parse_and_format_data ===
    if (records.length > 0) {
      console.log("Formatting records...");
      data = parseAndFormatData(records, "GP2.pdf");

      // === save_to_cache ===
      if (metadata.content_hash) {
        saveToCache(metadata.content_hash, data);
        user_data = checkUserCache(metadata.content_hash);
      }
    }

    console.log("Returning response...");

    return {
      data,
      user_data,
      metadata: cleanDict(metadata),
      files: {
        pdf: pdfBase64,
        pdf_name: "GP2.pdf",
        csv_name: "GP2 Page Classification.csv",
        json_name: "GP2 Textract Blocks.json",
      },
    };
  } catch (e: any) {
    console.error(e);
    throw new Error(e.message ?? "Failed to load demo data");
  }
}
