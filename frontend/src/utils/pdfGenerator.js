import toast from "react-hot-toast";
import { generatePDF } from "@/api/helpers/pdf";

/**
 * Trigger an immediate browser file download for a generated PDF response.
 * Prefers inline `pdf_base64` (avoids popup blockers & cross-origin S3 download issues)
 * and falls back to an anchor link for `pdf_url` when base64 is omitted.
 */
export const downloadGeneratedPdf = (response, fallbackFileName = "export.pdf") => {
  if (typeof window === "undefined" || !response) return false;
  const pdfData = response?.code === 200 ? response?.data : response;
  if (!pdfData) return false;

  const rawName = fallbackFileName || pdfData.pdf_filename?.split("/").pop() || "export.pdf";
  const fileName = rawName.toLowerCase().endsWith(".pdf") ? rawName : `${rawName}.pdf`;

  if (pdfData.pdf_base64) {
    const binary = atob(pdfData.pdf_base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "application/pdf" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    return true;
  }

  const pdfUrl = pdfData?.pdf_url;
  if (pdfUrl) {
    const a = document.createElement("a");
    a.href = pdfUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  }

  return false;
};

/**
 * Generate PDF with toast notifications
 * @param {Object} params - PDF generation parameters
 * @param {Array} params.data - Array of data objects (required, min 1)
 * @param {string} [params.pdf_name] - Name for the PDF file (optional)
 * @param {Object} [params.headers] - Custom headers object (optional)
 * @param {string} [params.title] - PDF title (optional)
 * @param {string} [params.size] - PDF size: "xs" | "sm" | "md" | "lg" (default: "md")
 * @param {string} [params.orientation] - PDF orientation: "portrait" | "landscape" (default: "landscape")
 * @param {string} [params.margin_size] - Margin size in format "15mm", "10px", etc. (default: "15mm")
 * @param {string} [params.s3_folder] - S3 folder name (default: "pdfs")
 * @returns {Promise} Promise that resolves with PDF generation response
 */
export const generatePDFWithToast = (params) => {
  return toast.promise(generatePDF(params), {
    loading: "PDF Generating",
    success: (response) => {
      // Handle both response structures: { code: 200, data: {...} } or direct response
      const pdfData = response.code === 200 ? response.data : response;

      if (response.code === 200 || pdfData?.pdf_url || pdfData?.pdf_base64) {
        const recordCount = pdfData?.record_count || 0;
        return `PDF generated successfully! ${recordCount} record${
          recordCount !== 1 ? "s" : ""
        } processed.`;
      }
      throw new Error(
        response.msg || response.message || "Failed to generate PDF"
      );
    },
    error: (err) => {
      console.error("PDF generation error:", err);
      return err.msg || err.message || "Error generating PDF";
    },
  });
};
