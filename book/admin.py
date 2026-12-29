from django.contrib import admin

# Register your models here.
from .models import Produto, Movimentacao, Venda, ItemVenda


@admin.register(Produto)
class ProdutoAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'categoria', 'autor', 'origem', 'estoque', 'preco', 'criado_em')
    list_filter = ('categoria', 'origem', 'criado_em')
    search_fields = ('titulo', 'autor', 'descricao')
    readonly_fields = ('criado_em', 'atualizado_em')
    list_per_page = 25


@admin.register(Movimentacao)
class MovimentacaoAdmin(admin.ModelAdmin):
    list_display = ('produto', 'acao', 'quantidade_texto', 'origem', 'responsavel', 'data_hora')
    list_filter = ('acao', 'origem', 'data_hora')
    search_fields = ('produto__titulo', 'responsavel__username')
    readonly_fields = ('data_hora',)
    list_per_page = 25


class ItemVendaInline(admin.TabularInline):
    model = ItemVenda
    extra = 0
    readonly_fields = ('subtotal',)


@admin.register(Venda)
class VendaAdmin(admin.ModelAdmin):
    list_display = ('id', 'cliente', 'forma_pagamento', 'desconto', 'valor_total', 'vendedor', 'data_hora')
    list_filter = ('forma_pagamento', 'data_hora', 'vendedor')
    search_fields = ('id', 'cliente', 'vendedor__username')
    readonly_fields = ('data_hora',)
    inlines = [ItemVendaInline]
    list_per_page = 25


@admin.register(ItemVenda)
class ItemVendaAdmin(admin.ModelAdmin):
    list_display = ('venda', 'produto', 'quantidade', 'preco_unitario', 'subtotal')
    search_fields = ('venda__id', 'produto__titulo')
    list_per_page = 25
