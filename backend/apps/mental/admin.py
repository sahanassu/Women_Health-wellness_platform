from django.contrib import admin
from .models import MoodLog
from empowerher.admin_dashboard import empowerher_admin


class MoodLogAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "date",
        "score",
        "get_mood_indicator",
        "cycle_day",
        "created_at",
    ]
    list_filter = ["date", "score"]
    search_fields = ["user__user__username", "user__user__email", "notes"]
    list_per_page = 25
    readonly_fields = ["id", "created_at"]
    date_hierarchy = "date"

    @admin.display(description="User", ordering="user__user__username")
    def get_username(self, obj):
        return obj.user.user.username

    @admin.display(description="Mood")
    def get_mood_indicator(self, obj):
        if obj.score >= 8:
            return "😊 Great"
        elif obj.score >= 6:
            return "🙂 Good"
        elif obj.score >= 4:
            return "😐 Okay"
        elif obj.score >= 2:
            return "😟 Low"
        return "😢 Very Low"


admin.site.register(MoodLog, MoodLogAdmin)
empowerher_admin.register(MoodLog, MoodLogAdmin)
