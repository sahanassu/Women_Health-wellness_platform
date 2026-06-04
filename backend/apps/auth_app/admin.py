from django.contrib import admin
from .models import UserProfile
from empowerher.admin_dashboard import empowerher_admin


class UserProfileAdmin(admin.ModelAdmin):
    list_display = [
        "get_username",
        "get_email",
        "age",
        "state",
        "language",
        "income_category",
        "occupation",
        "is_pregnant",
        "created_at",
    ]
    list_filter = ["language", "income_category", "occupation", "is_pregnant"]
    search_fields = ["user__username", "user__email", "state", "phone"]
    list_per_page = 25
    readonly_fields = ["id", "created_at"]
    fieldsets = (
        (
            "User Info",
            {
                "fields": ("user", "age", "phone", "state"),
            },
        ),
        (
            "Demographics",
            {
                "fields": ("language", "income_category", "occupation"),
            },
        ),
        (
            "Health",
            {
                "fields": ("is_pregnant", "health_conditions"),
            },
        ),
        (
            "System",
            {
                "fields": ("id", "created_at"),
                "classes": ("collapse",),
            },
        ),
    )

    @admin.display(description="Username", ordering="user__username")
    def get_username(self, obj):
        return obj.user.username

    @admin.display(description="Email", ordering="user__email")
    def get_email(self, obj):
        return obj.user.email


# Register with both default and custom admin
admin.site.register(UserProfile, UserProfileAdmin)
empowerher_admin.register(UserProfile, UserProfileAdmin)
