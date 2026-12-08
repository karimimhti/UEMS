# app/enums/field_of_study.py

import enum


class FieldOfStudy(str, enum.Enum):
    # Engineering
    COMPUTER_ENGINEERING = "مهندسی کامپیوتر"
    ELECTRICAL_ENGINEERING = "مهندسی برق"
    MECHANICAL_ENGINEERING = "مهندسی مکانیک"
    CIVIL_ENGINEERING = "مهندسی عمران"
    INDUSTRIAL_ENGINEERING = "مهندسی صنایع"

    # Science
    MATHEMATICS = "ریاضی"
    PHYSICS = "فیزیک"
    CHEMISTRY = "شیمی"
    BIOLOGY = "زیست ‌شناسی"

    # Humanities
    PSYCHOLOGY = "روان‌ شناسی"
    LAW = "حقوق"
    LITERATURE = "ادبیات"

    # Economics
    ACCOUNTING = "حسابداری"
    MANAGEMENT = "مدیریت"
    ECONOMICS = "اقتصاد"

    # Art
    GRAPHIC_DESIGN = "طراحی گرافیک"
    ARCHITECTURE = "معماری"
