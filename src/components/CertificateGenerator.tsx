import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { CERT_COLOURS as C, DISCLAIMER, PAGE, nameSize, wrapText } from "@/lib/certificates/artwork";

interface CertificateProps {
  userName: string;
  courseTitle: string;
  completionDate: string;
  certificateId: string;
  pansyMessage: string;
  fileName: string;
}

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Helvetica, Arial, sans-serif";
const LEAF = "M0 0 C3 -2.4 7 -2.4 10 0 C7 2.4 3 2.4 0 0 Z";

/** A small sprig of leaves and buds for the corners. */
function Sprig({ transform }: { transform: string }) {
  const leaves = [
    { x: 6, y: -1.2, r: -40, c: C.sage },
    { x: 11, y: -2.2, r: 35, c: C.sage },
    { x: 17, y: -3.4, r: -45, c: C.blush },
    { x: 23, y: -4.4, r: 30, c: C.sage },
    { x: 29, y: -5.4, r: -35, c: C.sage },
  ];
  return (
    <g transform={transform}>
      <path d="M0 0 C10 -1 22 -3 36 -7" stroke={C.sage} strokeWidth={0.5} fill="none" />
      {leaves.map((leaf) => (
        <path key={leaf.x} d={LEAF} fill={leaf.c} opacity={0.75} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r}) scale(0.7)`} />
      ))}
      <circle cx={36.5} cy={-7.2} r={1.6} fill={C.blush} />
      <circle cx={36.5} cy={-7.2} r={0.6} fill={C.gold} />
    </g>
  );
}

/** Reads the logo as data so the same drawing works on screen and inside the PDF. */
function useLogoData() {
  const [data, setData] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    fetch("/bloom-logo-mark.png")
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          }),
      )
      .then((url) => active && setData(url))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  return data;
}

function svgToJpeg(svg: SVGSVGElement, width: number, height: number): Promise<string> {
  const markup = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No canvas"));
      ctx.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not draw the certificate"));
    };
    image.src = url;
  });
}

/** The She Blooms Wealth certificate: ivory, plum type, a thin gold border and botanical corners, with a PDF download. */
export function CertificateGenerator({ userName, courseTitle, completionDate, certificateId, pansyMessage, fileName }: CertificateProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const logo = useLogoData();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(false);
  const message = wrapText(`“${pansyMessage}”`, 82);
  const disclaimer = wrapText(DISCLAIMER, 118);
  const cx = PAGE.width / 2;

  const download = async () => {
    if (!svgRef.current) return;
    setBusy(true);
    setProblem(false);
    try {
      const image = await svgToJpeg(svgRef.current, 3508, 2480);
      const { default: jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      pdf.addImage(image, "JPEG", 0, 0, PAGE.width, PAGE.height);
      pdf.setProperties({ title: `${courseTitle} - She Blooms Wealth certificate of completion`, author: "She Blooms Wealth" });
      pdf.save(fileName);
    } catch {
      setProblem(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="overflow-hidden rounded-2xl shadow-[var(--bloom-shadow)]">
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          xmlnsXlink="http://www.w3.org/1999/xlink"
          viewBox={`0 0 ${PAGE.width} ${PAGE.height}`}
          width="100%"
          role="img"
          aria-label={`Certificate of completion in ${courseTitle} for ${userName}`}
          style={{ display: "block" }}
        >
          <rect width={PAGE.width} height={PAGE.height} fill={C.ivory} />
          <rect x={10} y={10} width={PAGE.width - 20} height={PAGE.height - 20} fill="none" stroke={C.gold} strokeWidth={0.6} />
          <rect x={12.5} y={12.5} width={PAGE.width - 25} height={PAGE.height - 25} fill="none" stroke={C.gold} strokeWidth={0.2} />
          <Sprig transform="translate(20 30)" />
          <Sprig transform={`translate(${PAGE.width - 20} ${PAGE.height - 30}) rotate(180)`} />

          {logo && <image href={logo} xlinkHref={logo} x={cx - 10} y={19} width={20} height={20} />}
          <text x={cx} y={46} textAnchor="middle" fontFamily={SANS} fontSize={3.6} letterSpacing={1.2} fill={C.plum}>
            SHE BLOOMS WEALTH
          </text>
          <text x={cx} y={61} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={11} fill={C.plum}>
            Certificate of Completion
          </text>
          <text x={cx} y={74} textAnchor="middle" fontFamily={SANS} fontSize={3.8} fill={C.muted}>
            This certifies that
          </text>
          <text x={cx} y={89} textAnchor="middle" fontFamily={SERIF} fontSize={nameSize(userName)} fill={C.plum}>
            {userName}
          </text>
          <line x1={cx - 52} x2={cx + 52} y1={94} y2={94} stroke={C.gold} strokeWidth={0.35} />
          <text x={cx} y={103} textAnchor="middle" fontFamily={SANS} fontSize={3.8} fill={C.muted}>
            has completed the educational course
          </text>
          <text x={cx} y={116} textAnchor="middle" fontFamily={SERIF} fontWeight="bold" fontSize={11} fill={C.plum}>
            {courseTitle}
          </text>
          {message.map((line, index) => (
            <text key={line} x={cx} y={128 + index * 5.2} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={3.8} fill={C.muted}>
              {line}
            </text>
          ))}
          <text x={cx} y={130 + message.length * 5.2} textAnchor="middle" fontFamily={SANS} fontSize={3.2} fill={C.plum}>
            Pansy, your AI money companion at She Blooms Wealth
          </text>

          <text x={36} y={166} fontFamily={SANS} fontSize={2.8} letterSpacing={0.4} fill={C.muted}>
            DATE OF COMPLETION
          </text>
          <text x={36} y={172.5} fontFamily={SERIF} fontSize={4.4} fill={C.plum}>
            {completionDate}
          </text>
          <line x1={36} x2={96} y1={175} y2={175} stroke={C.gold} strokeWidth={0.25} />
          <text x={PAGE.width - 36} y={166} textAnchor="end" fontFamily={SANS} fontSize={2.8} letterSpacing={0.4} fill={C.muted}>
            CERTIFICATE ID
          </text>
          <text x={PAGE.width - 36} y={172.5} textAnchor="end" fontFamily={SERIF} fontSize={4.4} fill={C.plum}>
            {certificateId}
          </text>
          <line x1={PAGE.width - 96} x2={PAGE.width - 36} y1={175} y2={175} stroke={C.gold} strokeWidth={0.25} />

          {disclaimer.map((line, index) => (
            <text key={line} x={cx} y={186 + index * 3.8} textAnchor="middle" fontFamily={SANS} fontSize={2.5} fill={C.muted}>
              {line}
            </text>
          ))}
        </svg>
      </div>

      <div className="mt-5 flex flex-col items-center gap-2">
        <button
          onClick={download}
          disabled={busy || !logo}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />}
          Download PDF
        </button>
        {problem && <p className="text-sm text-foreground">We couldn&apos;t make the PDF just now. Please try again.</p>}
      </div>
    </div>
  );
}
