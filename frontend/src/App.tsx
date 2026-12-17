
import { useState } from 'react'

import Categories from './pages/pharmacy/Categories'
import Suppliers from './pages/pharmacy/Suppliers'
import Medicines from './pages/pharmacy/Medicines'

import LaboratoryDashboard from './pages/laboratory/LaboratoryDashboard'
import LabTests from './pages/laboratory/LabTests'
import LabOrders from './pages/laboratory/LabOrders'
import LabResults from './pages/laboratory/LabResults'

import Patients from './pages/patients/Patients'
import PatientDashboard from './pages/patients/PatientDashboard'

import Doctors from './pages/doctors/Doctors'
import DoctorDashboard from './pages/doctors/DoctorDashboard'

import Appointments from './pages/appointments/Appointments'
import AppointmentDashboard from './pages/appointments/AppointmentDashboard'

import Billing from './pages/billing/Billing'

import Login from './pages/auth/Login'

import './App.css'

type Page =
  | 'dashboard'
  | 'patient-dashboard'
  | 'patients'
  | 'doctor-dashboard'
  | 'doctors'
  | 'appointment-dashboard'
  | 'appointments'
  | 'billing'
  | 'categories'
  | 'suppliers'
  | 'medicines'
  | 'lab-dashboard'
  | 'lab-tests'
  | 'lab-orders'
  | 'lab-results'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(sessionStorage.getItem('accessToken'))
  )

  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
    setCurrentPage('dashboard')
  }

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('refreshToken')
    sessionStorage.removeItem('userRole')

    setIsAuthenticated(false)
    setCurrentPage('dashboard')
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  const isLaboratoryPage =
    currentPage === 'lab-dashboard' ||
    currentPage === 'lab-tests' ||
    currentPage === 'lab-orders' ||
    currentPage === 'lab-results'

  const isPatientPage =
    currentPage === 'patients' ||
    currentPage === 'patient-dashboard'

  const isDoctorPage =
    currentPage === 'doctors' ||
    currentPage === 'doctor-dashboard'

  const isAppointmentPage =
    currentPage === 'appointments' ||
    currentPage === 'appointment-dashboard'

  const pageTitle =
    currentPage === 'billing'
      ? 'Billing Management'
      : isLaboratoryPage
        ? 'Laboratory Management'
        : isPatientPage
          ? 'Patient Management'
          : isDoctorPage
            ? 'Doctor Management'
            : isAppointmentPage
              ? 'Appointment Management'
              : 'Pharmacy Management'

  const pageSubtitle =
    currentPage === 'billing'
      ? 'Manage invoices, payments and hospital revenue'
      : isLaboratoryPage
        ? 'Manage laboratory tests, orders and results'
        : isPatientPage
          ? 'Manage and maintain patient records'
          : isDoctorPage
            ? 'Manage doctors and doctor information'
            : isAppointmentPage
              ? 'Manage appointments and doctor schedules'
              : 'Manage medicines, categories and suppliers'

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2 className="brand">MediCare</h2>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-menu">
          <button
            className={`menu-item ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('dashboard')}
          >
            Dashboard
          </button>

          <button
            className={`menu-item ${currentPage === 'patient-dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('patient-dashboard')}
          >
            Patient Dashboard
          </button>

          <button
            className={`menu-item ${currentPage === 'patients' ? 'active' : ''}`}
            onClick={() => setCurrentPage('patients')}
          >
            Patients
          </button>

          <button
            className={`menu-item ${currentPage === 'doctor-dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('doctor-dashboard')}
          >
            Doctor Dashboard
          </button>

          <button
            className={`menu-item ${currentPage === 'doctors' ? 'active' : ''}`}
            onClick={() => setCurrentPage('doctors')}
          >
            Doctors
          </button>

          <button
            className={`menu-item ${currentPage === 'appointment-dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('appointment-dashboard')}
          >
            Appointment Dashboard
          </button>

          <button
            className={`menu-item ${currentPage === 'appointments' ? 'active' : ''}`}
            onClick={() => setCurrentPage('appointments')}
          >
            Appointments
          </button>

          <button
            className={`menu-item ${currentPage === 'billing' ? 'active' : ''}`}
            onClick={() => setCurrentPage('billing')}
          >
            Billing
          </button>

          <p className="menu-heading">LABORATORY</p>

          <button
            className={`menu-item ${currentPage === 'lab-dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('lab-dashboard')}
          >
            Laboratory Dashboard
          </button>

          <button
            className={`menu-item ${currentPage === 'lab-tests' ? 'active' : ''}`}
            onClick={() => setCurrentPage('lab-tests')}
          >
            Laboratory Tests
          </button>

          <button
            className={`menu-item ${currentPage === 'lab-orders' ? 'active' : ''}`}
            onClick={() => setCurrentPage('lab-orders')}
          >
            Laboratory Orders
          </button>

          <button
            className={`menu-item ${currentPage === 'lab-results' ? 'active' : ''}`}
            onClick={() => setCurrentPage('lab-results')}
          >
            Laboratory Results
          </button>

          <p className="menu-heading">PHARMACY</p>

          <button
            className={`menu-item ${currentPage === 'categories' ? 'active' : ''}`}
            onClick={() => setCurrentPage('categories')}
          >
            Categories
          </button>

          <button
            className={`menu-item ${currentPage === 'suppliers' ? 'active' : ''}`}
            onClick={() => setCurrentPage('suppliers')}
          >
            Suppliers
          </button>

          <button
            className={`menu-item ${currentPage === 'medicines' ? 'active' : ''}`}
            onClick={() => setCurrentPage('medicines')}
          >
            Medicines
          </button>
        </nav>

        <div className="sidebar-bottom">
          <p>Administrator</p>
          <span>Admin Account</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div>
            <h2>{pageTitle}</h2>
            <p>{pageSubtitle}</p>
          </div>

          <div className="admin-profile">
            <span>Admin</span>
            <div className="profile-avatar">A</div>

            <button
              type="button"
              onClick={handleLogout}
              className="logout-button"
            >
              Logout
            </button>
          </div>
        </header>

        {currentPage === 'billing' ? (
          <Billing />
        ) : currentPage === 'patient-dashboard' ? (
          <PatientDashboard />
        ) : currentPage === 'patients' ? (
          <Patients />
        ) : currentPage === 'doctor-dashboard' ? (
          <DoctorDashboard />
        ) : currentPage === 'doctors' ? (
          <Doctors />
        ) : currentPage === 'appointment-dashboard' ? (
          <AppointmentDashboard />
        ) : currentPage === 'appointments' ? (
          <Appointments />
        ) : currentPage === 'categories' ? (
          <Categories />
        ) : currentPage === 'suppliers' ? (
          <Suppliers />
        ) : currentPage === 'medicines' ? (
          <Medicines />
        ) : currentPage === 'lab-dashboard' ? (
          <LaboratoryDashboard />
        ) : currentPage === 'lab-tests' ? (
          <LabTests />
        ) : currentPage === 'lab-orders' ? (
          <LabOrders />
        ) : currentPage === 'lab-results' ? (
          <LabResults />
        ) : (
          <section className="dashboard-content">
            <div className="welcome-section">
              <h1>Pharmacy Dashboard</h1>
              <p>Welcome to MediCare Pharmacy Management System.</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <p>Total Medicines</p>
                <h2>0</h2>
                <span>Registered medicines</span>
              </div>

              <div className="stat-card">
                <p>Categories</p>
                <h2>0</h2>
                <span>Medicine categories</span>
              </div>

              <div className="stat-card">
                <p>Suppliers</p>
                <h2>0</h2>
                <span>Registered suppliers</span>
              </div>

              <div className="stat-card">
                <p>Low Stock</p>
                <h2>0</h2>
                <span>Medicines to reorder</span>
              </div>
            </div>

            <h2 className="section-title">Pharmacy Management</h2>

            <div className="management-grid">
              <div className="management-card">
                <div className="card-icon">💊</div>
                <h3>Medicines</h3>
                <p>Add, view and manage medicines.</p>
                <button
                  type="button"
                  onClick={() => setCurrentPage('medicines')}
                >
                  Manage Medicines
                </button>
              </div>

              <div className="management-card">
                <div className="card-icon">📂</div>
                <h3>Categories</h3>
                <p>Organize medicines into categories.</p>
                <button
                  type="button"
                  onClick={() => setCurrentPage('categories')}
                >
                  Manage Categories
                </button>
              </div>

              <div className="management-card">
                <div className="card-icon">🏢</div>
                <h3>Suppliers</h3>
                <p>Manage pharmacy suppliers.</p>
                <button
                  type="button"
                  onClick={() => setCurrentPage('suppliers')}
                >
                  Manage Suppliers
                </button>
              </div>
            </div>

            <div className="recent-section">
              <h2>Recent Pharmacy Activity</h2>
              <p>No pharmacy activity available yet.</p>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
