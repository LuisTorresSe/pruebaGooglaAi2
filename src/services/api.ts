/// <reference types="vite/client" />
import { Patient } from '../types';


export interface AdmisionPaciente {
    servicioActual: string;
    historiaClinica: string;
    nombresCompleto: string;
    numeroCama: string;
    sis: string;
    tipoSeguro: string;
    sexo: string;
    fechaNacimiento: string;
    procedecencia: string;
    fechaIngresoINSN: string;
    servicioIngreso: string;
}

export interface PatientSearchParams {
    HistoriaClinica?: string;
    Nombre?: string;
    Dni?: string;
}

export async function searchPatientsAPI(params: PatientSearchParams): Promise<Patient[]> {
    const API_HOST = import.meta.env.VITE_API_HOST || "";
    // If empty string, try pointing to the same server (origin).
    const baseUrl = API_HOST ? API_HOST : window.location.origin;
    const url = new URL('/api/pacientes/hospitalizados', baseUrl);
    console.log("aca estamos ")
    if (params.HistoriaClinica) url.searchParams.append("historiaClinica", params.HistoriaClinica);
    if (params.Nombre) url.searchParams.append("nombre", params.Nombre);
    if (params.Dni) url.searchParams.append("dni", params.Dni);

    try {
        const response = await fetch(url.toString(), {
            method: "GET",
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`Error API: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            const data: AdmisionPaciente[] = await response.json();
            return data.map(mapToPatient);
        } else {
            throw new Error("El servidor no devolvió datos en formato JSON. Verifique la configuración de VITE_API_HOST.");
        }
    } catch (error) {
        console.error("Error fetching patients:", error);
        throw error;
    }
}

function calculateAgeSafe(dateString: string): string {
    if (!dateString || dateString.includes('- -')) return "Desconocida";
    try {
        const cleanDateStr = dateString.replace(/--/g, '-01-'); 
        const birthDate = new Date(cleanDateStr);
        if (isNaN(birthDate.getTime())) return "Desconocida";
        
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (age < 1) {
            const months = (today.getFullYear() - birthDate.getFullYear()) * 12 + today.getMonth() - birthDate.getMonth();
            return `${Math.max(0, months)} meses`;
        }
        return `${age} años`;
    } catch {
        return "Desconocida";
    }
}

function extractDate(dateString: string): string {
    if (!dateString) return "";
    const parts = dateString.split("T");
    return parts[0].replace(/--/g, '-01-').replace(/^-/, '2023-').slice(0, 10);
}

export function mapToPatient(data: AdmisionPaciente): Patient {
    return {
        id: data.historiaClinica || "Sin HC",
        name: data.nombresCompleto?.trim() || "Desconocido",
        age: calculateAgeSafe(data.fechaNacimiento),
        gender: (data.sexo === "M" || data.sexo === "Masculino") ? "Masculino" : "Femenino",
        admissionDate: extractDate(data.fechaIngresoINSN),
        room: `${data.servicioActual || ""} ${data.numeroCama || ""}`.trim() || "Sin Servicio",
        diagnosis: "Pendiente (Eval. de Admisión)",
        status: "admitted" as const,
        doctor: "Médico Asignado",
        insurance: data.tipoSeguro || "No especificado",
    };
}
