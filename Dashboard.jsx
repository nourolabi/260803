import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { 
  Users, 
  FileText, 
  DollarSign, 
  TrendingUp, 
  Car,
  CreditCard,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalInvoices: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    recentInvoices: [],
    recentPayments: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // جلب إحصائيات العملاء
      const customersResponse = await fetch('/api/customers')
      const customers = await customersResponse.json()

      // جلب إحصائيات الفواتير
      const invoicesStatsResponse = await fetch('/api/invoices/stats')
      const invoicesStats = await invoicesStatsResponse.json()

      // جلب إحصائيات المدفوعات
      const paymentsStatsResponse = await fetch('/api/payments/stats')
      const paymentsStats = await paymentsStatsResponse.json()

      // جلب آخر الفواتير
      const recentInvoicesResponse = await fetch('/api/invoices?per_page=5')
      const recentInvoicesData = await recentInvoicesResponse.json()

      // جلب آخر المدفوعات
      const recentPaymentsResponse = await fetch('/api/payments?per_page=5')
      const recentPaymentsData = await recentPaymentsResponse.json()

      setStats({
        totalCustomers: customers.length || 0,
        totalInvoices: invoicesStats.total_invoices || 0,
        totalRevenue: invoicesStats.total_amount || 0,
        pendingPayments: invoicesStats.unpaid_amount || 0,
        recentInvoices: recentInvoicesData.invoices || [],
        recentPayments: recentPaymentsData.payments || []
      })
    } catch (error) {
      console.error('خطأ في جلب بيانات لوحة التحكم:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* العنوان الرئيسي */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">لوحة التحكم</h1>
        <p className="text-gray-600">نظرة عامة على أداء الأعمال</p>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي العملاء</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">عميل مسجل</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">فاتورة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">يورو</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المدفوعات المعلقة</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">€{stats.pendingPayments.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">غير مدفوعة</p>
          </CardContent>
        </Card>
      </div>

      {/* الأنشطة الأخيرة */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* آخر الفواتير */}
        <Card>
          <CardHeader>
            <CardTitle>آخر الفواتير</CardTitle>
            <CardDescription>أحدث 5 فواتير تم إنشاؤها</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentInvoices.length > 0 ? (
                stats.recentInvoices.map((invoice) => (
                  <div key={invoice.invoice_id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{invoice.invoice_number}</p>
                      <p className="text-xs text-gray-500">{invoice.customer_name}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium">€{invoice.final_amount}</p>
                      <Badge 
                        variant={
                          invoice.payment_status === 'paid' ? 'default' : 
                          invoice.payment_status === 'partial' ? 'secondary' : 'destructive'
                        }
                        className="text-xs"
                      >
                        {invoice.payment_status === 'paid' ? 'مدفوعة' : 
                         invoice.payment_status === 'partial' ? 'جزئية' : 'غير مدفوعة'}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">لا توجد فواتير حتى الآن</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* آخر المدفوعات */}
        <Card>
          <CardHeader>
            <CardTitle>آخر المدفوعات</CardTitle>
            <CardDescription>أحدث 5 مدفوعات تم استلامها</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentPayments.length > 0 ? (
                stats.recentPayments.map((payment) => (
                  <div key={payment.payment_id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">دفعة #{payment.payment_id}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(payment.payment_date).toLocaleDateString('ar-EG')}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-green-600">€{payment.amount}</p>
                      <p className="text-xs text-gray-500">
                        {payment.payment_method === 'cash' ? 'نقداً' : 
                         payment.payment_method === 'bank_transfer' ? 'تحويل بنكي' : 'بطاقة'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">لا توجد مدفوعات حتى الآن</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* أزرار الإجراءات السريعة */}
      <Card>
        <CardHeader>
          <CardTitle>الإجراءات السريعة</CardTitle>
          <CardDescription>الوظائف الأكثر استخداماً</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button className="h-20 flex-col space-y-2" variant="outline">
              <Users className="h-6 w-6" />
              <span>إضافة عميل جديد</span>
            </Button>
            <Button className="h-20 flex-col space-y-2" variant="outline">
              <FileText className="h-6 w-6" />
              <span>إنشاء فاتورة</span>
            </Button>
            <Button className="h-20 flex-col space-y-2" variant="outline">
              <CreditCard className="h-6 w-6" />
              <span>تسجيل دفعة</span>
            </Button>
            <Button className="h-20 flex-col space-y-2" variant="outline">
              <Car className="h-6 w-6" />
              <span>إدارة الخدمات</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

