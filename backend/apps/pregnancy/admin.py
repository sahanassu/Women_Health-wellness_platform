from django.contrib import admin
from .models import PregnancyProfile
from empowerher.admin_dashboard import empowerher_admin


class PregnancyProfileAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "lmp_date",
        "get_edd",
        "get_current_week",
        "is_delivered",
        "delivery_date",
        "created_at",
    ]
    list_filter = ["is_delivered"]
    search_fields = ["user__user__username", "user__user__email"]
    list_per_page = 25
    readonly_fields = ["id", "created_at"]

    @admin.display(description="User", ordering="user__user__username")
    def get_username(self, obj):
        return obj.user.user.username

    @admin.display(description="EDD")
    def get_edd(self, obj):
        return obj.edd

    @admin.display(description="Current Week")
    def get_current_week(self, obj):
        if not obj.is_delivered:
            return f"Week {obj.current_week}"
        return "Delivered"


admin.site.register(PregnancyProfile, PregnancyProfileAdmin)
empowerher_admin.register(PregnancyProfile, PregnancyProfileAdmin)
