import axios from "axios";
import { loadDemoData } from "./loadDemoData";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://mbr-api-tjw0.onrender.com";

export const api = {
  extractBill: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axios.post(`${API_BASE_URL}/extract-bill`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  extractMultiple: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const response = await axios.post(`${API_BASE_URL}/extract-multiple`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  highlightPdf: async (file: File | string, page: number, geometry?: any) => {
    const formData = new FormData();
    if (typeof file === "string") {
      // If it's a URL or path, we'd need to handle it differently, 
      // but for now the API expects the file bytes.
      // This is a placeholder for future logic.
    } else {
      formData.append("file", file);
    }
    formData.append("page", page.toString());
    if (geometry) {
      formData.append("geometry", JSON.stringify(geometry));
    }
    const response = await axios.post(`${API_BASE_URL}/highlight-pdf`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  extractBatchPdf: async (pdf: File, csv: File, json: File) => {
    const formData = new FormData();
    formData.append("pdf_file", pdf);
    formData.append("csv_file", csv);
    formData.append("json_file", json);
    const response = await axios.post(`${API_BASE_URL}/extract-batch-pdf`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  saveUserEdits: async (contentHash: string, records: any[]) => {
    const response = await axios.post(`${API_BASE_URL}/save-user-edits`, {
      content_hash: contentHash,
      records: records,
    });
    return response.data;
  },

  loadDemoData: async () => {
    const response = await axios.post(`${API_BASE_URL}/load-demo-data`);
    // const response = await loadDemoData();
    return response.data;
  },
};
