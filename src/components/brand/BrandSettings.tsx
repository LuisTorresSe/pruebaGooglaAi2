import React, { useState, useEffect, useRef } from 'react';
import { 
  UploadCloud, 
  Trash2, 
  RotateCcw, 
  CheckCircle, 
  Image as ImageIcon, 
  Fingerprint, 
  Sparkles,
  Info
} from 'lucide-react';
import { LogoINSN } from './LogoINSN';

export function BrandSettings() {
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [signatureBase64, setSignatureBase64] = useState<string | null>(null);
  const [logoDragActive, setLogoDragActive] = useState(false);
  const [sigDragActive, setSigDragActive] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);

  // Load existing custom logo or signature
  useEffect(() => {
    const storedLogo = localStorage.getItem('insn_custom_logo');
    if (storedLogo && storedLogo.startsWith('data:image/')) {
      setLogoBase64(storedLogo);
    }
    const storedSig = localStorage.getItem('insn_custom_signature');
    if (storedSig && storedSig.startsWith('data:image/')) {
      setSignatureBase64(storedSig);
    }
  }, []);

  const triggerNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Convert file to base64
  const processFile = (file: File, type: 'logo' | 'signature') => {
    if (!file) return;

    // Validation: Image only
    if (!file.type.startsWith('image/')) {
      triggerNotification('Por favor, selecciona únicamente archivos de imagen (PNG, JPG, SVG).', 'info');
      return;
    }

    // Limit size to roughly 3.5MB to avoid localStorage quota excesses
    if (file.size > 3.5 * 1024 * 1024) {
      triggerNotification('La imagen es muy pesada. Intente subir un archivo de menos de 3MB.', 'info');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (base64) {
        if (type === 'logo') {
          localStorage.setItem('insn_custom_logo', base64);
          setLogoBase64(base64);
          // Dispatch custom event so the sidebar updates instantly
          window.dispatchEvent(new Event('insn-brand-updated'));
          triggerNotification('¡Logotipo de la institución actualizado con éxito!');
        } else {
          localStorage.setItem('insn_custom_signature', base64);
          setSignatureBase64(base64);
          window.dispatchEvent(new Event('insn-signature-updated'));
          triggerNotification('¡Plantilla de firma digital cargada correctamente!');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag and Drop event handlers
  const handleDrag = (e: React.DragEvent, type: 'logo' | 'signature', isActive: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'logo') {
      setLogoDragActive(isActive);
    } else {
      setSigDragActive(isActive);
    }
  };

  const handleDrop = (e: React.DragEvent, type: 'logo' | 'signature') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'logo') {
      setLogoDragActive(false);
    } else {
      setSigDragActive(false);
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0], type);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'signature') => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0], type);
    }
  };

  const removeLogo = () => {
    localStorage.removeItem('insn_custom_logo');
    setLogoBase64(null);
    window.dispatchEvent(new Event('insn-brand-updated'));
    triggerNotification('Se restableció el logotipo vector original del INSN.');
  };

  const removeSignature = () => {
    localStorage.removeItem('insn_custom_signature');
    setSignatureBase64(null);
    window.dispatchEvent(new Event('insn-signature-updated'));
    triggerNotification('Se removió la firma; el sistema simulará el sellado oficial.');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 animate-in fade-in duration-300">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 border border-slate-800 text-white rounded-2xl px-4.5 py-3 shadow-2xl animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-lg shrink-0">
            <CheckCircle className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold tracking-tight">{notification.message}</span>
        </div>
      )}

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-hospital-blue" />
            <span>Personalización y Marca Institucional</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Gestione el logotipo clínico oficial del hospital y cargue firmas médicas para los visores de impresión de Epicrisis del INSN Sede Breña.
          </p>
        </div>
        
        {/* Active Badge indicator */}
        <div className="shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-hospital-blue/10 text-hospital-blue border border-hospital-blue/15 shadow-xs">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>Firma Digital PMC Habilitada</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* LOGO CUSTOMIZATION CONTAINER */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">Logotipo Institucional</h3>
                  <p className="text-[10px] text-slate-450 font-semibold">Usado en cabeceras y reportes impresos</p>
                </div>
              </div>
              {logoBase64 && (
                <button
                  type="button"
                  onClick={removeLogo}
                  className="px-2.5 py-1 text-[10px] font-bold text-rose-600 bg-rose-50/60 hover:bg-rose-50 rounded-lg flex items-center gap-1 transition-all border border-rose-100 active:scale-97 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restablecer</span>
                </button>
              )}
            </div>

            {/* Current Logo Preview block */}
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col items-center justify-center min-h-[96px] relative overflow-hidden group">
              <span className="absolute top-2 left-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-white shadow-xs px-2 py-0.5 rounded-md border border-slate-100">
                Visualización Previa
              </span>
              <div className="h-16 flex items-center justify-center py-2">
                <LogoINSN variant="full" logoSize="md" />
              </div>
              {!logoBase64 && (
                <span className="text-[8px] font-semibold text-slate-400 mt-1">
                  * Utilizando el isotipo vectorial animado por defecto
                </span>
              )}
            </div>

            {/* Drag & Drop Card Logo */}
            <div
              onDragOver={(e) => handleDrag(e, 'logo', true)}
              onDragLeave={(e) => handleDrag(e, 'logo', false)}
              onDrop={(e) => handleDrop(e, 'logo')}
              onClick={() => logoInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                logoDragActive 
                  ? 'border-hospital-blue bg-hospital-blue/10 scale-95 shadow-inner' 
                  : 'border-slate-200 bg-slate-50/40 hover:bg-slate-50/90 hover:border-slate-350'
              }`}
            >
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'logo')}
                className="hidden"
              />
              <UploadCloud className={`w-8 h-8 ${logoDragActive ? 'text-hospital-blue animate-bounce' : 'text-slate-450'} mb-2`} />
              <p className="text-xs font-bold text-slate-800 tracking-tight">
                Arrastra y suelta tu logotipo aquí
              </p>
              <span className="text-[10px] text-slate-450 font-medium block mt-1">
                o haz clic para explorar tu equipo (PNG, JPG, SVG de hasta 3MB)
              </span>
            </div>
          </div>
        </div>

        {/* SIGNATURE/STAMP CUSTOMIZATION CONTAINER */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-50 text-hospital-blue border border-blue-100 rounded-lg">
                  <Fingerprint className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">Firma Médica Tratante</h3>
                  <p className="text-[10px] text-slate-450 font-semibold">Estampado en actas y formatos F.51 A y B</p>
                </div>
              </div>
              {signatureBase64 && (
                <button
                  type="button"
                  onClick={removeSignature}
                  className="px-2.5 py-1 text-[10px] font-bold text-rose-600 bg-rose-50/60 hover:bg-rose-50 rounded-lg flex items-center gap-1 transition-all border border-rose-100 active:scale-97 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Eliminar</span>
                </button>
              )}
            </div>

            {/* Current Signature Stamp Preview */}
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col items-center justify-center min-h-[96px] relative overflow-hidden">
              <span className="absolute top-2 left-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-white shadow-xs px-2 py-0.5 rounded-md border border-slate-100">
                Sello / Firma Activa
              </span>
              
              {signatureBase64 ? (
                <div className="h-16 flex items-center justify-center p-2 bg-white rounded-lg shadow-xs border border-slate-100">
                  <img
                    src={signatureBase64}
                    alt="Firma Tratante de Alta"
                    className="h-full object-contain mix-blend-multiply"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="border border-dashed border-slate-200 p-2 rounded-xl text-center bg-white/60">
                  <span className="text-[10px] font-extrabold text-slate-450 uppercase block">Firma PCM Auto-generada</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Utiliza sellado electrónico simulado en azul</span>
                </div>
              )}
            </div>

            {/* Drag & Drop Card Signature */}
            <div
              onDragOver={(e) => handleDrag(e, 'signature', true)}
              onDragLeave={(e) => handleDrag(e, 'signature', false)}
              onDrop={(e) => handleDrop(e, 'signature')}
              onClick={() => sigInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                sigDragActive 
                  ? 'border-hospital-blue bg-hospital-blue/10 scale-95 shadow-inner' 
                  : 'border-slate-200 bg-slate-50/40 hover:bg-slate-50/90 hover:border-slate-350'
              }`}
            >
              <input
                ref={sigInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'signature')}
                className="hidden"
              />
              <UploadCloud className={`w-8 h-8 ${sigDragActive ? 'text-hospital-blue animate-bounce' : 'text-slate-450'} mb-2`} />
              <p className="text-xs font-bold text-slate-800 tracking-tight">
                Arrastra y suelta tu firma escaneada
              </p>
              <span className="text-[10px] text-slate-450 font-medium block mt-1">
                o haz clic para explorar tu equipo (PNG/JPG con fondo blanco o transparente)
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Guide Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start gap-4">
        <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl shrink-0 mt-0.5">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-black text-white uppercase tracking-wider">¿Cómo funciona la integración de marca?</h4>
          <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
            El archivo que subas se procesará de forma totalmente local en tu navegador utilizando compresión en Base64. Esto garantiza la privacidad absoluta del personal médico y del paciente.
            Una vez subida la firma y el logotipo, estos aparecerán instantáneamente en la barra lateral del sistema, en las cabeceras principales, en el panel del <strong>Visor de Impresión de Epicrisis (Formatos F.51 A y B)</strong>, garantizando que el documento esté listo para descarga y archivo real.
          </p>
        </div>
      </div>

    </div>
  );
}
