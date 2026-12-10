
import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import './LaboratoryDashboard.css'

interface LabTest {
  id: number
  test_code: string
  test_name: string
  is_active: boolean
}

interface LabOrder {
  id: number
  order_id: string
  patient_name: string
  doctor_name: string
  status: string
  order_date: string
}

interface LabResult {
  id: number
  order_id: string
  patient_name: string
  test_name: string
  result_value: string
  status: string
}

const getArray = <T,>(data: any): T[] => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

const LaboratoryDashboard = () => {
  const [tests, setTests] = useState<LabTest[]>([])
  const [orders, setOrders] = useState<LabOrder[]>([])
  const [results, setResults] = useState<LabResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [testData, orderData, resultData] = await Promise.all([
        apiRequest('/laboratory/tests/'),
        apiRequest('/laboratory/orders/'),
        apiRequest('/laboratory/results/'),
      ])

      setTests(getArray<LabTest>(testData))
      setOrders(getArray<LabOrder>(orderData))
      setResults(getArray<LabResult>(resultData))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load dashboard'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const countStatus = (status: string) =>
    orders.filter(
      order => order.status?.toUpperCase() === status
    ).length

  const completedResults = results.filter(
    result => result.status?.toUpperCase() === 'COMPLETED'
  ).length

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.order_date).getTime() -
        new Date(a.order_date).getTime()
    )
    .slice(0, 5)

  if (loading) {
    return <div className="lab-dashboard-message">Loading dashboard...</div>
  }

  return (
    <div className="lab-dashboard">
      <div className="lab-dashboard-header">
        <div>
          <h1>Laboratory Dashboard</h1>
          <p>Overview of laboratory tests, orders and results.</p>
        </div>

        <button onClick={loadDashboard}>Refresh</button>
      </div>

      {error && (
        <div className="lab-dashboard-error">
          {error}
        </div>
      )}

      <div className="lab-dashboard-cards">
        <div className="lab-dashboard-card">
          <h3>Total Lab Tests</h3>
          <p>{tests.length}</p>
        </div>

        <div className="lab-dashboard-card">
          <h3>Total Orders</h3>
          <p>{orders.length}</p>
        </div>

        <div className="lab-dashboard-card">
          <h3>Pending Orders</h3>
          <p>{countStatus('PENDING')}</p>
        </div>

        <div className="lab-dashboard-card">
          <h3>Completed Orders</h3>
          <p>{countStatus('COMPLETED')}</p>
        </div>

        <div className="lab-dashboard-card">
          <h3>Total Results</h3>
          <p>{results.length}</p>
        </div>

        <div className="lab-dashboard-card">
          <h3>Completed Results</h3>
          <p>{completedResults}</p>
        </div>
      </div>

      <div className="lab-dashboard-section">
        <h2>Recent Laboratory Orders</h2>

        {recentOrders.length === 0 ? (
          <p>No laboratory orders found.</p>
        ) : (
          <div className="lab-dashboard-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Order Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td>{order.order_id}</td>
                    <td>{order.patient_name}</td>
                    <td>{order.doctor_name}</td>
                    <td>
                      {order.order_date
                        ? new Date(order.order_date).toLocaleDateString()
                        : '-'}
                    </td>
                    <td>
                      <span className="lab-status">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="lab-dashboard-section">
        <h2>Recent Laboratory Results</h2>

        {results.length === 0 ? (
          <p>No laboratory results found.</p>
        ) : (
          <div className="lab-dashboard-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Patient</th>
                  <th>Test Name</th>
                  <th>Result</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {results.slice(0, 5).map(result => (
                  <tr key={result.id}>
                    <td>{result.order_id}</td>
                    <td>{result.patient_name}</td>
                    <td>{result.test_name}</td>
                    <td>{result.result_value || '-'}</td>
                    <td>
                      <span className="lab-status">
                        {result.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default LaboratoryDashboard
