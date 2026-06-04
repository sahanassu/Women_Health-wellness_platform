from django.contrib import admin
from .models import PCODLog
from empowerher.admin_dashboard import empowerher_admin


class PCODLogAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "date",
        "get_symptoms",
        "weight",
        "created_at",
    ]
    list_filter = ["date"]
    search_fields = ["user__user__username", "user__user__email", "notes"]
    list_per_page = 25
    readonly_fields = ["id", "created_at"]
    date_hierarchy = "date"

    @admin.display(description="User", ordering="user__user__username")
    def get_username(self, obj):
        return obj.user.user.username

    @admin.display(description="Symptoms")
    def get_symptoms(self, obj):
        if obj.symptoms:
            return ", ".join(obj.symptoms[:3])
        return "-"


admin.site.register(PCODLog, PCODLogAdmin)
empowerher_admin.register(PCODLog, PCODLogAdmin)
