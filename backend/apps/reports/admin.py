from django.contrib import admin
from .models import HealthReport
from empowerher.admin_dashboard import empowerher_admin


class HealthReportAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "report_month",
        "status",
        "get_status_badge",
        "generated_at",
        "created_at",
    ]
    list_filter = ["status", "report_month"]
    search_fields = ["user__user__username", "user__user__email"]
    list_per_page = 25
    readonly_fields = ["id", "created_at", "generated_at"]
    date_hierarchy = "report_month"

    @admin.display(description="User", ordering="user__user__username")
    def get_username(self, obj):
        return obj.user.user.username

    @admin.display(description="Status Icon")
    def get_status_badge(self, obj):
        icons = {
            "pending": "⏳",
            "processing": "⚙️",
            "ready": "✅",
            "failed": "❌",
        }
        return icons.get(obj.status, "❓")


admin.site.register(HealthReport, HealthReportAdmin)
empowerher_admin.register(HealthReport, HealthReportAdmin)
