"""
ملف لإدراج البيانات الأولية للخدمات والأسعار
"""
from src.models.user import db
from src.models.service import Service, ServicePrice

def init_services():
    """إدراج الخدمات والأسعار الأولية"""
    
    # التحقق من وجود البيانات مسبقاً
    if Service.query.count() > 0:
        print("البيانات موجودة مسبقاً")
        return
    
    # الخدمات الرئيسية
    main_services = [
        {
            'name': 'Außenreinigung',
            'description': 'تنظيف خارجي شامل للسيارة',
            'category': 'main',
            'prices': [
                {'car_type': 'normal', 'price': 39.00},
                {'car_type': 'mittelklasse', 'price': 49.00},
                {'car_type': 'suv_van', 'price': 59.00}
            ]
        },
        {
            'name': 'Innenreinigung',
            'description': 'تنظيف داخلي شامل للسيارة',
            'category': 'main',
            'prices': [
                {'car_type': 'normal', 'price': 49.00},
                {'car_type': 'mittelklasse', 'price': 59.00},
                {'car_type': 'suv_van', 'price': 69.00}
            ]
        },
        {
            'name': 'Komplettpaket',
            'description': 'باقة كاملة - تنظيف داخلي وخارجي',
            'category': 'main',
            'prices': [
                {'car_type': 'normal', 'price': 75.00},
                {'car_type': 'mittelklasse', 'price': 90.00},
                {'car_type': 'suv_van', 'price': 100.00}
            ]
        },
        {
            'name': 'GlanzWerk Premium',
            'description': 'خدمة بريميوم شاملة',
            'category': 'main',
            'prices': [
                {'car_type': 'normal', 'price': 129.00},
                {'car_type': 'mittelklasse', 'price': 145.00},
                {'car_type': 'suv_van', 'price': 165.00}
            ]
        }
    ]
    
    # الخدمات الإضافية
    additional_services = [
        {
            'name': 'Handpolitur',
            'description': 'تلميع يدوي للسيارة',
            'category': 'additional',
            'prices': [
                {'car_type': 'normal', 'price': 39.00},
                {'car_type': 'mittelklasse', 'price': 39.00},
                {'car_type': 'suv_van', 'price': 39.00}
            ]
        },
        {
            'name': 'Leder-/Polsterreinigung',
            'description': 'تنظيف الجلد والمقاعد',
            'category': 'additional',
            'prices': [
                {'car_type': 'normal', 'price': 35.00},
                {'car_type': 'mittelklasse', 'price': 35.00},
                {'car_type': 'suv_van', 'price': 35.00}
            ]
        },
        {
            'name': 'Tierhaarentfernung',
            'description': 'إزالة شعر الحيوانات',
            'category': 'additional',
            'prices': [
                {'car_type': 'normal', 'price': 19.00},
                {'car_type': 'mittelklasse', 'price': 19.00},
                {'car_type': 'suv_van', 'price': 19.00}
            ]
        },
        {
            'name': 'Ozonbehandlung',
            'description': 'معالجة بالأوزون لإزالة الروائح',
            'category': 'additional',
            'prices': [
                {'car_type': 'normal', 'price': 25.00},
                {'car_type': 'mittelklasse', 'price': 25.00},
                {'car_type': 'suv_van', 'price': 25.00}
            ]
        },
        {
            'name': 'Motorraum reinigen',
            'description': 'تنظيف غرفة المحرك',
            'category': 'additional',
            'prices': [
                {'car_type': 'normal', 'price': 15.00},
                {'car_type': 'mittelklasse', 'price': 15.00},
                {'car_type': 'suv_van', 'price': 15.00}
            ]
        },
        {
            'name': 'Nano-Keramik-Versiegelung',
            'description': 'طلاء نانو سيراميك للحماية',
            'category': 'additional',
            'prices': [
                {'car_type': 'normal', 'price': 199.00},
                {'car_type': 'mittelklasse', 'price': 199.00},
                {'car_type': 'suv_van', 'price': 199.00}
            ]
        }
    ]
    
    # إدراج جميع الخدمات
    all_services = main_services + additional_services
    
    for service_data in all_services:
        # إنشاء الخدمة
        service = Service(
            name=service_data['name'],
            description=service_data['description'],
            category=service_data['category']
        )
        db.session.add(service)
        db.session.flush()  # للحصول على service_id
        
        # إضافة الأسعار
        for price_data in service_data['prices']:
            price = ServicePrice(
                service_id=service.service_id,
                car_type=price_data['car_type'],
                price=price_data['price']
            )
            db.session.add(price)
    
    db.session.commit()
    print(f"تم إدراج {len(all_services)} خدمة بنجاح")

if __name__ == '__main__':
    from src.main import app
    with app.app_context():
        init_services()

