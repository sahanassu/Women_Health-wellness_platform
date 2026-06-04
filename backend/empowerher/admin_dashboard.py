"""
Custom Admin Dashboard for EmpowerHer Healthcare Platform.
Overrides the default Django admin index to display analytics cards,
charts, and recent activity data.
"""

from django.contrib import admin
from django.contrib.auth.models import User
from django.db.models import Count, Avg
from django.db.models.functions import TruncMonth
from django.utils import timezone
from datetime import timedelta
import json


class EmpowerHerAdminSite(admin.AdminSite):
    site_header = "EmpowerHer Admin"
    site_title = "EmpowerHer Healthcare Platform"
    index_title = "Dashboard"
    index_template = "admin/dashboard.html"

    def index(self, request, extra_context=None):
        extra_context = extra_context or {}

        # ------------------------------------------------------------------
        # Import models safely (avoid circular imports)
        # ------------------------------------------------------------------
        from apps.auth_app.models import UserProfile
        from apps.cycles.models import CycleLog
        from apps.pcod.models import PCODLog
        from apps.pregnancy.models import PregnancyProfile
        from apps.fitness.models import MealLog
        from apps.mental.models import MoodLog
        from apps.reports.models import HealthReport
        from apps.schemes.models import GovernmentScheme

        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)

        # ------------------------------------------------------------------
        # Analytics Cards
        # ------------------------------------------------------------------
        extra_context["total_users"] = User.objects.count()
        extra_context["active_users"] = User.objects.filter(
            last_login__gte=thirty_days_ago
        ).count()
        extra_context["total_reports"] = HealthReport.objects.count()
        extra_context["total_pregnancy_logs"] = PregnancyProfile.objects.count()
        extra_context["total_cycle_logs"] = CycleLog.objects.count()
        extra_context["total_fitness_logs"] = MealLog.objects.count()
        extra_context["total_mood_entries"] = MoodLog.objects.count()
        extra_context["total_schemes"] = GovernmentScheme.objects.count()
        extra_context["total_pcod_logs"] = PCODLog.objects.count()

        # ------------------------------------------------------------------
        # Monthly User Registrations (last 12 months)
        # ------------------------------------------------------------------
        twelve_months_ago = now - timedelta(days=365)
        monthly_reg = (
            User.objects.filter(date_joined__gte=twelve_months_ago)
            .annotate(month=TruncMonth("date_joined"))
            .values("month")
            .annotate(count=Count("id"))
            .order_by("month")
        )
        reg_labels = []
        reg_data = []
        for entry in monthly_reg:
            reg_labels.append(entry["month"].strftime("%b %Y"))
            reg_data.append(entry["count"])
        extra_context["reg_labels"] = json.dumps(reg_labels)
        extra_context["reg_data"] = json.dumps(reg_data)

        # ------------------------------------------------------------------
        # Mood Tracking Analytics (average score per month, last 12 months)
        # ------------------------------------------------------------------
        mood_analytics = (
            MoodLog.objects.filter(date__gte=twelve_months_ago.date())
            .annotate(month=TruncMonth("date"))
            .values("month")
            .annotate(avg_score=Avg("score"), count=Count("id"))
            .order_by("month")
        )
        mood_labels = []
        mood_data = []
        mood_counts = []
        for entry in mood_analytics:
            mood_labels.append(entry["month"].strftime("%b %Y"))
            mood_data.append(round(float(entry["avg_score"]), 1))
            mood_counts.append(entry["count"])
        extra_context["mood_labels"] = json.dumps(mood_labels)
        extra_context["mood_data"] = json.dumps(mood_data)
        extra_context["mood_counts"] = json.dumps(mood_counts)

        # ------------------------------------------------------------------
        # Nutrition Analytics (average calories per month, last 12 months)
        # ------------------------------------------------------------------
        nutrition_analytics = (
            MealLog.objects.filter(date__gte=twelve_months_ago.date())
            .annotate(month=TruncMonth("date"))
            .values("month")
            .annotate(avg_cal=Avg("total_calories"), count=Count("id"))
            .order_by("month")
        )
        nutrition_labels = []
        nutrition_data = []
        for entry in nutrition_analytics:
            nutrition_labels.append(entry["month"].strftime("%b %Y"))
            nutrition_data.append(round(float(entry["avg_cal"]), 0))
        extra_context["nutrition_labels"] = json.dumps(nutrition_labels)
        extra_context["nutrition_data"] = json.dumps(nutrition_data)

        # ------------------------------------------------------------------
        # Health Report Generation Trends (last 12 months)
        # ------------------------------------------------------------------
        report_trends = (
            HealthReport.objects.filter(created_at__gte=twelve_months_ago)
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(count=Count("id"))
            .order_by("month")
        )
        report_labels = []
        report_data = []
        for entry in report_trends:
            report_labels.append(entry["month"].strftime("%b %Y"))
            report_data.append(entry["count"])
        extra_context["report_labels"] = json.dumps(report_labels)
        extra_context["report_data"] = json.dumps(report_data)

        # ------------------------------------------------------------------
        # Recent Activity
        # ------------------------------------------------------------------
        extra_context["recent_users"] = User.objects.order_by("-date_joined")[:10]
        extra_context["recent_reports"] = HealthReport.objects.select_related(
            "user__user"
        ).order_by("-created_at")[:10]

        # ------------------------------------------------------------------
        # Admin info
        # ------------------------------------------------------------------
        extra_context["admin_name"] = (
            request.user.get_full_name() or request.user.username
        )

        return super().index(request, extra_context=extra_context)


# Create the custom admin site instance
empowerher_admin = EmpowerHerAdminSite(name="empowerher_admin")

# Re-register the built-in User and Group models
from django.contrib.auth.models import User, Group
from django.contrib.auth.admin import UserAdmin, GroupAdmin

empowerher_admin.register(User, UserAdmin)
empowerher_admin.register(Group, GroupAdmin)

# Re-register django_celery_beat models
from django_celery_beat.models import (
    PeriodicTask, IntervalSchedule, CrontabSchedule,
    SolarSchedule, ClockedSchedule,
)
from django_celery_beat.admin import (
    PeriodicTaskAdmin, ClockedScheduleAdmin,
)

empowerher_admin.register(PeriodicTask, PeriodicTaskAdmin)
empowerher_admin.register(IntervalSchedule)
empowerher_admin.register(CrontabSchedule)
empowerher_admin.register(SolarSchedule)
empowerher_admin.register(ClockedSchedule, ClockedScheduleAdmin)

