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
  FileText, 
  Euro,
  Calendar,
  User,
  X
} from 'lucide-react'

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [customers, setCustomers] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [formData, setFormData] = useState({
    customer_id: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    discount_type: '',
    discount_value: 0,
    notes: '',
    items: []
  })
  const [newItem, setNewItem] = useState({
    service_id: '',
    car_type: 'normal',
    quantity: 1
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [invoicesRes, customersRes, servicesRes] = await Promise.all([
        fetch('/api/invoices'),
        fetch('/api/customers'),
        fetch('/api/services')
      ])

      const invoicesData = await invoicesRes.json()
      const customersData = await customersRes.json()
      const servicesData = await servicesRes.json()

      setInvoices(invoicesData.invoices || invoicesData)
      setCustomers(customersData)
      setServices(servicesData)
    } catch (error) {
      console.error('خطأ في جلب البيانات:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.items.length === 0) {
      alert('يجب إضافة خدمة واحدة على الأقل')
      return
    }

    try {
      const url = editingInvoice ? `/api/invoices/${editingInvoice.invoice_id}` : '/api/invoices'
      const method = editingInvoice ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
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
      console.error('خطأ في حفظ الفاتورة:', error)
      alert('حدث خطأ أثناء حفظ البيانات')
    }
  }

  const addItem = () => {
    if (!newItem.service_id) {
      alert('يرجى اختيار خدمة')
      return
    }

    const service = services.find(s => s.service_id === parseInt(newItem.service_id))
    if (!service) return

    const existingItemIndex = formData.items.findIndex(
      item => item.service_id === parseInt(newItem.service_id) && item.car_type === newItem.car_type
    )

    if (existingItemIndex >= 0) {
      // تحديث الكمية إذا كانت الخدمة موجودة
      const updatedItems = [...formData.items]
      updatedItems[existingItemIndex].quantity += newItem.quantity
      setFormData({...formData, items: updatedItems})
    } else {
      // إضافة خدمة جديدة
      const newItemData = {
        service_id: parseInt(newItem.service_id),
        car_type: newItem.car_type,
        quantity: newItem.quantity,
        service_name: service.name
      }
      setFormData({...formData, items: [...formData.items, newItemData]})
    }

    setNewItem({
      service_id: '',
      car_type: 'normal',
      quantity: 1
    })
  }

  const removeItem = (index) => {
    const updatedItems = formData.items.filter((_, i) => i !== index)
    setFormData({...formData, items: updatedItems})
  }

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice)
    setFormData({
      customer_id: invoice.customer_id.toString(),
      invoice_date: invoice.invoice_date,
      due_date: invoice.due_date,
      discount_type: invoice.discount_type || '',
      discount_value: invoice.discount_value || 0,
      notes: invoice.notes || '',
      items: invoice.items.map(item => ({
        service_id: item.service_id,
        car_type: item.car_type,
        quantity: item.quantity,
        service_name: item.service_name
      }))
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (invoiceId) => {
    if (!confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) return

    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchData()
      } else {
        const error = await response.json()
        alert('خطأ: ' + error.error)
      }
    } catch (error) {
      console.error('خطأ في حذف الفاتورة:', error)
      alert('حدث خطأ أثناء حذف الفاتورة')
    }
  }

  const resetForm = () => {
    setFormData({
      customer_id: '',
      invoice_date: new Date().toISOString().split('T')[0],
      due_date: '',
      discount_type: '',
      discount_value: 0,
      notes: '',
      items: []
    })
    setEditingInvoice(null)
    setNewItem({
      service_id: '',
      car_type: 'normal',
      quantity: 1
    })
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">مدفوعة</Badge>
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800">جزئية</Badge>
      case 'unpaid':
        return <Badge className="bg-red-100 text-red-800">غير مدفوعة</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (invoice.customer_name && invoice.customer_name.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || invoice.payment_status === statusFilter
    return matchesSearch && matchesStatus
  })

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
          <h1 className="text-2xl font-bold text-gray-900">إدارة الفواتير</h1>
          <p className="text-gray-600">إنشاء وإدارة فواتير العملاء</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 ml-2" />
              إنشاء فاتورة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingInvoice ? 'تعديل الفاتورة' : 'إنشاء فاتورة جديدة'}
              </DialogTitle>
              <DialogDescription>
                {editingInvoice ? 'تعديل بيانات الفاتورة' : 'أدخل بيانات الفاتورة الجديدة'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                {/* بيانات الفاتورة الأساسية */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="customer">العميل *</Label>
                    <Select value={formData.customer_id} onValueChange={(value) => setFormData({...formData, customer_id: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر العميل" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.customer_id} value={customer.customer_id.toString()}>
                            {customer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="invoice_date">تاريخ الفاتورة</Label>
                    <Input
                      id="invoice_date"
                      type="date"
                      value={formData.invoice_date}
                      onChange={(e) => setFormData({...formData, invoice_date: e.target.value})}
                    />
                  </div>
                </div>

                {/* الخصم */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="discount_type">نوع الخصم</Label>
                    <Select value={formData.discount_type} onValueChange={(value) => setFormData({...formData, discount_type: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نوع الخصم" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">بدون خصم</SelectItem>
                        <SelectItem value="percentage">نسبة مئوية</SelectItem>
                        <SelectItem value="fixed">مبلغ ثابت</SelectItem>
                        <SelectItem value="loyalty">خصم ولاء</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.discount_type && (
                    <div className="grid gap-2">
                      <Label htmlFor="discount_value">
                        قيمة الخصم {formData.discount_type === 'percentage' ? '(%)' : '(€)'}
                      </Label>
                      <Input
                        id="discount_value"
                        type="number"
                        step="0.01"
                        value={formData.discount_value}
                        onChange={(e) => setFormData({...formData, discount_value: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                  )}
                </div>

                {/* إضافة خدمة */}
                <div className="border-t pt-4">
                  <Label className="text-base font-medium">إضافة خدمة</Label>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    <Select value={newItem.service_id} onValueChange={(value) => setNewItem({...newItem, service_id: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الخدمة" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((service) => (
                          <SelectItem key={service.service_id} value={service.service_id.toString()}>
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={newItem.car_type} onValueChange={(value) => setNewItem({...newItem, car_type: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">عادية</SelectItem>
                        <SelectItem value="mittelklasse">متوسطة</SelectItem>
                        <SelectItem value="suv_van">SUV/VAN</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      min="1"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})}
                      placeholder="الكمية"
                    />
                    <Button type="button" onClick={addItem} size="sm">
                      إضافة
                    </Button>
                  </div>
                </div>

                {/* قائمة الخدمات المضافة */}
                {formData.items.length > 0 && (
                  <div className="border-t pt-4">
                    <Label className="text-base font-medium">الخدمات المضافة</Label>
                    <div className="mt-2 space-y-2">
                      {formData.items.map((item, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <div>
                            <span className="font-medium">{item.service_name}</span>
                            <span className="text-sm text-gray-500 ml-2">
                              ({item.car_type === 'normal' ? 'عادية' : 
                                item.car_type === 'mittelklasse' ? 'متوسطة' : 'SUV/VAN'}) 
                              × {item.quantity}
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ملاحظات */}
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
                  {editingInvoice ? 'تحديث' : 'إنشاء'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* شريط البحث والتصفية */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="البحث في الفواتير..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="paid">مدفوعة</SelectItem>
                <SelectItem value="partial">جزئية</SelectItem>
                <SelectItem value="unpaid">غير مدفوعة</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* جدول الفواتير */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الفواتير ({filteredInvoices.length})</CardTitle>
          <CardDescription>جميع الفواتير في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredInvoices.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>المبلغ الإجمالي</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.invoice_id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          {invoice.invoice_number}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          {invoice.customer_name || 'غير محدد'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {new Date(invoice.invoice_date).toLocaleDateString('ar-EG')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Euro className="h-4 w-4 text-green-600" />
                          <span className="font-medium">{invoice.final_amount}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(invoice.payment_status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(invoice)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(invoice.invoice_id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد فواتير</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || statusFilter !== 'all' ? 'لم يتم العثور على فواتير مطابقة للبحث' : 'ابدأ بإنشاء فاتورة جديدة'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

