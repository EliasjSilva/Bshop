from django.db import models

# Create your models here.
from django.db import models
from django.contrib.auth.models import User


class Produto(models.Model):
    CATEGORIAS = [
        ('Livro', 'Livro'),
        ('Artigo Religioso', 'Artigo Religioso'),
        ('Afins', 'Afins'),
    ]
    ORIGENS = [
        ('Compra', 'Compra'),
        ('Doação', 'Doação'),
    ]


    titulo = models.CharField('Título / Nome do Artigo', max_length=200)
    categoria = models.CharField('Categoria', max_length=30, choices=CATEGORIAS, default='Livro')
    autor = models.CharField('Autor / Fabricante', max_length=150)
    origem = models.CharField('Origem da Entrada', max_length=20, choices=ORIGENS, default='Compra')
    estoque = models.PositiveIntegerField('Quantidade em Estoque', default=0)
    preco = models.DecimalField('Preço (R$)', max_digits=10, decimal_places=2)
    custo_unitario = models.DecimalField('Custo Unitário (R$)', max_digits=10, decimal_places=2, default=0)
    descricao = models.CharField('Descrição breve', max_length=300)
    observacoes = models.TextField('Observações', blank=True, default='')
    imagem = models.ImageField('Foto do Item', upload_to='produtos/', blank=True, null=True)

    criado_em = models.DateTimeField(auto_now_add=True)
    criado_por = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='produtos_criados')
    atualizado_em = models.DateTimeField(auto_now=True)
    atualizado_por = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='produtos_editados')

    class Meta:
        ordering = ['-criado_em']

    def __str__(self):
        return f"{self.titulo} ({self.estoque} un.)"

    @property
    def status_estoque(self):
        if self.estoque == 0:
            return ('Esgotado', 'esgotado')
        elif self.estoque <= 5:
            return ('Estoque Baixo', 'baixo')
        return ('Disponível', 'disponivel')


class Movimentacao(models.Model):
    TIPOS_ACAO = [
        ('Venda', 'Venda'),
        ('Adição', 'Adição'),
        ('Edição', 'Edição'),
        ('Exclusão', 'Exclusão'),
    ]

    produto = models.ForeignKey(Produto, on_delete=models.CASCADE, related_name='movimentacoes')
    responsavel = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    acao = models.CharField(max_length=20, choices=TIPOS_ACAO)
    quantidade_texto = models.CharField(max_length=50, default='+0 un.')
    valor_unitario = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    detalhes = models.CharField(max_length=255, blank=True, default='')
    data_hora = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-data_hora']

    def __str__(self):
        return f"{self.produto.titulo} - {self.acao} ({self.quantidade_texto})"

    ORIGENS = [
        ('Compra', 'Compra'),
        ('Doação', 'Doação'),
    ]
    origem = models.CharField('Origem', max_length=20, choices=ORIGENS, default='Compra')


class Venda(models.Model):
    FORMAS_PAGAMENTO = [
        ('Pix', 'Pix'),
        ('Dinheiro', 'Dinheiro'),
        ('Cartão de Crédito', 'Cartão de Crédito'),
        ('Cartão de Débito', 'Cartão de Débito'),
    ]

    cliente = models.CharField(max_length=150, blank=True, default='Não informado')
    forma_pagamento = models.CharField(max_length=30, choices=FORMAS_PAGAMENTO, default='Pix')
    desconto = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    valor_recebido = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    troco = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    valor_total = models.DecimalField(max_digits=10, decimal_places=2)
    vendedor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    data_hora = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-data_hora']

    def __str__(self):
        return f"Venda #{self.id} - R$ {self.valor_total}"


class ItemVenda(models.Model):
    venda = models.ForeignKey(Venda, on_delete=models.CASCADE, related_name='itens')
    produto = models.ForeignKey(Produto, on_delete=models.PROTECT)
    quantidade = models.PositiveIntegerField()
    preco_unitario = models.DecimalField(max_digits=10, decimal_places=2)

    @property
    def subtotal(self):
        return self.quantidade * self.preco_unitario
