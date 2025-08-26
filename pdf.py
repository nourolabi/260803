from flask import Blueprint, request, jsonify, send_file
from src.models.invoice import Invoice
from src.models.customer import Customer
from src.utils.pdf_generator import InvoicePDFGenerator
import os
import tempfile
from datetime import datetime

pdf_bp = Blueprint('pdf', __name__)

@pdf_bp.route('/api/invoices/<int:invoice_id>/pdf', methods=['GET'])
def generate_invoice_pdf(invoice_id):
    """إنتاج PDF للفاتورة"""
    try:
        # جلب بيانات الفاتورة
        invoice = Invoice.get_by_id(invoice_id)
        if not invoice:
            return jsonify({'error': 'الفاتورة غير موجودة'}), 404
        
        # جلب بيانات العميل
        customer = Customer.get_by_id(invoice['customer_id'])
        customer_name = customer['name'] if customer else 'عميل غير محدد'
        customer_address = customer['address'] if customer else ''
        
        # تحضير بيانات الفاتورة للـ PDF
        pdf_data = {
            'invoice_number': invoice['invoice_number'],
            'invoice_date': invoice['invoice_date'],
            'due_date': invoice['due_date'],
            'customer_name': customer_name,
            'customer_address': customer_address,
            'items': invoice['items'],
            'subtotal': invoice['subtotal'],
            'discount_amount': invoice['discount_amount'],
            'tax_amount': invoice['tax_amount'],
            'final_amount': invoice['final_amount'],
            'notes': invoice.get('notes', '')
        }
        
        # إنشاء ملف PDF مؤقت
        temp_dir = tempfile.gettempdir()
        pdf_filename = f"invoice_{invoice['invoice_number']}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        pdf_path = os.path.join(temp_dir, pdf_filename)
        
        # إنتاج PDF
        generator = InvoicePDFGenerator()
        generator.generate_invoice_pdf(pdf_data, pdf_path)
        
        # إرسال الملف
        return send_file(
            pdf_path,
            as_attachment=True,
            download_name=f"Rechnung_{invoice['invoice_number']}.pdf",
            mimetype='application/pdf'
        )
        
    except Exception as e:
        print(f"خطأ في إنتاج PDF: {str(e)}")
        return jsonify({'error': 'حدث خطأ أثناء إنتاج PDF'}), 500

@pdf_bp.route('/api/invoices/<int:invoice_id>/preview', methods=['GET'])
def preview_invoice_pdf(invoice_id):
    """معاينة PDF للفاتورة"""
    try:
        # جلب بيانات الفاتورة
        invoice = Invoice.get_by_id(invoice_id)
        if not invoice:
            return jsonify({'error': 'الفاتورة غير موجودة'}), 404
        
        # جلب بيانات العميل
        customer = Customer.get_by_id(invoice['customer_id'])
        customer_name = customer['name'] if customer else 'عميل غير محدد'
        customer_address = customer['address'] if customer else ''
        
        # تحضير بيانات الفاتورة للـ PDF
        pdf_data = {
            'invoice_number': invoice['invoice_number'],
            'invoice_date': invoice['invoice_date'],
            'due_date': invoice['due_date'],
            'customer_name': customer_name,
            'customer_address': customer_address,
            'items': invoice['items'],
            'subtotal': invoice['subtotal'],
            'discount_amount': invoice['discount_amount'],
            'tax_amount': invoice['tax_amount'],
            'final_amount': invoice['final_amount'],
            'notes': invoice.get('notes', '')
        }
        
        # إنشاء ملف PDF مؤقت
        temp_dir = tempfile.gettempdir()
        pdf_filename = f"preview_{invoice['invoice_number']}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        pdf_path = os.path.join(temp_dir, pdf_filename)
        
        # إنتاج PDF
        generator = InvoicePDFGenerator()
        generator.generate_invoice_pdf(pdf_data, pdf_path)
        
        # إرسال الملف للمعاينة (بدون تحميل)
        return send_file(
            pdf_path,
            as_attachment=False,
            mimetype='application/pdf'
        )
        
    except Exception as e:
        print(f"خطأ في معاينة PDF: {str(e)}")
        return jsonify({'error': 'حدث خطأ أثناء معاينة PDF'}), 500

