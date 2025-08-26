import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Users, 
  FileText, 
  Settings, 
  DollarSign, 
  TrendingUp, 
  Car,
  Menu,
  X,
  Home,
  CreditCard
} from 'lucide-react'
import glanzwerkLogo from './assets/glanzwerk_logo.png'
import './App.css'

// مكونات الصفحات
import Dashboard from './components/Dashboard'
import Customers from './components/Customers'
import Services from './components/Services'
import Invoices from './components/Invoices'
import Payments from './components/Payments'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <AppContent sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      </div>
    </Router>
  )
}

function AppContent({ sidebarOpen, setSidebarOpen }) {
  const location = useLocation()

  const navigation = [
    { name: 'لوحة التحكم', href: '/', icon: Home, current: location.pathname === '/' },
    { name: 'العملاء', href: '/customers', icon: Users, current: location.pathname === '/customers' },
    { name: 'الخدمات', href: '/services', icon: Car, current: location.pathname === '/services' },
    { name: 'الفواتير', href: '/invoices', icon: FileText, current: location.pathname === '/invoices' },
    { name: 'المدفوعات', href: '/payments', icon: CreditCard, current: location.pathname === '/payments' },
  ]

  return (
    <>
      {/* Sidebar للهواتف المحمولة */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
          <div className="flex h-16 items-center justify-between px-4 border-b">
            <img className="h-10 w-auto" src={glanzwerkLogo} alt="Glanzwerk" />
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
              <X className="h-6 w-6" />
            </Button>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                  item.current
                    ? 'bg-green-100 text-green-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="ml-3 h-6 w-6 flex-shrink-0" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Sidebar للشاشات الكبيرة */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200">
          <div className="flex h-16 items-center px-4 border-b">
            <img className="h-12 w-auto" src={glanzwerkLogo} alt="Glanzwerk" />
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                  item.current
                    ? 'bg-green-100 text-green-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className="ml-3 h-6 w-6 flex-shrink-0" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* المحتوى الرئيسي */}
      <div className="lg:pl-64">
        {/* شريط علوي للهواتف المحمولة */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm lg:hidden">
          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </Button>
          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex items-center">
              <h1 className="text-lg font-semibold text-gray-900">Glanzwerk Rheinland</h1>
            </div>
          </div>
        </div>

        {/* محتوى الصفحة */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/services" element={<Services />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/payments" element={<Payments />} />
            </Routes>
          </div>
        </main>
      </div>
    </>
  )
}

export default App

