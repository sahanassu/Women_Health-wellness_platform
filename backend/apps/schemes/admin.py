from django.contrib import admin
from .models import GovernmentScheme
from empowerher.admin_dashboard import empowerher_admin


class GovernmentSchemeAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "level",
        "benefit_amount",
        "get_applicable_to",
        "is_active",
    ]
    list_filter = ["level", "is_active"]
    search_fields = ["name", "full_name", "benefit_description"]
    list_per_page = 25
    readonly_fields = ["id"]
    list_editable = ["is_active"]
    fieldsets = (
        (
            "Scheme Information",
            {
                "fields": ("name", "full_name", "level", "states"),
            },
        ),
        (
            "Benefits",
            {
                "fields": ("benefit_amount", "benefit_description"),
            },
        ),
        (
            "Eligibility & Access",
            {
                "fields": (
                    "eligibility_rules",
                    "applicable_to",
                    "apply_link",
                    "helpline",
                ),
            },
        ),
        (
            "Status",
            {
                "fields": ("is_active",),
            },
        ),
    )

    @admin.display(description="Applicable To")
    def get_applicable_to(self, obj):
        if obj.applicable_to:
            return ", ".join(obj.applicable_to[:3])
        return "-"


admin.site.register(GovernmentScheme, GovernmentSchemeAdmin)
empowerher_admin.register(GovernmentScheme, GovernmentSchemeAdmin)
