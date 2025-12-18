"""
Card generation tasks - Professional ID Card Generator
"""
import io
import qrcode
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from django.core.files.base import ContentFile
from apps.cards.models import EmployeeCard, CardDesign
from apps.employees.models import Employee


def generate_qr_code(employee_id, priority_level, size=200):
    """Generate QR code"""
    qr_data = f"EMP:{employee_id}:PRIORITY:{priority_level}:AMHAKANGTE"
    
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=1,
    )
    qr.add_data(qr_data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    img = img.resize((size, size), Image.Resampling.LANCZOS)
    return img, qr_data


def hex_to_rgb(hex_color):
    """Convert hex color to RGB tuple"""
    hex_color = hex_color.lstrip('#')
    if len(hex_color) != 6:
        return (30, 58, 138)  # Default blue
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def create_gradient(width, height, color1, color2, direction='diagonal'):
    """Create a gradient image"""
    img = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(img)
    
    for y in range(height):
        for x in range(width):
            if direction == 'diagonal':
                ratio = (x + y) / (width + height)
            elif direction == 'horizontal':
                ratio = x / width
            else:
                ratio = y / height
            
            r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
            g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
            b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
            draw.point((x, y), (r, g, b))
    
    return img


def draw_rounded_rectangle(draw, coords, radius, fill=None, outline=None, width=1):
    """Draw a rounded rectangle"""
    x1, y1, x2, y2 = coords
    
    # Draw the main rectangle
    draw.rectangle([x1 + radius, y1, x2 - radius, y2], fill=fill)
    draw.rectangle([x1, y1 + radius, x2, y2 - radius], fill=fill)
    
    # Draw corners
    draw.pieslice([x1, y1, x1 + 2*radius, y1 + 2*radius], 180, 270, fill=fill)
    draw.pieslice([x2 - 2*radius, y1, x2, y1 + 2*radius], 270, 360, fill=fill)
    draw.pieslice([x1, y2 - 2*radius, x1 + 2*radius, y2], 90, 180, fill=fill)
    draw.pieslice([x2 - 2*radius, y2 - 2*radius, x2, y2], 0, 90, fill=fill)


def get_access_color(level):
    """Get color based on access level"""
    if level == 1:  # High
        return (220, 38, 38)  # Red
    elif level == 2:  # Medium
        return (245, 158, 11)  # Orange
    else:  # Low/Standard
        return (34, 197, 94)  # Green


def generate_employee_card(employee_id, design_id=None):
    """Generate professional employee card with QR code and company info"""
    from apps.core.models import Company
    
    employee = Employee.objects.select_related('position', 'department', 'access_priority').get(id=employee_id)
    company = Company.get_instance()
    
    # Get design
    if design_id:
        design = CardDesign.objects.get(id=design_id)
    elif company.active_card_design:
        design = company.active_card_design
    else:
        design = CardDesign.objects.filter(is_active=True).first()
    
    if not design:
        # Create default design if none exists
        design = CardDesign.objects.create(
            name="Default Blue",
            primary_color="#1e3a8a",
            secondary_color="#3b82f6",
            is_active=True
        )
    
    # Card dimensions (standard ID card 85.6mm x 53.98mm at 300 DPI)
    card_width, card_height = 1012, 638
    
    # Get colors
    primary_color = hex_to_rgb(design.primary_color) if design.primary_color else (30, 58, 138)
    secondary_color = hex_to_rgb(design.secondary_color) if design.secondary_color else (59, 130, 246)
    
    # Generate QR code
    access_level = employee.access_priority.level if employee.access_priority else 3
    qr_image, qr_data = generate_qr_code(employee_id, access_level, size=160)
    
    # Employee matricule
    matricule = f"EMP-{employee.id:05d}"
    
    # Expiry date basée sur la durée du contrat
    from datetime import datetime, timedelta
    contract_years = getattr(employee, 'contract_duration', 2) or 2
    expiry_date = (datetime.now() + timedelta(days=365 * contract_years)).strftime("%d/%m/%Y")
    hire_date = employee.date_hired.strftime("%d/%m/%Y") if employee.date_hired else "-"
    
    # Load fonts
    try:
        font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans"
        font_title = ImageFont.truetype(f"{font_path}-Bold.ttf", 28)
        font_name = ImageFont.truetype(f"{font_path}-Bold.ttf", 32)
        font_position = ImageFont.truetype(f"{font_path}.ttf", 22)
        font_label = ImageFont.truetype(f"{font_path}.ttf", 14)
        font_value = ImageFont.truetype(f"{font_path}-Bold.ttf", 16)
        font_small = ImageFont.truetype(f"{font_path}.ttf", 12)
        font_tiny = ImageFont.truetype(f"{font_path}.ttf", 10)
    except:
        font_title = ImageFont.load_default()
        font_name = font_title
        font_position = font_title
        font_label = font_title
        font_value = font_title
        font_small = font_title
        font_tiny = font_title
    
    # ============================================
    # GENERATE FRONT CARD (RECTO)
    # ============================================
    
    # Create gradient background
    card_front = create_gradient(card_width, card_height, primary_color, secondary_color, 'diagonal')
    draw_front = ImageDraw.Draw(card_front)
    
    # Add decorative circles
    draw_front.ellipse([card_width - 150, -80, card_width + 50, 120], fill=(255, 255, 255, 30))
    draw_front.ellipse([-60, card_height - 100, 80, card_height + 40], fill=(255, 255, 255, 20))
    
    # === HEADER ===
    header_height = 90
    
    # Semi-transparent header bar
    header_overlay = Image.new('RGBA', (card_width, header_height), (0, 0, 0, 50))
    card_front.paste(Image.blend(card_front.crop((0, 0, card_width, header_height)).convert('RGBA'), header_overlay, 0.3).convert('RGB'), (0, 0))
    draw_front = ImageDraw.Draw(card_front)
    
    # Company logo
    logo_x = 25
    logo_y = 15
    logo_size = 60
    
    if company.logo:
        try:
            logo = Image.open(company.logo)
            logo.thumbnail((logo_size, logo_size), Image.Resampling.LANCZOS)
            # Add white background to logo
            logo_bg = Image.new('RGB', (logo.width + 6, logo.height + 6), (255, 255, 255))
            logo_bg.paste(logo, (3, 3))
            card_front.paste(logo_bg, (logo_x, logo_y))
            text_x = logo_x + logo.width + 20
        except:
            text_x = logo_x
    else:
        text_x = logo_x
    
    # Company name and card type
    draw_front.text((text_x, 20), company.name.upper(), fill=(255, 255, 255), font=font_title)
    draw_front.text((text_x, 55), "CARTE D'IDENTIFICATION", fill=(255, 255, 255, 200), font=font_small)
    
    # Valid badge
    badge_text = "VALIDE"
    draw_front.rounded_rectangle([card_width - 100, 25, card_width - 20, 55], radius=5, fill=(255, 255, 255, 50))
    draw_front.text((card_width - 85, 32), badge_text, fill=(255, 255, 255), font=font_small)
    
    # === BODY ===
    body_y = header_height + 20
    
    # Photo frame with border
    photo_x, photo_y = 30, body_y
    photo_w, photo_h = 180, 220
    
    # Photo border (white with shadow effect)
    draw_front.rectangle([photo_x - 4, photo_y - 4, photo_x + photo_w + 4, photo_y + photo_h + 4], 
                         fill=(255, 255, 255, 150), outline=(255, 255, 255))
    
    # Employee photo
    if employee.photo:
        try:
            photo = Image.open(employee.photo)
            photo = photo.resize((photo_w, photo_h), Image.Resampling.LANCZOS)
            card_front.paste(photo, (photo_x, photo_y))
        except:
            draw_front.rectangle([photo_x, photo_y, photo_x + photo_w, photo_y + photo_h], fill=(200, 200, 200))
            draw_front.text((photo_x + 60, photo_y + 100), "PHOTO", fill=(150, 150, 150), font=font_position)
    else:
        draw_front.rectangle([photo_x, photo_y, photo_x + photo_w, photo_y + photo_h], fill=(220, 220, 220))
        draw_front.text((photo_x + 60, photo_y + 100), "PHOTO", fill=(150, 150, 150), font=font_position)
    
    # Access level badge under photo
    access_color = get_access_color(access_level)
    access_name = employee.access_priority.name if employee.access_priority else "Standard"
    badge_w = photo_w
    badge_y = photo_y + photo_h + 8
    draw_front.rounded_rectangle([photo_x, badge_y, photo_x + badge_w, badge_y + 24], radius=4, fill=access_color)
    draw_front.text((photo_x + badge_w//2 - 30, badge_y + 4), access_name.upper(), fill=(255, 255, 255), font=font_small)
    
    # === EMPLOYEE INFO ===
    info_x = photo_x + photo_w + 30
    info_y = body_y
    
    # Full name
    full_name = f"{employee.first_name} {employee.last_name.upper()}"
    draw_front.text((info_x, info_y), full_name, fill=(255, 255, 255), font=font_name)
    info_y += 40
    
    # Info grid - Poste affiché comme les autres champs
    position_name = employee.position.name if employee.position else "-"
    info_items = [
        ("POSTE", position_name),
        ("DÉPARTEMENT", employee.department.name if employee.department else "-"),
        ("MATRICULE", matricule),
        ("TÉLÉPHONE", employee.phone if employee.phone else "-"),
    ]
    
    for label, value in info_items:
        draw_front.text((info_x, info_y), label, fill=(255, 255, 255, 180), font=font_label)
        draw_front.text((info_x, info_y + 16), value, fill=(255, 255, 255), font=font_value)
        info_y += 38
    
    # === QR CODE ===
    qr_x = card_width - 180
    qr_y = body_y + 60
    
    # QR background
    qr_bg_size = 170
    draw_front.rounded_rectangle([qr_x - 5, qr_y - 5, qr_x + qr_bg_size + 5, qr_y + qr_bg_size + 5], 
                                  radius=8, fill=(255, 255, 255))
    
    # Paste QR code
    qr_image_rgb = qr_image.convert('RGB')
    qr_resized = qr_image_rgb.resize((qr_bg_size - 10, qr_bg_size - 10), Image.Resampling.LANCZOS)
    card_front.paste(qr_resized, (qr_x, qr_y))
    
    # Scanner text
    draw_front.text((qr_x + 50, qr_y + qr_bg_size + 10), "SCANNER", fill=(255, 255, 255, 180), font=font_tiny)
    
    # === FOOTER ===
    footer_height = 35
    footer_y = card_height - footer_height
    
    # Footer bar
    draw_front.rectangle([0, footer_y, card_width, card_height], fill=(0, 0, 0, 80))
    
    # Footer text
    draw_front.text((25, footer_y + 10), f"Exp: {expiry_date}", fill=(255, 255, 255, 200), font=font_small)
    draw_front.text((card_width - 150, footer_y + 10), f"N° {matricule}", fill=(255, 255, 255, 200), font=font_small)
    
    # Save front
    card_front_file = io.BytesIO()
    card_front.save(card_front_file, format='PNG', quality=95)
    card_front_file.seek(0)
    
    # ============================================
    # GENERATE BACK CARD (VERSO)
    # ============================================
    
    card_back = Image.new('RGB', (card_width, card_height), (255, 255, 255))
    draw_back = ImageDraw.Draw(card_back)
    
    # Header gradient
    back_header_height = 70
    back_header = create_gradient(card_width, back_header_height, primary_color, secondary_color, 'horizontal')
    card_back.paste(back_header, (0, 0))
    draw_back = ImageDraw.Draw(card_back)
    
    # Header text
    draw_back.text((card_width // 2 - 150, 22), "INFORMATIONS COMPLÉMENTAIRES", fill=(255, 255, 255), font=font_value)
    
    # === CONTACT SECTION ===
    section_y = back_header_height + 20
    section_padding = 15
    section_height = 70
    
    # Section background
    draw_back.rounded_rectangle([20, section_y, card_width - 20, section_y + section_height], 
                                 radius=8, fill=(249, 250, 251))
    
    # Section title
    draw_back.text((35, section_y + 8), "📞 CONTACT", fill=(55, 65, 81), font=font_value)
    
    # Contact info
    contact_y = section_y + 35
    draw_back.text((35, contact_y), "Téléphone", fill=(107, 114, 128), font=font_tiny)
    draw_back.text((35, contact_y + 12), employee.phone or "+33 X XX XX XX XX", fill=(17, 24, 39), font=font_small)
    
    draw_back.text((card_width // 2, contact_y), "Email", fill=(107, 114, 128), font=font_tiny)
    draw_back.text((card_width // 2, contact_y + 12), employee.email or "email@entreprise.com", fill=(17, 24, 39), font=font_small)
    
    # === PERSONAL INFO SECTION ===
    section_y += section_height + 15
    section_height = 70
    
    draw_back.rounded_rectangle([20, section_y, card_width - 20, section_y + section_height], 
                                 radius=8, fill=(249, 250, 251))
    
    draw_back.text((35, section_y + 8), "👤 INFORMATIONS", fill=(55, 65, 81), font=font_value)
    
    info_y = section_y + 35
    draw_back.text((35, info_y), "Genre", fill=(107, 114, 128), font=font_tiny)
    gender_text = "Masculin" if employee.gender == 'M' else "Féminin" if employee.gender == 'F' else "Autre"
    draw_back.text((35, info_y + 12), gender_text, fill=(17, 24, 39), font=font_small)
    
    draw_back.text((card_width // 2, info_y), "Date d'embauche", fill=(107, 114, 128), font=font_tiny)
    draw_back.text((card_width // 2, info_y + 12), hire_date, fill=(17, 24, 39), font=font_small)
    
    # === EMERGENCY SECTION ===
    section_y += section_height + 15
    section_height = 50
    
    draw_back.rounded_rectangle([20, section_y, card_width - 20, section_y + section_height], 
                                 radius=8, fill=(249, 250, 251))
    
    draw_back.text((35, section_y + 8), "🚨 URGENCE", fill=(55, 65, 81), font=font_value)
    draw_back.text((35, section_y + 30), "Contact: Service RH - " + (company.phone or "N/A"), fill=(17, 24, 39), font=font_small)
    
    # === MAGNETIC STRIP ===
    strip_y = section_y + section_height + 25
    strip_height = 45
    draw_back.rectangle([0, strip_y, card_width, strip_y + strip_height], fill=(31, 41, 55))
    
    # === WARNING & BARCODE SECTION ===
    warning_y = strip_y + strip_height + 15
    
    # Warning background
    draw_back.rectangle([0, warning_y, card_width, card_height], fill=(243, 244, 246))
    
    # Warning text
    warning_text_1 = "Cette carte est strictement personnelle et incessible."
    warning_text_2 = "En cas de perte, veuillez contacter les RH immédiatement."
    draw_back.text((card_width // 2 - 180, warning_y + 8), warning_text_1, fill=(107, 114, 128), font=font_tiny)
    draw_back.text((card_width // 2 - 190, warning_y + 22), warning_text_2, fill=(107, 114, 128), font=font_tiny)
    
    # Save back
    card_back_file = io.BytesIO()
    card_back.save(card_back_file, format='PNG', quality=95)
    card_back_file.seek(0)
    
    # ============================================
    # SAVE TO DATABASE
    # ============================================
    
    card, created = EmployeeCard.objects.update_or_create(
        employee=employee,
        defaults={
            'design': design,
            'qr_code_data': qr_data,
        }
    )
    
    # Save card images
    card.card_front.save(f"card_front_{employee_id}.png", ContentFile(card_front_file.read()), save=False)
    card_back_file.seek(0)
    card.card_back.save(f"card_back_{employee_id}.png", ContentFile(card_back_file.read()), save=False)
    card.save()
    
    return card
