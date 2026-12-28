from .models import Produto, Venda

def notificacoes_sistema(request):
    if not request.user.is_authenticated:
        return {}

    esgotados = Produto.objects.filter(estoque=0)[:3]
    estoque_baixo = Produto.objects.filter(estoque__gt=0, estoque__lte=5)[:4]
    ultima_venda = Venda.objects.first()

    total_alertas = esgotados.count() + estoque_baixo.count()

    return {
        'notif_esgotados': esgotados,
        'notif_baixo': estoque_baixo,
        'notif_ultima_venda': ultima_venda,
        'notif_tem_alerta': total_alertas > 0,
    }
