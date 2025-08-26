from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from datetime import datetime
import os

class InvoicePDFGenerator:
    def __init__(self):
        self.page_width, self.page_height = A4
        self.margin = 2 * cm
        
        # تسجيل خط عربي (إذا كان متوفراً)
        try:
            # يمكن إضافة خط عربي هنا إذا كان متوفراً
            pass
        except:
            pass
    
    def generate_invoice_pdf(self, invoice_data, output_path):
        """
        إنتاج فاتورة PDF
        """
        doc = SimpleDocTemplate(
            output_path,
            pagesize=A4,
            rightMargin=self.margin,
            leftMargin=self.margin,
            topMargin=self.margin,
            bottomMargin=self.margin
        )
        
        # إنشاء قائمة العناصر
        story = []
        
        # إضافة الشعار والعنوان
        story.extend(self._add_header(invoice_data))
        
        # إضافة معلومات الشركة والعميل
        story.extend(self._add_company_customer_info(invoice_data))
        
        # إضافة تفاصيل الفاتورة
        story.extend(self._add_invoice_details(invoice_data))
        
        # إضافة جدول الخدمات
        story.extend(self._add_services_table(invoice_data))
        
        # إضافة الإجماليات
        story.extend(self._add_totals(invoice_data))
        
        # إضافة الملاحظات والشروط
        story.extend(self._add_footer(invoice_data))
        
        # بناء PDF
        doc.build(story)
        
        return output_path
    
    def _add_header(self, invoice_data):
        """إضافة الشعار والعنوان"""
        elements = []
        
        # جدول للشعار والعنوان
        header_data = [
            ['GLANZWERK Rheinland', ''],
            ['Grün gedacht, sauber gemacht', '']
        ]
        
        # إذا كان الشعار متوفراً
        logo_path = '/home/ubuntu/upload/glanzwerk_logo.png'
        if os.path.exists(logo_path):
            try:
                logo = Image(logo_path, width=3*cm, height=3*cm)
                header_data[0][1] = logo
            except:
                pass
        
        header_table = Table(header_data, colWidths=[12*cm, 6*cm])
        header_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
            ('FONTNAME', (0, 0), (0, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (0, 0), 16),
            ('FONTNAME', (0, 1), (0, 1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (0, 1), 12),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ]))
        
        elements.append(header_table)
        elements.append(Spacer(1, 1*cm))
        
        return elements
    
    def _add_company_customer_info(self, invoice_data):
        """إضافة معلومات الشركة والعميل"""
        elements = []
        
        # معلومات الشركة والعميل
        company_info = [
            ['Glanzwerk Rheinland', 'Rechnung an:'],
            ['Kratzer Str. 1', invoice_data.get('customer_name', '')],
            ['50356 Neuwied', invoice_data.get('customer_address', '')],
            ['Tel: +49 171 1858241', ''],
            ['', '']
        ]
        
        info_table = Table(company_info, colWidths=[9*cm, 9*cm])
        info_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('FONTNAME', (1, 0), (1, 0), 'Helvetica-Bold'),
            ('FONTNAME', (1, 1), (1, 1), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        elements.append(info_table)
        elements.append(Spacer(1, 1*cm))
        
        return elements
    
    def _add_invoice_details(self, invoice_data):
        """إضافة تفاصيل الفاتورة"""
        elements = []
        
        # تفاصيل الفاتورة
        invoice_details = [
            ['Rechnungsnummer:', invoice_data.get('invoice_number', '')],
            ['Rechnungsdatum:', invoice_data.get('invoice_date', '')],
            ['Fälligkeitsdatum:', invoice_data.get('due_date', '')],
        ]
        
        details_table = Table(invoice_details, colWidths=[6*cm, 6*cm])
        details_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        elements.append(details_table)
        elements.append(Spacer(1, 0.5*cm))
        
        return elements
    
    def _add_services_table(self, invoice_data):
        """إضافة جدول الخدمات"""
        elements = []
        
        # عنوان الجدول
        title = Paragraph('<b>Leistungen</b>', getSampleStyleSheet()['Heading2'])
        elements.append(title)
        elements.append(Spacer(1, 0.3*cm))
        
        # رأس الجدول
        table_data = [
            ['Beschreibung', 'Fahrzeugtyp', 'Menge', 'Einzelpreis', 'Gesamtpreis']
        ]
        
        # إضافة الخدمات
        total_amount = 0
        for item in invoice_data.get('items', []):
            car_type_label = self._get_car_type_label(item.get('car_type', 'normal'))
            unit_price = float(item.get('unit_price', 0))
            quantity = int(item.get('quantity', 1))
            line_total = unit_price * quantity
            total_amount += line_total
            
            table_data.append([
                item.get('service_name', ''),
                car_type_label,
                str(quantity),
                f"€{unit_price:.2f}",
                f"€{line_total:.2f}"
            ])
        
        # إنشاء الجدول
        services_table = Table(table_data, colWidths=[6*cm, 3*cm, 2*cm, 3*cm, 3*cm])
        services_table.setStyle(TableStyle([
            # رأس الجدول
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            
            # محتوى الجدول
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('ALIGN', (0, 1), (0, -1), 'LEFT'),  # الوصف محاذاة يسار
            ('ALIGN', (2, 1), (-1, -1), 'RIGHT'),  # الأرقام محاذاة يمين
            
            # حدود الجدول
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        elements.append(services_table)
        elements.append(Spacer(1, 0.5*cm))
        
        return elements
    
    def _add_totals(self, invoice_data):
        """إضافة الإجماليات"""
        elements = []
        
        subtotal = float(invoice_data.get('subtotal', 0))
        discount_amount = float(invoice_data.get('discount_amount', 0))
        tax_amount = float(invoice_data.get('tax_amount', 0))
        final_amount = float(invoice_data.get('final_amount', 0))
        
        # جدول الإجماليات
        totals_data = [
            ['Zwischensumme:', f"€{subtotal:.2f}"],
        ]
        
        if discount_amount > 0:
            totals_data.append(['Rabatt:', f"-€{discount_amount:.2f}"])
        
        if tax_amount > 0:
            totals_data.append(['MwSt. (19%):', f"€{tax_amount:.2f}"])
        
        totals_data.append(['', ''])  # خط فارغ
        totals_data.append(['Gesamtbetrag:', f"€{final_amount:.2f}"])
        
        totals_table = Table(totals_data, colWidths=[12*cm, 3*cm])
        totals_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
            ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
            ('FONTNAME', (0, 0), (-1, -2), 'Helvetica'),
            ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -2), 10),
            ('FONTSIZE', (0, -1), (-1, -1), 12),
            ('LINEABOVE', (0, -1), (-1, -1), 2, colors.black),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        elements.append(totals_table)
        elements.append(Spacer(1, 1*cm))
        
        return elements
    
    def _add_footer(self, invoice_data):
        """إضافة الملاحظات والشروط"""
        elements = []
        
        # الملاحظات
        notes = invoice_data.get('notes', '')
        if notes:
            notes_title = Paragraph('<b>Anmerkungen:</b>', getSampleStyleSheet()['Normal'])
            notes_content = Paragraph(notes, getSampleStyleSheet()['Normal'])
            elements.append(notes_title)
            elements.append(notes_content)
            elements.append(Spacer(1, 0.5*cm))
        
        # شروط الدفع
        payment_terms = """
        <b>Zahlungsbedingungen:</b><br/>
        Bitte überweisen Sie den Rechnungsbetrag innerhalb von 14 Tagen nach Rechnungsdatum.<br/>
        Bei Fragen zu dieser Rechnung kontaktieren Sie uns unter +49 171 1858241.<br/><br/>
        
        <b>Bankverbindung:</b><br/>
        Kontoinhaber: Glanzwerk Rheinland<br/>
        IBAN: DE89 3704 0044 0532 0130 00<br/>
        BIC: COBADEFFXXX<br/>
        Bank: Commerzbank AG
        """
        
        terms_paragraph = Paragraph(payment_terms, getSampleStyleSheet()['Normal'])
        elements.append(terms_paragraph)
        
        return elements
    
    def _get_car_type_label(self, car_type):
        """تحويل نوع السيارة إلى تسمية ألمانية"""
        labels = {
            'normal': 'Normal',
            'mittelklasse': 'Mittelklasse',
            'suv_van': 'SUV/VAN'
        }
        return labels.get(car_type, 'Normal')

