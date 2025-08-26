import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { 
  Car, 
  Euro, 
  Settings,
  Wrench,
  Sparkles
} from 'lucide-react'

export default function Services() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services')
      const data = await response.json()
      setServices(data)
    } catch (error) {
      console.error('خطأ في جلب الخدمات:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCarTypeLabel = (carType) => {
    switch (carType) {
      case 'normal':
        return 'سيارة عادية'
      case 'mittelklasse':
        return 'الفئة المتوسطة'
      case 'suv_van':
        return 'SUV/VAN'
      default:
        return carType
    }
  }

  const getCategoryIcon = (category) => {
    return category === 'main' ? <Car className="h-4 w-4" /> : <Wrench className="h-4 w-4" />
  }

  const getCategoryLabel = (category) => {
    return category === 'main' ? 'خدمة رئيسية' : 'خدمة إضافية'
  }

  const getCategoryColor = (category) => {
    return category === 'main' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  // تجميع الخدمات حسب الفئة
  const mainServices = services.filter(service => service.category === 'main')
  const additionalServices = services.filter(service => service.category === 'additional')

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">إدارة الخدمات والأسعار</h1>
        <p className="text-gray-600">عرض جميع الخدمات المتاحة وأسعارها</p>
      </div>

      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الخدمات الرئيسية</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mainServices.length}</div>
            <p className="text-xs text-muted-foreground">خدمة أساسية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الخدمات الإضافية</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{additionalServices.length}</div>
            <p className="text-xs text-muted-foreground">خدمة إضافية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الخدمات</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{services.length}</div>
            <p className="text-xs text-muted-foreground">خدمة متاحة</p>
          </CardContent>
        </Card>
      </div>

      {/* الخدمات الرئيسية */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Car className="h-5 w-5" />
            الخدمات الرئيسية ({mainServices.length})
          </CardTitle>
          <CardDescription>الخدمات الأساسية لتنظيف السيارات</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم الخدمة</TableHead>
                  <TableHead>الوصف</TableHead>
                  <TableHead>سيارة عادية</TableHead>
                  <TableHead>الفئة المتوسطة</TableHead>
                  <TableHead>SUV/VAN</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mainServices.map((service) => (
                  <TableRow key={service.service_id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(service.category)}
                        {service.name}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <span className="truncate">{service.description}</span>
                    </TableCell>
                    {['normal', 'mittelklasse', 'suv_van'].map((carType) => {
                      const price = service.prices.find(p => p.car_type === carType)
                      return (
                        <TableCell key={carType}>
                          <div className="flex items-center gap-1">
                            <Euro className="h-4 w-4 text-green-600" />
                            <span className="font-medium">{price ? price.price.toFixed(2) : 'N/A'}</span>
                          </div>
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* الخدمات الإضافية */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            الخدمات الإضافية ({additionalServices.length})
          </CardTitle>
          <CardDescription>خدمات إضافية يمكن إضافتها للخدمات الرئيسية</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم الخدمة</TableHead>
                  <TableHead>الوصف</TableHead>
                  <TableHead>سيارة عادية</TableHead>
                  <TableHead>الفئة المتوسطة</TableHead>
                  <TableHead>SUV/VAN</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {additionalServices.map((service) => (
                  <TableRow key={service.service_id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(service.category)}
                        {service.name}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <span className="truncate">{service.description}</span>
                    </TableCell>
                    {['normal', 'mittelklasse', 'suv_van'].map((carType) => {
                      const price = service.prices.find(p => p.car_type === carType)
                      return (
                        <TableCell key={carType}>
                          <div className="flex items-center gap-1">
                            <Euro className="h-4 w-4 text-blue-600" />
                            <span className="font-medium">+{price ? price.price.toFixed(2) : 'N/A'}</span>
                          </div>
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ملاحظات مهمة */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">ملاحظات مهمة</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-800">
          <ul className="space-y-2 text-sm">
            <li>• الأسعار المعروضة تشمل ضريبة القيمة المضافة</li>
            <li>• الخدمات الإضافية يتم إضافتها للخدمات الرئيسية</li>
            <li>• أسعار الخدمات الإضافية ثابتة لجميع أنواع السيارات (باستثناء Nano-Keramik-Versiegelung)</li>
            <li>• يمكن تطبيق خصومات على إجمالي الفاتورة</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

