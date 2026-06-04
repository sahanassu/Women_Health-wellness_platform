from django.contrib import admin
from .models import CycleLog
from empowerher.admin_dashboard import empowerher_admin


class CycleLogAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "start_date",
        "end_date",
        "flow_level",
        "cramp_score",
        "mood",
        "cycle_length",
        "created_at",
    ]
    list_filter = ["flow_level", "start_date"]
    search_fields = ["user__user__username", "user__user__email", "mood"]
    list_per_page = 25
    readonly_fields = ["id", "created_at"]
    date_hierarchy = "start_date"

    @admin.display(description="User", ordering="user__user__username")
    def get_username(self, obj):
        return obj.user.user.username


admin.site.register(CycleLog, CycleLogAdmin)
empowerher_admin.register(CycleLog, CycleLogAdmin)
