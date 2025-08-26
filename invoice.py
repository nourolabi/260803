from flask_sqlalchemy import SQLAlchemy
from src.models.user import db
from datetime import datetime, timedelta

class Invoice(db.Model):
    __tablename__ = 'invoices'
    
    invoice_id = db.Column(db.Integer, primary_key=True)
    invoice_number = db.Column(db.String(20), unique=True, nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('customers.customer_id'), nullable=False)
    invoice_date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date())
    due_date = db.Column(db.Date, nullable=False)
    total_amount = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    discount_type = db.Column(db.String(20), nullable=True)  # 'percentage', 'fixed', 'loyalty'
    discount_value = db.Column(db.Numeric(10, 2), nullable=True, default=0)
    final_amount = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    payment_status = db.Column(db.String(20), nullable=False, default='unpaid')  # 'paid', 'unpaid', 'partial'
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    
    # العلاقات
    items = db.relationship('InvoiceItem', backref='invoice', lazy=True, cascade='all, delete-orphan')
    payments = db.relationship('Payment', backref='invoice', lazy=True, cascade='all, delete-orphan')

    def __init__(self, **kwargs):
        super(Invoice, self).__init__(**kwargs)
        if not self.due_date:
            self.due_date = (datetime.utcnow() + timedelta(days=30)).date()
        if not self.invoice_number:
            self.invoice_number = self.generate_invoice_number()

    def generate_invoice_number(self):
        # توليد رقم فاتورة فريد
        from datetime import datetime
        year = datetime.now().year
        # البحث عن آخر فاتورة في السنة الحالية
        last_invoice = Invoice.query.filter(
            Invoice.invoice_number.like(f'INV-{year}-%')
        ).order_by(Invoice.invoice_id.desc()).first()
        
        if last_invoice:
            # استخراج الرقم التسلسلي من آخر فاتورة
            last_number = int(last_invoice.invoice_number.split('-')[-1])
            new_number = last_number + 1
        else:
            new_number = 1
            
        return f'INV-{year}-{new_number:04d}'

    def calculate_totals(self):
        """حساب المجاميع الإجمالية للفاتورة"""
        self.total_amount = sum(item.total_price for item in self.items)
        
        # تطبيق الخصم
        discount_amount = 0
        if self.discount_type and self.discount_value:
            if self.discount_type == 'percentage':
                discount_amount = (self.total_amount * self.discount_value) / 100
            elif self.discount_type in ['fixed', 'loyalty']:
                discount_amount = self.discount_value
                
        self.final_amount = self.total_amount - discount_amount

    def __repr__(self):
        return f'<Invoice {self.invoice_number}>'

    def to_dict(self):
        return {
            'invoice_id': self.invoice_id,
            'invoice_number': self.invoice_number,
            'customer_id': self.customer_id,
            'customer_name': self.customer.name if self.customer else None,
            'invoice_date': self.invoice_date.isoformat() if self.invoice_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'total_amount': float(self.total_amount),
            'discount_type': self.discount_type,
            'discount_value': float(self.discount_value) if self.discount_value else 0,
            'final_amount': float(self.final_amount),
            'payment_status': self.payment_status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'items': [item.to_dict() for item in self.items],
            'payments': [payment.to_dict() for payment in self.payments]
        }

class InvoiceItem(db.Model):
    __tablename__ = 'invoice_items'
    
    item_id = db.Column(db.Integer, primary_key=True)
    invoice_id = db.Column(db.Integer, db.ForeignKey('invoices.invoice_id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('services.service_id'), nullable=False)
    car_type = db.Column(db.String(20), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(db.Numeric(10, 2), nullable=False)
    total_price = db.Column(db.Numeric(10, 2), nullable=False)
    
    # العلاقة مع الخدمة
    service = db.relationship('Service', backref='invoice_items')

    def __init__(self, **kwargs):
        super(InvoiceItem, self).__init__(**kwargs)
        if self.unit_price and self.quantity:
            self.total_price = self.unit_price * self.quantity

    def __repr__(self):
        return f'<InvoiceItem {self.service.name if self.service else "Unknown"} - {self.total_price}€>'

    def to_dict(self):
        return {
            'item_id': self.item_id,
            'invoice_id': self.invoice_id,
            'service_id': self.service_id,
            'service_name': self.service.name if self.service else None,
            'car_type': self.car_type,
            'quantity': self.quantity,
            'unit_price': float(self.unit_price),
            'total_price': float(self.total_price)
        }

