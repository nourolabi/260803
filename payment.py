from flask_sqlalchemy import SQLAlchemy
from src.models.user import db
from datetime import datetime

class Payment(db.Model):
    __tablename__ = 'payments'
    
    payment_id = db.Column(db.Integer, primary_key=True)
    invoice_id = db.Column(db.Integer, db.ForeignKey('invoices.invoice_id'), nullable=False)
    payment_date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date())
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    payment_method = db.Column(db.String(20), nullable=False)  # 'cash', 'bank_transfer', 'card'
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

    def __repr__(self):
        return f'<Payment {self.amount}€ for Invoice {self.invoice_id}>'

    def to_dict(self):
        return {
            'payment_id': self.payment_id,
            'invoice_id': self.invoice_id,
            'payment_date': self.payment_date.isoformat() if self.payment_date else None,
            'amount': float(self.amount),
            'payment_method': self.payment_method,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

