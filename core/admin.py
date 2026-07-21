from django.contrib import admin
from .models import Category, Transaction


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'owner', 'created_at')
    list_filter = ('type', 'owner')
    search_fields = ('name',)


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ('date', 'type', 'amount', 'category', 'owner')
    list_filter = ('type', 'owner', 'category')
    search_fields = ('description',)
    date_hierarchy = 'date'
