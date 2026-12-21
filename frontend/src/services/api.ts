
const API_BASE_URL = 'http://127.0.0.1:8000/api'

// ========================================
// PHARMACY INTERFACES
// ========================================

export interface MedicineCategory {
  id: number
  name: string
  description: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// ========================================
// PATIENT INTERFACES
// ========================================

export interface Patient {
  id: number
  patient_id: string
  user: number
  username: string
  email: string
  date_of_birth: string
  gender: string
  blood_group: string
  phone: string
  address: string
  emergency_contact: string
  created_at: string
  updated_at: string
}

export interface PatientPayload {
  user: number
  date_of_birth: string
  gender: string
  blood_group: string
  phone: string
  address: string
  emergency_contact: string
}

// ========================================
// DOCTOR INTERFACES
// ========================================

export interface Doctor {
  id: number
  doctor_id: string
  user: number
  username: string
  email: string
  specialization: string
  qualification: string
  experience: number
  gender: string
  phone: string
  consultation_fee: string | number
  available: boolean
  created_at: string
  updated_at: string
}

export interface DoctorPayload {
  user: number
  specialization: string
  qualification: string
  experience: number
  gender: string
  phone: string
  consultation_fee: string | number
  available: boolean
}

// ========================================
// APPOINTMENT INTERFACES
// ========================================

export interface Appointment {
  id: number
  appointment_id: string
  patient: number
  patient_name: string
  doctor: number
  doctor_name: string
  appointment_date: string
  appointment_time: string
  reason: string
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  notes: string | null
  created_at: string
  updated_at: string
}

export interface AppointmentPayload {
  patient: number
  doctor: number
  appointment_date: string
  appointment_time: string
  reason: string
  notes?: string | null
}

// Supports editing appointment details and changing status.
export interface AppointmentUpdatePayload
  extends Partial<AppointmentPayload> {
  status?: Appointment['status']
}

// ========================================
// BILLING INTERFACES
// ========================================

export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'PARTIAL'
  | 'CANCELLED'

export type PaymentMethod =
  | 'CASH'
  | 'CARD'
  | 'UPI'
  | 'NET_BANKING'
  | 'INSURANCE'

export interface Billing {
  id: number
  invoice_id: string
  appointment: number
  appointment_id: string
  patient_name: string
  doctor_name: string
  amount: string | number
  discount: string | number
  tax: string | number
  total_amount: string | number
  paid_amount: string | number
  payment_status: PaymentStatus
  payment_method: PaymentMethod | null
  transaction_id: string | null
  due_date: string | null
  paid_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface BillingPayload {
  appointment: number
  amount: string | number
  discount?: string | number
  tax?: string | number
  paid_amount?: string | number
  payment_method?: PaymentMethod | null
  transaction_id?: string | null
  due_date?: string | null
  notes?: string | null
}

export interface BillingUpdatePayload {
  amount?: string | number
  discount?: string | number
  tax?: string | number
  paid_amount?: string | number
  payment_method?: PaymentMethod | null
  transaction_id?: string | null
  due_date?: string | null
  notes?: string | null
}

// ========================================
// COMMON RESPONSE HANDLING
// ========================================

// Safely read API responses, including empty responses
const readResponse = async (response: Response) => {
  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// Extract useful error messages
const getErrorMessage = (data: any, fallback: string) => {
  if (typeof data === 'string') return data
  if (data?.detail) return data.detail

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) =>
        `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
      )
      .join('; ')
  }

  return fallback
}

// ========================================
// AUTHENTICATION
// ========================================

// Admin / User Login
export const loginUser = async (
  username: string,
  password: string
) => {
  const response = await fetch(`${API_BASE_URL}/auth/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  const data = await readResponse(response)

  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'Login failed'))
  }

  sessionStorage.setItem('accessToken', data.access)
  sessionStorage.setItem('refreshToken', data.refresh)

  // Store the actual role returned by Django
  if (data.role) {
    sessionStorage.setItem('userRole', data.role)
  } else {
    sessionStorage.removeItem('userRole')
  }

  return data
}

// ========================================
// COMMON API REQUEST
// ========================================

export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  const token = sessionStorage.getItem('accessToken')

  const headers = new Headers(options.headers)

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await readResponse(response)

  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'API request failed'))
  }

  return data
}

// ========================================
// PHARMACY - CATEGORY APIs
// ========================================

// Get Categories
export const getCategories = async (): Promise<MedicineCategory[]> => {
  return apiRequest('/pharmacy/categories/')
}

// Create Category
export const createCategory = async (
  category: Pick<MedicineCategory, 'name' | 'description' | 'is_active'>
) => {
  return apiRequest('/pharmacy/categories/', {
    method: 'POST',
    body: JSON.stringify(category),
  })
}

// ========================================
// PATIENT MANAGEMENT APIs
// ========================================

// Get All Patients
export const getPatients = async (): Promise<Patient[]> => {
  return apiRequest('/patients/')
}

// Create Patient
export const createPatient = async (
  patient: PatientPayload
): Promise<Patient> => {
  return apiRequest('/patients/', {
    method: 'POST',
    body: JSON.stringify(patient),
  })
}

// Update Patient
export const updatePatient = async (
  patientId: string,
  patient: Partial<PatientPayload>
): Promise<Patient> => {
  return apiRequest(`/patients/${patientId}/`, {
    method: 'PATCH',
    body: JSON.stringify(patient),
  })
}

// Delete Patient
export const deletePatient = async (
  patientId: string
) => {
  return apiRequest(`/patients/${patientId}/`, {
    method: 'DELETE',
  })
}

// Get Patient by ID
export const getPatientById = async (
  patientId: string
): Promise<Patient> => {
  return apiRequest(`/patients/${patientId}/`)
}

// ========================================
// DOCTOR MANAGEMENT APIs
// ========================================

// Get All Doctors
export const getDoctors = async (): Promise<Doctor[]> => {
  return apiRequest('/doctors/')
}

// Create Doctor
export const createDoctor = async (
  doctor: DoctorPayload
): Promise<Doctor> => {
  return apiRequest('/doctors/', {
    method: 'POST',
    body: JSON.stringify(doctor),
  })
}

// Update Doctor
export const updateDoctor = async (
  doctorId: string,
  doctor: Partial<DoctorPayload>
): Promise<Doctor> => {
  return apiRequest(`/doctors/${doctorId}/`, {
    method: 'PATCH',
    body: JSON.stringify(doctor),
  })
}

// Delete Doctor
export const deleteDoctor = async (
  doctorId: string
) => {
  return apiRequest(`/doctors/${doctorId}/`, {
    method: 'DELETE',
  })
}

// Get Doctor by ID
export const getDoctorById = async (
  doctorId: string
): Promise<Doctor> => {
  return apiRequest(`/doctors/${doctorId}/`)
}

// ========================================
// APPOINTMENT MANAGEMENT APIs
// ========================================

// Get All Appointments
export const getAppointments = async (): Promise<Appointment[]> => {
  return apiRequest('/appointments/')
}

// Create Appointment
export const createAppointment = async (
  appointment: AppointmentPayload
): Promise<Appointment> => {
  return apiRequest('/appointments/', {
    method: 'POST',
    body: JSON.stringify(appointment),
  })
}

// Update Appointment
export const updateAppointment = async (
  appointmentId: string,
  appointment: AppointmentUpdatePayload
): Promise<Appointment> => {
  return apiRequest(`/appointments/${appointmentId}/`, {
    method: 'PATCH',
    body: JSON.stringify(appointment),
  })
}

// Delete Appointment
export const deleteAppointment = async (
  appointmentId: string
) => {
  return apiRequest(`/appointments/${appointmentId}/`, {
    method: 'DELETE',
  })
}

// Get Appointment by ID
export const getAppointmentById = async (
  appointmentId: string
): Promise<Appointment> => {
  return apiRequest(`/appointments/${appointmentId}/`)
}

// ========================================
// BILLING MANAGEMENT APIs
// ========================================

// Get All Billing Records
export const getBillings = async (): Promise<Billing[]> => {
  return apiRequest('/billing/')
}

// Create Billing
export const createBilling = async (
  billing: BillingPayload
): Promise<Billing> => {
  return apiRequest('/billing/', {
    method: 'POST',
    body: JSON.stringify(billing),
  })
}

// Update Billing
export const updateBilling = async (
  invoiceId: string,
  billing: BillingUpdatePayload
): Promise<Billing> => {
  return apiRequest(`/billing/${invoiceId}/`, {
    method: 'PATCH',
    body: JSON.stringify(billing),
  })
}

// Delete Billing
export const deleteBilling = async (
  invoiceId: string
) => {
  return apiRequest(`/billing/${invoiceId}/`, {
    method: 'DELETE',
  })
}

// Get Billing by Invoice ID
export const getBillingById = async (
  invoiceId: string
): Promise<Billing> => {
  return apiRequest(`/billing/${invoiceId}/`)
}
