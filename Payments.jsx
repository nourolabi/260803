import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  CreditCard, 
  Euro,
  Calendar,
  FileText,
  Banknote
} from 'lucide-react'

export default function Payments() {
  const [payments, setPayments] = useState([])
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState(null)
  const [formData, setFormData] = useState({
    invoice_id: '',
    payment_date: new Date().toISOString().split('T')[0],
    amount: '',
    payment_method: 'cash',
    notes: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [paymentsRes, invoicesRes] = await Promise.all([
        fetch('/api/payments'),
        fetch('/api/invoices')
      ])

      const paymentsData = await paymentsRes.json()
      const invoicesData = await invoicesRes.json()

      setPayments(paymentsData.payments || paymentsData)
      setInvoices(invoicesData.invoices || invoicesData)
    } catch (error) {
      console.error('خطأ في جلب البيانات:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const url = editingPayment ? `/api/payments/${editingPayment.payment_id}` : '/api/payments'
      const method = editingPayment ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount)
        }),
      })

      if (response.ok) {
        await fetchData()
        setIsDialogOpen(false)
        resetForm()
      } else {
        const error = await response.json()
        alert('خطأ: ' + error.error)
      }
    } catch (error) {
      console.error('خطأ في حفظ الدفعة:', error)
      alert('حدث خطأ أثناء حفظ البيانات')
    }
  }

  const handleEdit = (payment) => {
    setEditingPayment(payment)
    setFormData({
      invoice_id: payment.invoice_id.toString(),
      payment_date: payment.payment_date,
      amount: payment.amount.toString(),
      payment_method: payment.payment_method,
      notes: payment.notes || ''
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (paymentId) => {
    if (!confirm('هل أنت متأكد من حذف هذه الدفعة؟')) return

    try {
      const response = await fetch(`/api/payments/${paymentId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchData()
      } else {
        const error = await response.json()
        alert('خطأ: ' + error.error)
      }
    } catch (error) {
      console.error('خطأ في حذف الدفعة:', error)
      alert('حدث خطأ أثناء حذف الدفعة')
    }
  }

  const resetForm = () => {
    setFormData({
      invoice_id: '',
      payment_date: new Date().toISOString().split('T')[0],
      amount: '',
      payment_method: 'cash',
      notes: ''
    })
    setEditingPayment(null)
  }

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'cash':
        return 'نقداً'
      case 'bank_transfer':
        return 'تحويل بنكي'
      case 'card':
        return 'بطاقة'
      default:
        return method
    }
  }

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'cash':
        return <Banknote className="h-4 w-4" />
      case 'bank_transfer':
        return <CreditCard className="h-4 w-4" />
      case 'card':
        return <CreditCard className="h-4 w-4" />
      default:
        return <CreditCard className="h-4 w-4" />
    }
  }

  const getInvoiceInfo = (invoiceId) => {
    const invoice = invoices.find(inv => inv.invoice_id === invoiceId)
    return invoice ? {
      number: invoice.invoice_number,
      customer: invoice.customer_name,
      amount: invoice.final_amount
    } : null
  }

  const filteredPayments = payments.filter(payment => {
    const invoiceInfo = getInvoiceInfo(payment.invoice_id)
    return payment.payment_id.toString().includes(searchTerm) ||
           (invoiceInfo && invoiceInfo.number.toLowerCase().includes(searchTerm.toLowerCase())) ||
           (invoiceInfo && invoiceInfo.customer && invoiceInfo.customer.toLowerCase().includes(searchTerm.toLowerCase()))
  })

  // حساب الإحصائيات
  const totalPayments = payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0)
  const cashPayments = payments.filter(p => p.payment_method === 'cash').reduce((sum, p) => sum + parseFloat(p.amount), 0)
  const cardPayments = payments.filter(p => p.payment_method === 'card').reduce((sum, p) => sum + parseFloat(p.amount), 0)
  const transferPayments = payments.filter(p => p.payment_method === 'bank_transfer').reduce((sum, p) => sum + parseFloat(p.amount), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* العنوان والأزرار */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المدفوعات</h1>
          <p className="text-gray-600">تسجيل ومتابعة المدفوعات المستلمة</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 ml-2" />
              تسجيل دفعة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingPayment ? 'تعديل الدفعة' : 'تسجيل دفعة جديدة'}
              </DialogTitle>
              <DialogDescription>
                {editingPayment ? 'تعديل بيانات الدفعة' : 'أدخل بيانات الدفعة الجديدة'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="invoice">الفاتورة *</Label>
                  <Select value={formData.invoice_id} onValueChange={(value) => setFormData({...formData, invoice_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفاتورة" />
                    </SelectTrigger>
                    <SelectContent>
                      {invoices.filter(inv => inv.payment_status !== 'paid').map((invoice) => (
                        <SelectItem key={invoice.invoice_id} value={invoice.invoice_id.toString()}>
                          {invoice.invoice_number} - {invoice.customer_name} (€{invoice.final_amount})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="payment_date">تاريخ الدفع</Label>
                    <Input
                      id="payment_date"
                      type="date"
                      value={formData.payment_date}
                      onChange={(e) => setFormData({...formData, payment_date: e.target.value})}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="amount">المبلغ (€) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.amount}
                      onChange={(e) => setFormData({...formData, amount: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="payment_method">طريقة الدفع</Label>
                  <Select value={formData.payment_method} onValueChange={(value) => setFormData({...formData, payment_method: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">نقداً</SelectItem>
                      <SelectItem value="card">بطاقة</SelectItem>
                      <SelectItem value="bank_transfer">تحويل بنكي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="notes">ملاحظات</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  {editingPayment ? 'تحديث' : 'تسجيل'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* إحصائيات المدفوعات */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المدفوعات</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalPayments.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{payments.length} دفعة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المدفوعات النقدية</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{cashPayments.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">نقداً</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مدفوعات البطاقة</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{cardPayments.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">بطاقة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">التحويلات البنكية</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{transferPayments.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">تحويل بنكي</p>
          </CardContent>
        </Card>
      </div>

      {/* شريط البحث */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="البحث في المدفوعات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* جدول المدفوعات */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة المدفوعات ({filteredPayments.length})</CardTitle>
          <CardDescription>جميع المدفوعات المسجلة في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPayments.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الدفعة</TableHead>
                    <TableHead>الفاتورة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>تاريخ الدفع</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>طريقة الدفع</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => {
                    const invoiceInfo = getInvoiceInfo(payment.invoice_id)
                    return (
                      <TableRow key={payment.payment_id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-gray-400" />
                            #{payment.payment_id}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-gray-400" />
                            {invoiceInfo ? invoiceInfo.number : 'غير محدد'}
                          </div>
                        </TableCell>
                        <TableCell>
                          {invoiceInfo ? invoiceInfo.customer : 'غير محدد'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {new Date(payment.payment_date).toLocaleDateString('ar-EG')}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Euro className="h-4 w-4 text-green-600" />
                            <span className="font-medium text-green-600">{payment.amount}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getPaymentMethodIcon(payment.payment_method)}
                            <Badge variant="outline">
                              {getPaymentMethodLabel(payment.payment_method)}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(payment)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(payment.payment_id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد مدفوعات</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm ? 'لم يتم العثور على مدفوعات مطابقة للبحث' : 'ابدأ بتسجيل دفعة جديدة'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

