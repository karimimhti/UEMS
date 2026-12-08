# app/enums/event_category.py

import enum


class EventCategory(str, enum.Enum):
    WORKSHOP = "کارگاه"
    SEMINAR = "سمینار"
    COMPETITION = "مسابقه"
    SCIENTIFIC_VISIT = "بازدید علمی"
    OTHER = "سایر"
