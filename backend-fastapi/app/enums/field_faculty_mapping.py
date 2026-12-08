# app/enums/field_faculty_mapping.py

from .faculty import Faculty
from .field_of_study import FieldOfStudy

FIELD_TO_FACULTY: dict[FieldOfStudy, Faculty] = {
    # Engineering
    FieldOfStudy.COMPUTER_ENGINEERING: Faculty.ENGINEERING,
    FieldOfStudy.ELECTRICAL_ENGINEERING: Faculty.ENGINEERING,
    FieldOfStudy.MECHANICAL_ENGINEERING: Faculty.ENGINEERING,
    FieldOfStudy.CIVIL_ENGINEERING: Faculty.ENGINEERING,
    FieldOfStudy.INDUSTRIAL_ENGINEERING: Faculty.ENGINEERING,
    # Science
    FieldOfStudy.MATHEMATICS: Faculty.SCIENCE,
    FieldOfStudy.PHYSICS: Faculty.SCIENCE,
    FieldOfStudy.CHEMISTRY: Faculty.SCIENCE,
    FieldOfStudy.BIOLOGY: Faculty.SCIENCE,
    # Humanities
    FieldOfStudy.PSYCHOLOGY: Faculty.HUMANITIES,
    FieldOfStudy.LAW: Faculty.HUMANITIES,
    FieldOfStudy.LITERATURE: Faculty.HUMANITIES,
    # Economics
    FieldOfStudy.ACCOUNTING: Faculty.ECONOMICS,
    FieldOfStudy.MANAGEMENT: Faculty.ECONOMICS,
    FieldOfStudy.ECONOMICS: Faculty.ECONOMICS,
    # Art
    FieldOfStudy.GRAPHIC_DESIGN: Faculty.ART,
    FieldOfStudy.ARCHITECTURE: Faculty.ART,
}


def get_faculty_for_field(field: FieldOfStudy) -> Faculty:
    return FIELD_TO_FACULTY[field]


def get_fields_by_faculty(faculty: Faculty) -> list[FieldOfStudy]:
    return [f for f, fac in FIELD_TO_FACULTY.items() if fac == faculty]
