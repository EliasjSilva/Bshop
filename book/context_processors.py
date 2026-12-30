from datetime import timedelta
from django.utils import timezone
from .models import Produto, Venda


def notificacoes_sistema(request):
    if not request.user.is_authenticated:
        return {}

    limite_recente = timezone.now() - timedelta(days=3)

    esgotados = Produto.objects.filter(
        estoque=0,
        atualizado_em__gte=limite_recente
    ).order_by('-atualizado_em')[:5]

    estoque_baixo = Produto.objects.filter(
        estoque__gt=0,
        estoque__lte=5,
        atualizado_em__gte=limite_recente
    ).order_by('estoque', '-atualizado_em')[:5]

    ultima_venda = Venda.objects.order_by('-data_hora').first()

    return {
        'notif_esgotados': esgotados,
        'notif_baixo': estoque_baixo,
        'notif_ultima_venda': ultima_venda,
        'notif_tem_alerta': esgotados.exists() or estoque_baixo.exists(),
    }
