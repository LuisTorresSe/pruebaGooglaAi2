import React, { useState, useEffect } from 'react';
import { X, Printer, Check, ShieldCheck, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { 
  PacienteDetalleDto 
} from '../../../../types';
import { LogoINSN } from '../../../../../../components/brand/LogoINSN';
import { 
  FiliacionTiemposData,
  AntecedentesEnfermedadState,
  ExamenIngresoState,
  EpicrisisFormData,
  InterconsultaItem,
  TratamientoItem,
  ProcedimientoItem,
  DiagnosticoItem
} from '../types';

interface VisorImpresionINSNProps {
  isOpen: boolean;
  onClose: () => void;
  paciente?: PacienteDetalleDto;
  filiacionData: FiliacionTiemposData;
  antecedentesEnfermedad: AntecedentesEnfermedadState;
  examenIngreso: ExamenIngresoState;
  formData: EpicrisisFormData;
  interconsultas: InterconsultaItem[];
  tratamientosRecibidos: TratamientoItem[];
  procedimientosTerapeuticos: ProcedimientoItem[];
  diagnosticosAlta: DiagnosticoItem[];
  altasNutricionales: string[];
  isTratanteSigned: boolean;
  signedTratanteDni: string;
}

export function VisorImpresionINSN({
  isOpen,
  onClose,
  paciente,
  filiacionData,
  antecedentesEnfermedad,
  examenIngreso,
  formData,
  interconsultas,
  tratamientosRecibidos,
  procedimientosTerapeuticos,
  diagnosticosAlta,
  altasNutricionales,
  isTratanteSigned,
  signedTratanteDni,
}: VisorImpresionINSNProps) {
  const [customSignature, setCustomSignature] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('insn_custom_signature');
      if (stored && stored.startsWith('data:image/')) {
        setCustomSignature(stored);
      } else {
        setCustomSignature(null);
      }
    } catch (err) {
      console.warn('Error reading signature:', err);
    }
  }, []);

  if (!isOpen) return null;

  // Fallback defaults representing the handwritten scanned form
  const getVal = (val: string | null | undefined, fallback: string) => {
    return val?.trim() ? val : fallback;
  };

  // Helper to format any date string elegantly into Day/Month/Year (DD/MM/YYYY)
  const formatDateToSpanishVal = (dateStr: string | null | undefined, fallback: string) => {
    const rawVal = getVal(dateStr, fallback);
    if (!rawVal) return '';
    const trimmed = rawVal.trim();
    if (!trimmed) return '';

    // If matches YYYY-MM-DD
    if (trimmed.match(/^\d{4}-\d{2}-\d{2}/)) {
      const parts = trimmed.split('T')[0].split('-');
      const year = parts[0];
      const month = parts[1];
      const day = parts[2];
      return `${day}/${month}/${year}`;
    }

    // If matches DD/MM/YYYY
    if (trimmed.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
      return trimmed;
    }

    // If matches DD/MM/YY, convert to 4 digit year
    if (trimmed.match(/^\d{1,2}\/\d{1,2}\/\d{2}$/)) {
      const parts = trimmed.split('/');
      const d = parts[0].padStart(2, '0');
      const m = parts[1].padStart(2, '0');
      return `${d}/${m}/20${parts[2]}`;
    }

    // General Date object fallback
    try {
      const d = new Date(trimmed);
      if (!isNaN(d.getTime())) {
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
      }
    } catch (e) {
      // Keep original
    }

    return trimmed;
  };

  // Extract names for bottom grid
  const fullNombre = getVal(paciente?.nombreCompleto, "AITANA VALENTINA JUSTO SALDAÑA");
  const nombreParts = fullNombre.split(' ');
  const nombresText = nombreParts.slice(0, 2).join(' ');
  const apellidosText = nombreParts.slice(2).join(' ');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    
    // Backup original methods and tags to restore them postgeneration to prevent pollution
    const originalGetPropertyValue = CSSStyleDeclaration.prototype.getPropertyValue;
    const originalGetComputedStyle = window.getComputedStyle;
    const stylesToRestore: { element: HTMLStyleElement; originalText: string }[] = [];
    
    // Helper to parse percentages safely (e.g. "62%" as 0.62)
    const parseValueWithPercent = (str: string, maxVal: number = 1): number => {
      if (!str) return 0;
      const cleaned = str.trim();
      if (cleaned.endsWith('%')) {
        return (parseFloat(cleaned) / 100) * maxVal;
      }
      return parseFloat(cleaned);
    };

    // Ultraaccurate oklch to sRGB converter to guarantee visual colors in pdf
    const oklchToRgb = (oklchStr: string): string => {
      try {
        const inner = oklchStr.replace(/oklch\((.*)\)/i, '$1').trim();
        if (!inner) return 'rgb(15, 23, 42)'; // Safe dark default
        
        // Split by whitespace, commas, or slashes
        const parts = inner.split(/[\s,\/]+/).filter(Boolean);
        if (parts.length >= 3) {
          const lStr = parts[0];
          const cStr = parts[1];
          const hStr = parts[2];
          const aStr = parts[3] || '1';
          
          let l = parseValueWithPercent(lStr, 1);
          let c = parseFloat(cStr);
          let h = hStr.toLowerCase() === 'none' ? 0 : parseFloat(hStr);
          let a = parseValueWithPercent(aStr, 1);
          
          if (isNaN(l)) l = 0;
          if (isNaN(c)) c = 0;
          if (isNaN(h)) h = 0;
          if (isNaN(a)) a = 1;
          
          // OKLCH to OKLAB
          const hRad = (h * Math.PI) / 180;
          const a_ = c * Math.cos(hRad);
          const b_ = c * Math.sin(hRad);
          
          // OKLAB to LMS
          const l_ = l + 0.3963377774 * a_ + 0.2158037573 * b_;
          const m_ = l - 0.1055613458 * a_ - 0.0638541167 * b_;
          const s_ = l - 0.0894841775 * a_ - 1.2914855414 * b_;
          
          // LMS to linear RGB
          const l3 = l_ * l_ * l_;
          const m3 = m_ * m_ * m_;
          const s3 = s_ * s_ * s_;
          
          const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
          const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
          const b = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;
          
          // Gamma correction to standard sRGB
          const gamma = (v: number) => v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
          
          const R = Math.max(0, Math.min(255, Math.round(gamma(r) * 255)));
          const G = Math.max(0, Math.min(255, Math.round(gamma(g) * 255)));
          const B = Math.max(0, Math.min(255, Math.round(gamma(b) * 255)));
          
          return a < 1 ? `rgba(${R}, ${G}, ${B}, ${a})` : `rgb(${R}, ${G}, ${B})`;
        }
      } catch (e) {
        console.warn("Error converting oklch color", e);
      }
      return 'rgb(15, 23, 42)'; // Safe slate-900 equivalent default for text
    };

    // Ultraaccurate oklab to sRGB converter to guarantee visual colors in pdf
    const oklabToRgb = (oklabStr: string): string => {
      try {
        const inner = oklabStr.replace(/oklab\((.*)\)/i, '$1').trim();
        if (!inner) return 'rgb(15, 23, 42)';
        
        const parts = inner.split(/[\s,\/]+/).filter(Boolean);
        if (parts.length >= 3) {
          const lStr = parts[0];
          const aStr = parts[1];
          const bStr = parts[2];
          const alphaStr = parts[3] || '1';
          
          let compL = parseValueWithPercent(lStr, 1);
          let compA = parseFloat(aStr);
          let compB = parseFloat(bStr);
          let alpha = parseValueWithPercent(alphaStr, 1);
          
          if (isNaN(compL)) compL = 0;
          if (isNaN(compA)) compA = 0;
          if (isNaN(compB)) compB = 0;
          if (isNaN(alpha)) alpha = 1;
          
          // OKLAB to LMS
          const l_ = compL + 0.3963377774 * compA + 0.2158037573 * compB;
          const m_ = compL - 0.1055613458 * compA - 0.0638541167 * compB;
          const s_ = compL - 0.0894841775 * compA - 1.2914855414 * compB;
          
          // LMS to linear RGB
          const l3 = l_ * l_ * l_;
          const m3 = m_ * m_ * m_;
          const s3 = s_ * s_ * s_;
          
          const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
          const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
          const b = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;
          
          // Gamma correction to standard sRGB
          const gamma = (v: number) => v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
          
          const R = Math.max(0, Math.min(255, Math.round(gamma(r) * 255)));
          const G = Math.max(0, Math.min(255, Math.round(gamma(g) * 255)));
          const B = Math.max(0, Math.min(255, Math.round(gamma(b) * 255)));
          
          return alpha < 1 ? `rgba(${R}, ${G}, ${B}, ${alpha})` : `rgb(${R}, ${G}, ${B})`;
        }
      } catch (e) {
        console.warn("Error converting oklab color", e);
      }
      return 'rgb(15, 23, 42)';
    };

    try {
      const element = document.getElementById('insn-printable-archive');
      if (!element) {
        alert("Error: No se encontró el área imprimible del documento.");
        setIsGeneratingPdf(false);
        return;
      }

      // Layer 1: Monkeypatch computed style getter so html2canvas reads translated RGB values via getPropertyValue
      CSSStyleDeclaration.prototype.getPropertyValue = function(property: string) {
        const val = originalGetPropertyValue.call(this, property);
        if (val && typeof val === 'string') {
          let cleanVal = val;
          if (cleanVal.includes('oklch')) {
            cleanVal = cleanVal.replace(/oklch\([^\)]+\)/g, (match) => oklchToRgb(match));
          }
          if (cleanVal.includes('oklab')) {
            cleanVal = cleanVal.replace(/oklab\([^\)]+\)/g, (match) => oklabToRgb(match));
          }
          return cleanVal;
        }
        return val;
      };

      // Layer 1.5: Proxy window.getComputedStyle to intercept direct style property access (e.g., .color, .backgroundColor)
      window.getComputedStyle = function(elt, pseudoElt) {
        const style = originalGetComputedStyle(elt, pseudoElt);
        return new Proxy(style, {
          get(target, prop) {
            const val = Reflect.get(target, prop);
            
            if (typeof val === 'function') {
              if (prop === 'getPropertyValue') {
                return function(property: string) {
                  const v = target.getPropertyValue(property);
                  if (typeof v === 'string') {
                    let cleanVal = v;
                    if (cleanVal.includes('oklch')) {
                      cleanVal = cleanVal.replace(/oklch\([^\)]+\)/g, (match) => oklchToRgb(match));
                    }
                    if (cleanVal.includes('oklab')) {
                      cleanVal = cleanVal.replace(/oklab\([^\)]+\)/g, (match) => oklabToRgb(match));
                    }
                    return cleanVal;
                  }
                  return v;
                };
              }
              return val.bind(target);
            }
            
            if (typeof prop === 'string' && typeof val === 'string') {
              let cleanVal = val;
              if (cleanVal.includes('oklch')) {
                cleanVal = cleanVal.replace(/oklch\([^\)]+\)/g, (match) => oklchToRgb(match));
              }
              if (cleanVal.includes('oklab')) {
                cleanVal = cleanVal.replace(/oklab\([^\)]+\)/g, (match) => oklabToRgb(match));
              }
              return cleanVal;
            }
            
            return val;
          }
        });
      };

      // Layer 2: Transform active injected CSS style tags by replacing oklch/oklab statements in-place
      document.querySelectorAll('style').forEach((styleEl) => {
        if (styleEl.textContent && (styleEl.textContent.includes('oklch') || styleEl.textContent.includes('oklab'))) {
          stylesToRestore.push({
            element: styleEl,
            originalText: styleEl.textContent
          });
          let replacedText = styleEl.textContent;
          replacedText = replacedText.replace(/oklch\([^\)]+\)/g, (match) => oklchToRgb(match));
          replacedText = replacedText.replace(/oklab\([^\)]+\)/g, (match) => oklabToRgb(match));
          styleEl.textContent = replacedText;
        }
      });

      // Query all elements with the 'page-break' class inside the container
      const pages = element.querySelectorAll('.page-break');
      
      const pacName = paciente?.nombreCompleto 
        ? paciente.nombreCompleto.toUpperCase().replace(/[^A-Z0-9]/g, '_') 
        : 'F51_EPICRISIS';
      const filename = `INSN_EPICRISIS_${pacName}.pdf`;

      // Create a jsPDF instance representing A4 portrait
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      for (let i = 0; i < pages.length; i++) {
        const pageEl = pages[i] as HTMLElement;
        
        // Render each page-break individually with html2canvas (from html2canvas-pro)
        const canvas = await html2canvas(pageEl, {
          scale: 2.5, // High crisp upscale for beautiful crisp print vectors
          useCORS: true,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.98);
        
        // If not the first page, append a new blank portrait page
        if (i > 0) {
          pdf.addPage();
        }

        // Add the image filling standard A4 dimensions perfectly
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      }

      // Save the generated PDF file
      pdf.save(filename);
    } catch (err: any) {
      console.error(err);
      alert(`No se pudo crear el archivo PDF: ${err.message || err}`);
    } finally {
      // Revert monkeypatch and original stylesheet texts to keep DOM pristine
      CSSStyleDeclaration.prototype.getPropertyValue = originalGetPropertyValue;
      window.getComputedStyle = originalGetComputedStyle;
      stylesToRestore.forEach((item) => {
        if (item.element) {
          item.element.textContent = item.originalText;
        }
      });
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex flex-col items-center p-0 sm:p-4 md:p-6 print:bg-white print:p-0 print:block print:overflow-visible print:relative">
      
      {/* HEADER CONTROL BAR (Hidden in Print) */}
      <div className="w-full max-w-4xl bg-slate-900 text-white rounded-2xl p-4 mb-4 flex items-center justify-between shadow-xl border border-slate-800 print:hidden shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 text-blue-400 rounded-xl">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider">Visor de Formato INSN</h3>
            <p className="text-xs text-slate-400">Epicrisis Oficial F.51 A y F.51 B para impresión física</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={handleDownloadPDF}
            className={`px-4 py-2.5 text-xs font-black rounded-xl shadow-md transition-all flex items-center gap-2 border border-slate-700/50 ${
              isGeneratingPdf 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-slate-800 hover:bg-slate-750 text-white cursor-pointer active:scale-97'
            }`}
          >
            {isGeneratingPdf ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Generando PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Descargar PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-97"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Formato (A4)</span>
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* PRINT CONTAINER holding pages styled EXACTLY like the sheets */}
      <div id="insn-printable-archive" className="w-full max-w-4xl space-y-8 print:space-y-0 print:w-full print:max-w-none print:m-0 print:p-0">
        
        {/* ==================== PAGINA 1: F.51 A ==================== */}
        <div className="bg-white text-slate-900 shadow-2xl p-8 sm:p-12 w-full page-break border border-slate-200 aspect-[1/1.414] flex flex-col justify-between font-serif selection:bg-blue-100 relative print:shadow-none print:border-none print:p-6 print:w-full print:h-[297mm] print:aspect-none">
          
          <div className="space-y-4">
            
            {/* Header: Logo and Institutional Titles */}
            <div className="border-b-2 border-slate-900 pb-2.5 flex justify-between items-end">
              <LogoINSN variant="print" logoSize="sm" />
              <div className="text-right shrink-0">
                <span className="text-[12px] font-sans font-black text-slate-800 tracking-wider">F. 51 A</span>
              </div>
            </div>

            {/* Document Title Flag */}
            <div className="bg-slate-100 border border-slate-305 py-2 text-center my-2">
              <h1 className="text-xl font-bold font-sans tracking-widest text-slate-900 uppercase">EPICRISIS</h1>
            </div>

            {/* Patient & Service Filiacion Grid */}
            <div className="grid grid-cols-12 border-t-2 border-l-2 border-r-2 border-slate-900 text-[11px] font-sans">
              <div className="col-span-8 border-b border-r border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">SERVICIO:</span>
                <span className="font-semibold text-blue-900 italic font-mono pl-1">
                  {getVal(filiacionData.historialServicios[0]?.servicio, "Mediana C")}
                </span>
              </div>
              <div className="col-span-4 border-b border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">Nº H.C.:</span>
                <span className="font-bold text-blue-950 font-mono text-xs pl-1">
                  {getVal(paciente?.historiaClinica, "1944831")}
                </span>
              </div>

              <div className="col-span-8 border-b border-r border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">NOMBRE:</span>
                <span className="font-semibold text-blue-900 italic font-mono pl-1 uppercase text-xs">
                  {getVal(paciente?.nombreCompleto, "AITANA VALENTINA JUSTO SALDAÑA")}
                </span>
              </div>
              <div className="col-span-4 border-b border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">Nº SIS:</span>
                <span className="font-semibold text-blue-900 font-mono pl-1">
                  {getVal(paciente?.numeroSis, "02-93641018")}
                </span>
              </div>

              <div className="col-span-4 border-b border-r border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">EDAD:</span>
                <span className="font-semibold text-blue-900 italic font-mono pl-1">
                  {getVal(paciente?.edadTexto, "2 años")}
                </span>
              </div>
              <div className="col-span-4 border-b border-r border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">SEXO:</span>
                <span className="font-semibold text-blue-900 italic font-mono pl-1">
                  {getVal(paciente?.sexo, "Femenino")}
                </span>
              </div>
              <div className="col-span-4 border-b border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">F. NAC:</span>
                <span className="font-semibold text-blue-900 font-mono pl-1">
                  {formatDateToSpanishVal(paciente?.fechaNacimiento, "06/12/2023")}
                </span>
              </div>

              <div className="col-span-12 border-b border-slate-900 p-1.5 flex gap-1 justify-between">
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500 shrink-0">PROCEDENCIA:</span>
                  <span className="font-semibold text-blue-900 italic font-mono pl-1">
                    {getVal(filiacionData.procedencia, "San Martin de Porres")}
                  </span>
                </div>
                <div className="flex gap-1 text-[10px]">
                  <span className="font-semibold uppercase text-[9px] text-slate-400">Hora:</span>
                  <span className="font-mono text-blue-900 pl-1 pr-6">{getVal(filiacionData.horaProcedencia, "06:30")}</span>
                </div>
              </div>

              <div className="col-span-12 border-b border-slate-900 p-1.5 flex justify-between">
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500 shrink-0">Fecha de Ingreso INSN:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1">
                    {formatDateToSpanishVal(filiacionData.fechaIngresoInsn, "12/02/2026")}
                  </span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500">Hora:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1 pr-6">
                    {getVal(filiacionData.horaIngresoInsn, "13:00")}
                  </span>
                </div>
              </div>

              <div className="col-span-12 border-b border-slate-900 p-1.5 flex justify-between">
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500 shrink-0">Fecha de Ingreso al Servicio:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1">
                    {formatDateToSpanishVal(filiacionData.historialServicios[0]?.fechaIngresoServicio, "13/02/2026")}
                  </span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500">Hora:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1 pr-6">
                    {getVal(filiacionData.historialServicios[0]?.horaIngresoServicio, "11:00")}
                  </span>
                </div>
              </div>

              <div className="col-span-12 border-b border-slate-900 p-1.5 flex justify-between">
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-400 shrink-0">Fecha de Ingreso a otros Servicios:</span>
                  <span className="font-semibold text-slate-400 pl-1">-</span>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold uppercase text-[9px] text-slate-400">Hora:</span>
                  <span className="font-semibold text-slate-400 pl-1 pr-6">-</span>
                </div>
              </div>

              <div className="col-span-12 border-b border-slate-900 p-1.5 grid grid-cols-12 gap-1 justify-between">
                <div className="col-span-4 flex gap-1 border-r border-slate-900 pr-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500 shrink-0">Fecha de alta:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1">
                    {formatDateToSpanishVal(filiacionData.fechaAlta, "16/02/2026")}
                  </span>
                </div>
                <div className="col-span-4 flex gap-1 border-r border-slate-900 pl-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500 shrink-0">Fecha de Egreso:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1">
                    {formatDateToSpanishVal(filiacionData.fechaEgreso, "16/02/2026")}
                  </span>
                </div>
                <div className="col-span-4 flex gap-1 pl-1">
                  <span className="font-bold uppercase text-[9px] text-slate-500">Hora:</span>
                  <span className="font-semibold text-blue-900 font-mono pl-1">
                    {getVal(filiacionData.horaEgreso, "14:00")}
                  </span>
                </div>
              </div>

              <div className="col-span-12 border-b border-slate-900 p-1.5 flex gap-1">
                <span className="font-bold uppercase text-[9px] shrink-0 text-slate-500">Estadía total (días):</span>
                <span className="font-black text-blue-950 font-mono pl-1">
                  {filiacionData.estadiaTotalDias} DIAS
                </span>
              </div>

              {/* Antecedentes block */}
              <div className="col-span-12 border-b border-slate-900 p-2 flex flex-col gap-1 min-h-[50px]">
                <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">ANTECEDENTES:</span>
                <p className="text-blue-900 font-semibold italic text-[11px] font-mono leading-relaxed pl-1 whitespace-pre-line">
                  {antecedentesEnfermedad.antecedentes.length > 0 
                    ? antecedentesEnfermedad.antecedentes.map((a, i) => `${i + 1}. [${a.tipoAntecedente === 1 ? 'Patológico' : a.tipoAntecedente === 5 ? 'Perinatal' : 'Otros'}] ${a.descripcion}`).join('\n')
                    : 'Sin antecedentes de relevancia clínica consignados.'}
                </p>
              </div>

              {/* Enfermedad Actual Narrative Block */}
              <div className="col-span-12 border-b-2 border-slate-900 p-2.5 flex flex-col gap-1 min-h-[140px]">
                <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">ENFERMEDAD ACTUAL (RESUMED):</span>
                <div className="text-blue-900 font-semibold italic text-[10.5px] font-mono leading-tight space-y-1 pl-1">
                  <p><strong className="text-slate-600 not-italic uppercase text-[8px] tracking-widest font-sans">[Relato]:</strong> {getVal(antecedentesEnfermedad.enfermedadActual.descripcion, "Paciente de 2 años con cuadro de 48 horas de evolución de diarrea, vómitos y alzas térmicas.")}</p>
                  <p><strong className="text-slate-600 not-italic uppercase text-[8px] tracking-widest font-sans">[Examen Físico]:</strong> {getVal(antecedentesEnfermedad.enfermedadActual.examenFisico, "Deshidratado moderadamente, pliegue ++, mucosas secas.")}</p>
                  <p><strong className="text-slate-600 not-italic uppercase text-[8px] tracking-widest font-sans">[Exámenes de Apoyo]:</strong> {getVal(antecedentesEnfermedad.enfermedadActual.examenAuxiliar, "Hemograma normal, electrolitos con leve hipopotasemia.")}</p>
                  <p><strong className="text-slate-600 not-italic uppercase text-[8px] tracking-widest font-sans">[Evolución/Tratamiento]:</strong> {getVal(antecedentesEnfermedad.enfermedadActual.evolucionTratamiento, "Respuesta clínica excelente a terapia de hidratación parenteral.")}</p>
                </div>
              </div>

              {/* Examen Clinico al Ingreso Grid with vital signs */}
              <div className="col-span-12 border-b-2 border-slate-900 p-2.5 space-y-2">
                <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">EXAMEN CLINICO AL INGRESO:</span>
                
                {/* Embedded metric boxes from scanned sheet */}
                <div className="grid grid-cols-6 border border-slate-400 text-center font-bold text-[10px] text-slate-700 font-sans select-none my-1">
                  <div className="border-r border-slate-400 p-1 bg-slate-50/50">
                    <div>P (kg)</div>
                    <div className="text-blue-900 font-mono italic text-xs font-semibold mt-0.5">{getVal(examenIngreso.constantesVitales.peso, "-")}</div>
                  </div>
                  <div className="border-r border-slate-400 p-1 bg-slate-50/50">
                    <div>T (cm)</div>
                    <div className="text-blue-900 font-mono italic text-xs font-semibold mt-0.5">{getVal(examenIngreso.constantesVitales.talla, "-")}</div>
                  </div>
                  <div className="border-r border-slate-400 p-1 bg-slate-50/50">
                    <div>FC (lpm)</div>
                    <div className="text-blue-900 font-mono italic text-xs font-semibold mt-0.5">{getVal(examenIngreso.constantesVitales.fc, "-")}</div>
                  </div>
                  <div className="border-r border-slate-400 p-1 bg-slate-50/50">
                    <div>FR (rpm)</div>
                    <div className="text-blue-900 font-mono italic text-xs font-semibold mt-0.5">{getVal(examenIngreso.constantesVitales.fr, "-")}</div>
                  </div>
                  <div className="border-r border-slate-400 p-1 bg-slate-50/50">
                    <div>T (°C)</div>
                    <div className="text-blue-900 font-mono italic text-xs font-semibold mt-0.5">{getVal(examenIngreso.constantesVitales.temperatura, "-")}</div>
                  </div>
                  <div className="p-1 bg-slate-50/50">
                    <div>P.A.</div>
                    <div className="text-blue-900 font-mono italic text-xs font-semibold mt-0.5">{getVal(examenIngreso.constantesVitales.presionArterial, "-")}</div>
                  </div>
                </div>

                <p className="text-blue-900 font-semibold italic text-[11px] font-mono leading-tight pl-1">
                  {examenIngreso.constantesVitales.observaciones || "Afebril, hidratado, ventilando espontáneamente sin ruidos agregados."}
                </p>
              </div>

              {/* Diagnósticos de Ingreso List with CIE 10 */}
              <div className="col-span-12 border-b-2 border-slate-900 p-2 sm:p-2.5">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">DIAGNOSTICO DE INGRESO:</span>
                  <span className="font-black text-[9px] text-slate-550 tracking-widest font-sans mr-[2%]">CIE 10</span>
                </div>
                
                <div className="space-y-1 font-mono text-[11px] font-semibold text-blue-900">
                  {examenIngreso.diagnosticosIngreso.length > 0 ? (
                    examenIngreso.diagnosticosIngreso.map((item, index) => (
                      <div key={index} className="flex justify-between pl-1 border-b border-dashed border-slate-100 pb-0.5">
                        <span className="italic uppercase truncate max-w-[80%]">{index + 1}. {item.descripcion}</span>
                        <span className="font-bold text-slate-800 pr-[2%]">{item.codigoCie10}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between pl-1">
                      <span className="italic">1. Gastroenteritis infecciosa de etiologia viral</span>
                      <span className="font-bold text-slate-800 pr-[2%]">A09.0</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Diagnóstico Nutricional Block */}
              <div className="col-span-12 border-b-2 border-slate-900 p-2 flex gap-1">
                <span className="font-black uppercase text-[9.5px] text-slate-900 tracking-wider shrink-0">DIAGNOSTICO NUTRICIONAL:</span>
                <span className="font-semibold text-blue-900 italic font-mono text-[11px] pl-1 uppercase">
                  {examenIngreso.diagnosticosNutricionales.length > 0 
                    ? examenIngreso.diagnosticosNutricionales[0] 
                    : 'Desnutrición Aguda Moderada'}
                </span>
              </div>

              {/* Evolución Clinical Block */}
              <div className="col-span-12 border-b-2 border-slate-900 p-2.5 flex flex-col gap-1 min-h-[90px]">
                <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">EVOLUCIÓN:</span>
                <p className="text-blue-900 font-semibold italic text-[11px] font-mono leading-relaxed pl-1">
                  {getVal(formData.descripcionEvolucion, "Paciente cursa hemodinámicamente estable, con remisión total de deposiciones líquidas y tolerancia oral adecuada. Signos de deshidratación remitidos por completo.")}
                </p>
              </div>

              {/* Interconsultas Subgroup */}
              <div className="col-span-12 p-2">
                <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider block mb-1.5">INTERCONSULTAS:</span>
                <table className="w-full text-left text-[10px] font-sans border-collapse">
                  <thead>
                    <tr className="bg-slate-550 border border-slate-900">
                      <th className="p-1 font-black text-slate-700 uppercase border-r border-slate-900 w-[15%] text-center">FECHA</th>
                      <th className="p-1 font-black text-slate-700 uppercase border-r border-slate-900 w-[25%]">ESPECIALIDAD</th>
                      <th className="p-1 font-black text-slate-700 uppercase">CONCLUSIÓN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interconsultas.length > 0 ? (
                      interconsultas.map((item, index) => (
                        <tr key={item.id} className="border-b border-l border-r border-slate-900 font-mono text-[10px] font-semibold text-blue-900">
                          <td className="p-1 border-r border-slate-900 text-center">{formatDateToSpanishVal(item.fecha, '')}</td>
                          <td className="p-1 border-r border-slate-900 italic uppercase">{item.especialidad || 'Gastroenterología'}</td>
                          <td className="p-1 italic leading-tight">{item.conclusion || 'Esquema enteral completo'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr className="border-b border-l border-r border-slate-900 font-mono text-[10px] font-semibold text-blue-900">
                        <td className="p-1 border-r border-slate-900 text-center">13/02/2026</td>
                        <td className="p-1 border-r border-slate-900 italic">Gastroenterología Pediátrica</td>
                        <td className="p-1 italic">Dieta blanda progresiva. Hidratación oral según tolerancia.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </div>

          {/* Bottom Stamp Marking */}
          <div className="flex justify-between items-end border-t border-slate-100 pt-2 text-[9px] font-sans text-slate-400 italic">
            <span>Servicio de Hospitalización Especialidades del INSN</span>
            <span className="font-bold text-slate-900 text-sm font-sans">F. 51 A</span>
          </div>

        </div>

        {/* ==================== PAGINA 2: F.51 B ==================== */}
        <div className="bg-white text-slate-900 shadow-2xl p-8 sm:p-12 w-full page-break border border-slate-200 aspect-[1/1.414] flex flex-col justify-between font-serif selection:bg-blue-100 relative print:shadow-none print:border-none print:p-6 print:w-full print:h-[297mm] print:aspect-none">
          
          <div className="space-y-4">
            
            {/* Header / Format Identifier */}
            <div className="pb-1.5 flex justify-between items-end border-b border-slate-900">
              <LogoINSN variant="print" logoSize="sm" />
              <span className="text-[11px] font-sans font-black text-slate-800 shrink-0">F. 51 B</span>
            </div>

            {/* Document Title Block */}
            <div className="bg-slate-105 border border-slate-350 py-1.5 text-center">
              <h2 className="text-sm font-black font-sans tracking-widest text-slate-900 uppercase">TRATAMIENTO RECIBIDO</h2>
            </div>

            {/* F.51 B Clinical Grid layout starting with Treatment Received */}
            <div className="border-t-2 border-l-2 border-r-2 border-slate-905 font-sans">
              
              {/* Treatments dynamic lists table */}
              <table className="w-full text-left text-[10.5px] border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-900 text-[9.5px]">
                    <th className="p-1.5 font-black text-slate-700 uppercase border-r border-slate-900 w-[45%]">Medicamento</th>
                    <th className="p-1.5 font-black text-slate-700 uppercase border-r border-slate-900 w-[25%] text-center">Dosis (mg / Kg) / Vía</th>
                    <th className="p-1.5 font-black text-slate-700 uppercase w-[30%] text-center">T. de Administración</th>
                  </tr>
                </thead>
                <tbody>
                  {tratamientosRecibidos.length > 0 ? (
                    tratamientosRecibidos.map((item, index) => (
                      <tr key={item.id} className="border-b border-slate-900 font-mono text-[10.5px] font-semibold text-blue-900">
                        <td className="p-1 border-r border-slate-900 uppercase pl-2">{item.medicamento}</td>
                        <td className="p-1 border-r border-slate-900 text-center italic">{item.dosis} / {item.via}</td>
                        <td className="p-1 text-center">{item.tiempo}</td>
                      </tr>
                    ))
                  ) : (
                    <>
                      <tr className="border-b border-slate-900 font-mono text-[10.5px] font-semibold text-blue-900">
                        <td className="p-1 border-r border-slate-900 pl-2">CEFTRIACONA SOLN. INY</td>
                        <td className="p-1 border-r border-slate-900 text-center">250mg / EV</td>
                        <td className="p-1 text-center">4 DIAS</td>
                      </tr>
                      <tr className="border-b border-slate-900 font-mono text-[10.5px] font-semibold text-blue-900">
                        <td className="p-1 border-r border-slate-900 pl-2">OMEPRAZOL ENTERAL</td>
                        <td className="p-1 border-r border-slate-900 text-center">20mg / EV</td>
                        <td className="p-1 text-center">1 DÍA</td>
                      </tr>
                    </>
                  )}
                  {/* Empty fallback padding lines to complete aesthetic table size if list is short */}
                  {Array.from({ length: Math.max(0, 3 - tratamientosRecibidos.length) }).map((_, i) => (
                    <tr key={`empty-t-${i}`} className="border-b border-slate-900 min-h-[22px]">
                      <td className="p-1 border-r border-slate-900 font-semibold italic text-slate-300 pl-2">-</td>
                      <td className="p-1 border-r border-slate-900 text-center italic text-slate-300">-</td>
                      <td className="p-1 text-center italic text-slate-300">-</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Procedimientos Terapéuticos Box block */}
              <div className="border-b border-slate-900 p-2.5">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">PROCEDIMIENTOS TERAPEUTICOS:</span>
                  <span className="font-black text-[9px] text-slate-550 font-sans tracking-widest mr-[2%]">Código</span>
                </div>
                <div className="space-y-1 font-mono text-[11px] font-semibold text-blue-900">
                  {procedimientosTerapeuticos.length > 0 ? (
                    procedimientosTerapeuticos.map((item, index) => (
                      <div key={item.id} className="flex justify-between pl-1">
                        <span className="italic uppercase truncate max-w-[80%]">{index + 1}. {item.procedimiento}</span>
                        <span className="font-bold text-slate-800 pr-[2%]">{item.codigoCpts}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between pl-1">
                      <span className="italic">1. Colocación de via periférica pediátrica</span>
                      <span className="font-bold text-slate-800 pr-[2%]">36000</span>
                    </div>
                  )}
                  {/* Padding procedural empty line */}
                  {procedimientosTerapeuticos.length === 0 && (
                    <div className="text-slate-300 italic pl-1">-</div>
                  )}
                </div>
              </div>

              {/* Diagnósticos de Alta CIE-10 */}
              <div className="border-b border-slate-900 p-2.5">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">DIAGNOSTICO DE ALTA:</span>
                  <span className="font-black text-[9px] text-slate-550 font-sans tracking-widest mr-[2%]">CIE 10</span>
                </div>
                <div className="space-y-1 font-mono text-[11px] font-semibold text-blue-900">
                  {diagnosticosAlta.length > 0 ? (
                    diagnosticosAlta.map((item, index) => (
                      <div key={item.id} className="flex justify-between pl-1 border-b border-dashed border-slate-100 pb-0.5">
                        <span className="italic uppercase truncate max-w-[80%]">{item.descripcion}</span>
                        <span className="font-bold text-slate-800 pr-[2%]">{item.codigoCie10}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between pl-1">
                      <span className="italic">Gastroenteritis aguda resuelta con hidratación</span>
                      <span className="font-bold text-slate-800 pr-[2%]">A09.X</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Alta Nutricional CIE-10 */}
              <div className="border-b border-slate-900 p-2.5">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider">NUTRICIONAL:</span>
                  <span className="font-black text-[9px] text-slate-550 font-sans tracking-widest mr-[2%]">CIE X</span>
                </div>
                <div className="space-y-1 font-mono text-[11px] font-semibold text-blue-900">
                  {altasNutricionales.length > 0 ? (
                    altasNutricionales.map((text, index) => (
                      <div key={index} className="flex justify-between pl-1">
                        <span className="italic uppercase truncate max-w-[80%]">{text}</span>
                        <span className="font-bold text-slate-800 pr-[2%]">E44.0</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between pl-1">
                      <span className="italic">Desnutrición Aguda Moderada</span>
                      <span className="font-bold text-slate-800 pr-[2%]">E44.0</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Inmunizaciones Field */}
              <div className="border-b border-slate-900 p-2 flex items-center gap-1.5 flex-wrap">
                <span className="font-black uppercase text-[10px] text-slate-900 shrink-0">Inmunizacion :</span>
                
                {/* Visual circle options modeled from form */}
                <div className="flex items-center gap-4 text-[10.5px] font-sans font-bold text-slate-800 select-none pl-2">
                  <span className="flex items-center gap-1">
                    <span className="border-2 border-blue-500 rounded-full px-1.5 py-0.5 text-blue-700 bg-blue-50 italic font-mono scale-95 leading-none">
                      Completo
                    </span>
                  </span>
                  <span className="text-slate-400 italic">No presenta carnet de Vacunas</span>
                  <span className="text-slate-400 italic">Incompleto</span>
                </div>
              </div>

              {/* Condición de Egreso Circling */}
              <div className="border-b border-slate-900 p-2.5 flex items-center gap-2">
                <span className="font-black uppercase text-[10px] text-slate-900 shrink-0">Condicion al Egreso :</span>
                <div className="flex flex-wrap items-center gap-4 text-[10.5px] font-sans font-bold text-slate-600 select-none pl-2">
                  {['Curado', 'Mejorado', 'Empeorado', 'Estacionario', 'Fallecido'].map((condition) => {
                    const isSelected = getVal(formData.condicionEgreso, "Mejorado").toLowerCase().includes(condition.toLowerCase()) || 
                                       (condition === 'Mejorado' && !formData.condicionEgreso);
                    return (
                      <div key={condition} className="relative py-0.5">
                        <span className={`${isSelected ? 'text-blue-900 font-mono italic text-[11px] px-2 py-0.5 border-2 border-blue-500 rounded-2xl bg-blue-50/60 font-black' : 'opacity-65'}`}>
                          {condition}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tipo de Alta Circling */}
              <div className="border-b border-slate-900 p-2.5 flex items-center gap-2">
                <span className="font-black uppercase text-[10px] text-slate-900 shrink-0">Tipo de Alta :</span>
                <div className="flex flex-wrap items-center gap-4 text-[10.5px] font-sans font-bold text-slate-600 select-none pl-2">
                  {['Médica', 'Voluntaria', 'Transparencia', 'Fallecido'].map((tipo) => {
                    const isSelected = getVal(formData.tipoAlta, "Médica").toLowerCase().includes(tipo.toLowerCase()) || 
                                       (tipo === 'Médica' && !formData.tipoAlta);
                    return (
                      <div key={tipo} className="relative py-0.5">
                        <span className={`${isSelected ? 'text-blue-900 font-mono italic text-[11px] px-2 py-0.5 border-2 border-blue-500 rounded-2xl bg-blue-50/60 font-black' : 'opacity-65'}`}>
                          {tipo}
                        </span>
                      </div>
                    );
                  })}
                  <span className="text-[9.5px] font-sans font-medium text-slate-400 pl-2">
                    Necropsia SI ( ) NO (x)
                  </span>
                </div>
              </div>

              {/* Pronóstico Text Box */}
              <div className="border-b border-slate-900 p-2 flex gap-1 items-start">
                <span className="font-black uppercase text-[10px] text-slate-900 tracking-wider shrink-0 mt-0.5">Pronóstico :</span>
                <p className="text-blue-900 font-semibold italic text-[11px] font-mono pl-1 uppercase">
                  {getVal(formData.pronostico, "Bueno")}
                </p>
              </div>

              {/* Pendientes Narrative */}
              <div className="border-b border-slate-900 p-2 flex flex-col gap-0.5 min-h-[45px]">
                <span className="font-black uppercase text-[9px] text-slate-500 tracking-wider shrink-0">Pendiente:</span>
                <p className="text-blue-900 font-semibold italic text-[10.5px] font-mono leading-tight pl-2">
                  {getVal(formData.pendientes, "Surgimiento de resultados de Coprocultivo tomado el 14/02/2026.")}
                </p>
              </div>

              {/* Indicaciones de Alta Box */}
              <div className="border-b-2 border-slate-905 p-2.5 flex flex-col gap-0.5 min-h-[60px]">
                <span className="font-black uppercase text-[9.5px] text-slate-900 tracking-wider shrink-0">Indicaciones de Alta:</span>
                <p className="text-blue-900 font-semibold italic text-[10.5px] font-mono leading-tight pl-2">
                  {getVal(formData.indicacionesAlta, "En Hoja Aparte: Dieta blanda hipograsa progresiva sin estimulantes, abundante rehidratador parenteral, control por consultorio en una semana.")}
                </p>
              </div>

            </div>

            {/* Signature Lines Block */}
            <div className="grid grid-cols-3 gap-6 pt-10 font-sans select-none relative">
              
              {/* Box 1: Interno */}
              <div className="text-center relative">
                <div className="border-t-2 border-slate-800 pt-1.5">
                  <span className="font-mono italic text-[10px] text-blue-900 block min-h-[16px]">
                    {formData.firmaInternoNombre || 'Sofía Rojas Benavides'}
                  </span>
                  <span className="font-black text-[9px] text-slate-400 uppercase tracking-widest block mt-1">
                    Interno de Medicina
                  </span>
                </div>
              </div>

              {/* Box 2: Residente */}
              <div className="text-center relative">
                <div className="border-t-2 border-slate-800 pt-1.5">
                  <span className="font-mono italic text-[10px] text-blue-900 block min-h-[16px]">
                    {formData.firmaResidenteNombre || 'Cáceres Solari, Marcos'}
                  </span>
                  <span className="font-black text-[9px] text-slate-400 uppercase tracking-widest block mt-1">
                    Médico Residente
                  </span>
                </div>
              </div>

              {/* Box 3: Tratante */}
              <div className="text-center relative flex flex-col items-center">
                
                {/* Custom round seal stamp centered under the line, offset slightly on the right */}
                {isTratanteSigned && (
                  <>
                    {customSignature ? (
                      <div className="absolute -top-[56px] left-1/2 -translate-x-1/2 h-16 w-36 flex items-center justify-center p-1 bg-white/70 rounded-lg pointer-events-none mix-blend-multiply select-none">
                        <img 
                          src={customSignature} 
                          alt="Firma Médica Tratante" 
                          className="h-full object-contain" 
                        />
                      </div>
                    ) : (
                      <div className="absolute -top-[52px] right-2 leading-none border-[3px] border-emerald-600/40 text-emerald-600 bg-white/70 rounded-full w-[80px] h-[80px] p-1 flex flex-col items-center justify-center font-black rotate-[-6deg] animate-in zoom-in-50 duration-250 select-none">
                        <span className="text-[5.5px] font-sans block uppercase font-bold tracking-tight text-slate-500">INSN - BREÑA</span>
                        <span className="text-[6px] font-serif uppercase tracking-tight leading-none text-center font-bold px-0.5 text-blue-950 truncate max-w-[72px]">
                          {formData.firmaTratanteNombre.replace(/(Dr\.|Asistente|CC\.|CC|Medica)/gi, '').trim() || 'O. Galdos Zegarra'}
                        </span>
                        <span className="text-[6.5px] font-mono leading-none block font-black border-y border-dashed border-emerald-600/30 py-0.5 my-0.5 text-emerald-600">
                          CMP: {signedTratanteDni.slice(0, 5) || '19718'}
                        </span>
                        <span className="text-[4.5px] font-sans font-bold flex items-center justify-center gap-0.5 text-emerald-700 bg-emerald-50 rounded-sm px-1 py-0.5 scale-90">
                          <ShieldCheck className="w-2h-2 text-emerald-600" />
                          <span>FIRMA DIGITAL</span>
                        </span>
                      </div>
                    )}
                  </>
                )}

                <div className="border-t-2 border-slate-800 pt-1.5 w-full">
                  <span className="font-mono italic text-[10px] text-blue-900 block min-h-[16px] truncate max-w-full">
                    {formData.firmaTratanteNombre || 'Dr. Alejandro Benzaquén'}
                  </span>
                  <span className="font-black text-[9px] text-slate-400 uppercase tracking-widest block mt-1">
                    Médico Tratante / Asistente
                  </span>
                </div>
              </div>

            </div>

            {/* Bottom Grid Table mapping scanned data cells at very end */}
            <div className="border border-slate-900 text-[10.5px] font-sans font-black flex divide-x divide-slate-800 uppercase tracking-tight select-none mt-6">
              <div className="flex-grow p-1.5 flex gap-1">
                <span className="text-slate-400 text-[8.5px] shrink-0 font-bold uppercase tracking-widest">Nombres:</span>
                <span className="font-black text-slate-800">{nombresText || 'AITANA'}</span>
              </div>
              <div className="flex-grow p-1.5 flex gap-1">
                <span className="text-slate-400 text-[8.5px] shrink-0 font-bold uppercase tracking-widest">Apellidos:</span>
                <span className="font-black text-slate-800">{apellidosText || 'JUSTO SALDAÑA'}</span>
              </div>
              <div className="w-[18%] p-1.5 flex gap-1">
                <span className="text-slate-400 text-[8.5px] shrink-0 font-bold uppercase tracking-widest">HC Nº:</span>
                <span className="font-black text-slate-800">{getVal(paciente?.historiaClinica, "1944831")}</span>
              </div>
              <div className="w-[12%] p-1.5 flex gap-1">
                <span className="text-slate-400 text-[8.5px] shrink-0 font-bold uppercase tracking-widest">Cama:</span>
                <span className="font-black text-slate-800">45</span>
              </div>
            </div>

          </div>

          {/* Bottom Stamp Marking */}
          <div className="flex justify-between items-end border-t border-slate-100 pt-2 text-[9px] font-sans text-slate-400 italic">
            <span>Artes Gráficas del INSN - Documento Clínico Oficializado</span>
            <span className="font-bold text-slate-900 text-sm font-sans">F. 51 B</span>
          </div>

        </div>

      </div>

    </div>
  );
}
