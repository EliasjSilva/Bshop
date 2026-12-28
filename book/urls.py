from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('vendas/', views.vendas, name='vendas'),
    path('vendas/finalizar/', views.finalizar_venda_pdv, name='finalizar_venda_pdv'),
    path('gestao/', views.gestao, name='gestao'),
    path('acervo/', views.acervo, name='acervo'),
    path('acervo/editar/<int:produto_id>/', views.editar_produto_acervo, name='editar_produto_acervo'),
    path('acervo/excluir/<int:produto_id>/', views.excluir_produto_acervo, name='excluir_produto_acervo'),
    path('movimentacoes/', views.movimentacoes, name='movimentacoes'),
    path('movimentacoes/adicionar/', views.adicionar_estoque_movimentacao, name='adicionar_estoque_mov'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
]
