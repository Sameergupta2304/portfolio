from django.contrib import admin

from .models import Interest, SiteSection, SiteSettings, SocialLink


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ("site_title", "contact_email", "updated_at")


@admin.register(SocialLink)
class SocialLinkAdmin(admin.ModelAdmin):
    list_display = ("platform", "label", "url", "visible", "order")
    list_editable = ("visible", "order")


@admin.register(SiteSection)
class SiteSectionAdmin(admin.ModelAdmin):
    list_display = ("key", "title", "visible", "order")
    list_editable = ("visible", "order")


@admin.register(Interest)
class InterestAdmin(admin.ModelAdmin):
    list_display = ("title", "order")
    list_editable = ("order",)
