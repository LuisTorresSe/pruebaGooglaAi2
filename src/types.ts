export interface Patient {
    id: string; // Historia Clinica
    name: string;
    age: string;
    gender: 'M' | 'F' | 'Masculino' | 'Femenino';
    room: string;
    admissionDate: string;
    diagnosis: string;
    status: 'admitted' | 'hospitalizado' | 'alta_pendiente' | 'discharged';
    doctor: string;
    insurance: string;
}
