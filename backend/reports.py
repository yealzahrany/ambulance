from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors
from arabic_reshaper import reshape
from bidi.algorithm import get_display
from io import BytesIO
from datetime import datetime

def reshape_arabic(text):
    """Helper function to reshape Arabic text for PDF"""
    if not text:
        return ""
    reshaped = reshape(str(text))
    return get_display(reshaped)

def create_daily_check_report(checks_data, ambulance_info, date_from, date_to):
    """Create PDF report for daily checks"""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Title
    y_position = height - 2*cm
    c.setFont("Helvetica-Bold", 16)
    title = reshape_arabic(f"تقرير التشييك اليومي - {ambulance_info.get('vehicle_number', 'N/A')}")
    c.drawRightString(width - 2*cm, y_position, title)
    
    y_position -= 1*cm
    c.setFont("Helvetica", 10)
    date_range = reshape_arabic(f"من {date_from} إلى {date_to}")
    c.drawRightString(width - 2*cm, y_position, date_range)
    
    y_position -= 1.5*cm
    
    # Table headers
    c.setFont("Helvetica-Bold", 10)
    headers = [
        reshape_arabic("التاريخ"),
        reshape_arabic("النوع"),
        reshape_arabic("الفاحص"),
        reshape_arabic("الحالة"),
        reshape_arabic("ملاحظات")
    ]
    
    x_positions = [width - 2*cm, width - 5*cm, width - 9*cm, width - 13*cm, width - 17*cm]
    
    for i, header in enumerate(headers):
        c.drawRightString(x_positions[i], y_position, header)
    
    y_position -= 0.5*cm
    c.line(2*cm, y_position, width - 2*cm, y_position)
    y_position -= 0.5*cm
    
    # Data rows
    c.setFont("Helvetica", 9)
    for check in checks_data:
        if y_position < 3*cm:
            c.showPage()
            y_position = height - 2*cm
            c.setFont("Helvetica", 9)
        
        check_type = reshape_arabic("سائق" if check.get('check_type') == 'driver' else "تمريض")
        checker_name = reshape_arabic(check.get('checker_name', 'N/A'))
        date = check.get('date', 'N/A')
        status = reshape_arabic("مكتمل" if check.get('status') == 'completed' else "معلق")
        notes = reshape_arabic(check.get('notes', '-')[:30])
        
        c.drawRightString(x_positions[0], y_position, date)
        c.drawRightString(x_positions[1], y_position, check_type)
        c.drawRightString(x_positions[2], y_position, checker_name)
        c.drawRightString(x_positions[3], y_position, status)
        c.drawRightString(x_positions[4], y_position, notes)
        
        y_position -= 0.7*cm
    
    # Footer
    c.setFont("Helvetica", 8)
    footer = reshape_arabic(f"تم إنشاء التقرير في: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    c.drawRightString(width - 2*cm, 1.5*cm, footer)
    
    c.save()
    buffer.seek(0)
    return buffer

def create_trips_report(trips_data, date_from, date_to):
    """Create PDF report for trips"""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Title
    y_position = height - 2*cm
    c.setFont("Helvetica-Bold", 16)
    title = reshape_arabic("تقرير الرحلات")
    c.drawRightString(width - 2*cm, y_position, title)
    
    y_position -= 1*cm
    c.setFont("Helvetica", 10)
    date_range = reshape_arabic(f"من {date_from} إلى {date_to}")
    c.drawRightString(width - 2*cm, y_position, date_range)
    
    y_position -= 1.5*cm
    
    # Trip details
    c.setFont("Helvetica", 9)
    for trip in trips_data:
        if y_position < 5*cm:
            c.showPage()
            y_position = height - 2*cm
            c.setFont("Helvetica", 9)
        
        # Draw box for each trip
        box_height = 4*cm
        c.rect(2*cm, y_position - box_height, width - 4*cm, box_height)
        
        y_temp = y_position - 0.5*cm
        
        # Trip info
        c.setFont("Helvetica-Bold", 10)
        ambulance = reshape_arabic(f"الإسعاف: {trip.get('ambulance_number', 'N/A')}")
        c.drawRightString(width - 2.5*cm, y_temp, ambulance)
        
        y_temp -= 0.7*cm
        c.setFont("Helvetica", 9)
        
        driver = reshape_arabic(f"السائق: {trip.get('driver_name', 'N/A')}")
        c.drawRightString(width - 2.5*cm, y_temp, driver)
        
        y_temp -= 0.5*cm
        destination = reshape_arabic(f"الوجهة: {trip.get('destination', 'N/A')}")
        c.drawRightString(width - 2.5*cm, y_temp, destination)
        
        y_temp -= 0.5*cm
        start_time = trip.get('start_time', 'N/A')
        end_time = trip.get('end_time', 'غير متوفر')
        time_info = reshape_arabic(f"البداية: {start_time} - النهاية: {end_time}")
        c.drawRightString(width - 2.5*cm, y_temp, time_info)
        
        y_temp -= 0.5*cm
        status = reshape_arabic(f"الحالة: {'جارية' if trip.get('status') == 'in_progress' else 'مكتملة'}")
        c.drawRightString(width - 2.5*cm, y_temp, status)
        
        y_position -= (box_height + 0.5*cm)
    
    # Footer
    c.setFont("Helvetica", 8)
    footer = reshape_arabic(f"تم إنشاء التقرير في: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    c.drawRightString(width - 2*cm, 1.5*cm, footer)
    
    c.save()
    buffer.seek(0)
    return buffer

def create_maintenance_report(maintenance_data, date_from, date_to):
    """Create PDF report for maintenance"""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Title
    y_position = height - 2*cm
    c.setFont("Helvetica-Bold", 16)
    title = reshape_arabic("تقرير الصيانة")
    c.drawRightString(width - 2*cm, y_position, title)
    
    y_position -= 1*cm
    c.setFont("Helvetica", 10)
    date_range = reshape_arabic(f"من {date_from} إلى {date_to}")
    c.drawRightString(width - 2*cm, y_position, date_range)
    
    y_position -= 1.5*cm
    
    # Maintenance details
    c.setFont("Helvetica", 9)
    for maintenance in maintenance_data:
        if y_position < 5*cm:
            c.showPage()
            y_position = height - 2*cm
            c.setFont("Helvetica", 9)
        
        # Draw box for each maintenance
        box_height = 3.5*cm
        c.rect(2*cm, y_position - box_height, width - 4*cm, box_height)
        
        y_temp = y_position - 0.5*cm
        
        # Maintenance info
        c.setFont("Helvetica-Bold", 10)
        ambulance = reshape_arabic(f"الإسعاف: {maintenance.get('ambulance_number', 'N/A')}")
        c.drawRightString(width - 2.5*cm, y_temp, ambulance)
        
        y_temp -= 0.7*cm
        c.setFont("Helvetica", 9)
        
        issue = reshape_arabic(f"المشكلة: {maintenance.get('issue_description', 'N/A')[:50]}")
        c.drawRightString(width - 2.5*cm, y_temp, issue)
        
        y_temp -= 0.5*cm
        reported_by = reshape_arabic(f"أبلغ عنه: {maintenance.get('reported_by_name', 'N/A')}")
        c.drawRightString(width - 2.5*cm, y_temp, reported_by)
        
        y_temp -= 0.5*cm
        date = maintenance.get('reported_date', 'N/A')
        date_info = reshape_arabic(f"التاريخ: {date}")
        c.drawRightString(width - 2.5*cm, y_temp, date_info)
        
        y_temp -= 0.5*cm
        status_text = "معلق" if maintenance.get('status') == 'pending' else "مكتمل"
        status = reshape_arabic(f"الحالة: {status_text}")
        c.drawRightString(width - 2.5*cm, y_temp, status)
        
        y_position -= (box_height + 0.5*cm)
    
    # Footer
    c.setFont("Helvetica", 8)
    footer = reshape_arabic(f"تم إنشاء التقرير في: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    c.drawRightString(width - 2*cm, 1.5*cm, footer)
    
    c.save()
    buffer.seek(0)
    return buffer
