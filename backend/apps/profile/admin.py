from django.contrib import admin

from .models import Organization, OrganizationImage, SiteProfile


@admin.register(SiteProfile)
class SiteProfileAdmin(admin.ModelAdmin):
    list_display = ("name", "positioning", "updated_at")


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ("name", "role", "website", "updated_at")


@admin.register(OrganizationImage)
class OrganizationImageAdmin(admin.ModelAdmin):
    list_display = ("id", "organization", "caption", "order")
