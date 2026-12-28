from django import forms
from .models import Produto


class ProdutoForm(forms.ModelForm):
    class Meta:
        model = Produto
        fields = [
            'titulo',
            'categoria',
            'autor',
            'origem',
            'estoque',
            'preco',
            'descricao',
            'observacoes',
            'imagem',
        ]
