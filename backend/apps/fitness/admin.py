from django.contrib import admin
from .models import MealLog
from empowerher.admin_dashboard import empowerher_admin


class MealLogAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "date",
        "meal_type",
        "total_calories",
        "source",
        "get_food_count",
        "created_at",
    ]
    list_filter = ["meal_type", "source", "date"]
    search_fields = ["user__user__username", "user__user__email"]
    list_per_page = 25
    readonly_fields = ["id", "created_at"]
    date_hierarchy = "date"

    @admin.display(description="User", ordering="user__user__username")
    def get_username(self, obj):
        return obj.user.user.username

    @admin.display(description="Food Items")
    def get_food_count(self, obj):
        if obj.food_items:
            return f"{len(obj.food_items)} items"
        return "0 items"


admin.site.register(MealLog, MealLogAdmin)
empowerher_admin.register(MealLog, MealLogAdmin)
