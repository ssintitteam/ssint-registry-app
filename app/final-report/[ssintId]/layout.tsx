"use client";

import { useEffect, useRef, useState } from "react";
import {
  TradingCardProvider,
  useTradingCard,
} from "./context/TradingCardContext";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import { Download } from "lucide-react";
import { useParams } from "next/navigation";
import { RegistryHeader, RegistryMessage } from "../../registry-chrome";
import styles from "../../registry-theme.module.css";

export interface DetailsForReport {
  ssint_id: string;
  grading_data_front: string;
  grading_data_back: string;
  frontImageUrl: string;
  backImageUrl: string;
}

export interface DataFromDB {
  certDetails: DetailsForReport;
}

export interface JsonParsedData {
  ssint_id: string;
  grading_data_front: {
    card_side: string;
    card_details: TradingCardForDB;
    damage_details: GradingData;
    grading_result: GradeResult;
  };
  grading_data_back: {
    card_side: string;
    card_details: TradingCardForDB;
    damage_details: GradingData;
    grading_result: GradeResult;
  };
  frontImageUrl: string;
  backImageUrl: string;
}

export interface GradingData {
  corner: {
    numberOfDamages: number;
    majorDamages: number;
    minorDamages: number;
    majorPlusDamages: number;
  };
  surface: {
    numberOfDamages: number;
    majorDamages: number;
    minorDamages: number;
    majorPlusDamages: number;
  };
  edge: {
    numberOfDamages: number;
    majorDamages: number;
    minorDamages: number;
    majorPlusDamages: number;
  };
  centering: number;
  centeringRatio: {
    front: string; // e.g. "55/45"
    back: string; // e.g. "60/40"
  };
}

export interface TradingCardForDB {
  cardName: string;
  cardNumber: string;
  cardSet: string;
  cardYear: number;
  type1?: string;
  type2?: string;
  type3?: string;
  gradeName: string;
  grade: number | null;
  cardPublisher: string;
  additionalInfo?: string;
}

export interface GradeResult {
  finalGrade: number;
  condition: string;
  breakdown: {
    corner: number;
    surface: number;
    edge: number;
    centering: number;
  };
}

export default function AddReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TradingCardProvider>
      <AddReportLayoutInner>{children}</AddReportLayoutInner>
    </TradingCardProvider>
  );
}

function AddReportLayoutInner({ children }: { children: React.ReactNode }) {
  const { gradedTradingCard, setGradedTradingCard } = useTradingCard();
  const params = useParams<{ ssintId: string }>();
  const ssintId = params?.ssintId;
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "missing" | "failed">("loading");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "busy" | "failed">("idle");

  useEffect(() => {
    const id = ssintId?.trim();
    if (!id) {
      setLoadStatus("missing");
      return;
    }
    const controller = new AbortController();
    setLoadStatus("loading");
    async function loadReport() {
      try {
        const response = await fetch("/api/get-final-data/" + encodeURIComponent(id), {signal: controller.signal});
        if (controller.signal.aborted) return;
        if (response.status === 404) {
          setLoadStatus("missing");
          return;
        }
        if (!response.ok) throw new Error("Report request failed");
        const {certDetails} = (await response.json()) as DataFromDB;
        if (controller.signal.aborted) return;
        if (!certDetails) {
          setLoadStatus("missing");
          return;
        }
        setGradedTradingCard({
          ssint_id: certDetails.ssint_id,
          grading_data_front: JSON.parse(certDetails.grading_data_front),
          grading_data_back: JSON.parse(certDetails.grading_data_back),
          frontImageUrl: certDetails.frontImageUrl,
          backImageUrl: certDetails.backImageUrl,
        });
        setLoadStatus("ready");
      } catch {
        if (!controller.signal.aborted) setLoadStatus("failed");
      }
    }
    void loadReport();
    return () => controller.abort();
  }, [ssintId, setGradedTradingCard]);

  const reportRef = useRef<HTMLDivElement>(null);

  async function downloadPDF() {
    const element = reportRef.current;
    if (!element || pdfStatus === "busy") return;
    setPdfStatus("busy");
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#fff",
        // The standard renderer keeps the report bounds and embeds same-origin publisher marks.
        foreignObjectRendering: false,
        onclone: (_document, reportCopy) => {
          // Canvas capture does not support text clipped to a gradient.
          // Replace it with legible solid ink in the export only.
          for (const title of reportCopy.querySelectorAll<HTMLElement>(".bg-clip-text")) {
            title.style.setProperty("background", "none", "important");
            title.style.setProperty("color", "#263b63", "important");
            title.style.setProperty("-webkit-text-fill-color", "#263b63", "important");
          }
        },
      });
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? "landscape" : "portrait",
        unit: "px",
        format: [canvas.width, canvas.height],
      });
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save("report.pdf");
      setPdfStatus("idle");
    } catch {
      setPdfStatus("failed");
    }
  }

  if (loadStatus === "missing") return <RegistryMessage title="No grading report available" description="Some SSINT IDs have a certificate without a digital defect report." />;
  if (loadStatus === "failed") return <RegistryMessage title="Report temporarily unavailable" description="Please try opening the grading report again in a moment." />;
  if (loadStatus === "loading" || !gradedTradingCard) {
    return <div role="status"><RegistryMessage title="Loading grading report" description="Fetching the SSINT grading breakdown." /></div>;
  }
  return (
    <div className={styles.shell}>
      <RegistryHeader />
      <main className={styles.surface}>
        <div className={styles.reportHeader}>
          <div>
            <p className={styles.eyebrow}>SSINT Registry · {ssintId}</p>
            <h1>Grading report</h1>
          </div>
          <button type="button" className={styles.btn} onClick={downloadPDF} disabled={pdfStatus === "busy"}>
            <Download size={17} aria-hidden="true" />{pdfStatus === "busy" ? "Preparing PDF…" : "Download PDF"}
          </button>
        </div>
        {pdfStatus === "failed" && <p role="alert" className={styles.help}>The PDF could not be created. Please try again.</p>}
        <div ref={reportRef} id="report-content" className={styles.reportPrint}>{children}</div>
      </main>
    </div>
  );
}
