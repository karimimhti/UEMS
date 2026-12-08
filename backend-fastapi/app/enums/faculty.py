# app/enums/faculty.py

import enum


class Faculty(str, enum.Enum):
    ENGINEERING = "دانشکده مهندسی"
    SCIENCE = "دانشکده علوم"
    HUMANITIES = "دانشکده علوم انسانی"
    ECONOMICS = "دانشکده اقتصاد"
    ART = "دانشکده هنر"
