from enum import Enum


class KPTType(str, Enum):
    KEEP = "keep"
    PROBLEM = "problem"
    TRY = "try"


class SessionStatus(str, Enum):
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class GoalStatus(str, Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    ABANDONED = "abandoned"


class TodoDisplayCategory(str, Enum):
    OVERDUE = "overdue"
    TODAY = "today"
    FUTURE = "future"
