from flask_sqlalchemy import SQLAlchemy
from src.models.user import db

class Service(db.Model):
    __tablename__ = 'services'
    
    service_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=True)
    category = db.Column(db.String(50), nullable=False)  # 'main' أو 'additional'
    
    # العلاقة مع أسعار الخدمات
    prices = db.relationship('ServicePrice', backref='service', lazy=True, cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Service {self.name}>'

    def to_dict(self):
        return {
            'service_id': self.service_id,
            'name': self.name,
            'description': self.description,
            'category': self.category,
            'prices': [price.to_dict() for price in self.prices]
        }

class ServicePrice(db.Model):
    __tablename__ = 'service_prices'
    
    price_id = db.Column(db.Integer, primary_key=True)
    service_id = db.Column(db.Integer, db.ForeignKey('services.service_id'), nullable=False)
    car_type = db.Column(db.String(20), nullable=False)  # 'normal', 'mittelklasse', 'suv_van'
    price = db.Column(db.Numeric(10, 2), nullable=False)

    def __repr__(self):
        return f'<ServicePrice {self.service.name} - {self.car_type}: {self.price}€>'

    def to_dict(self):
        return {
            'price_id': self.price_id,
            'service_id': self.service_id,
            'car_type': self.car_type,
            'price': float(self.price)
        }

