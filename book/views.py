import json
from decimal import Decimal
from datetime import timedelta
from django.contrib import messages

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.db.models import ProtectedError, Sum
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from .forms import ProdutoForm
from .models import ItemVenda, Movimentacao, Produto, Venda

def _formatar_erros_produto(form):
    nomes_campos = {
        'titulo': 'Título / Nome do Artigo',
        'categoria': 'Categoria',
        'autor': 'Autor / Fabricante',
        'origem': 'Origem da Entrada',
        'estoque': 'Quantidade em Estoque',
        'preco': 'Preço',
        'imagem': 'Foto do Dispositivo',
        'descricao': 'Descrição breve',
        'observacoes': 'Observações',
    }
    mensagens = []
    for campo, erros in form.errors.items():
        nome_legivel = nomes_campos.get(campo, campo)
        mensagens.append(f"{nome_legivel}: {' '.join(erros)}")
    return " | ".join(mensagens)


def _processar_cadastro_produto(request):
    form = ProdutoForm(request.POST, request.FILES)
    if form.is_valid():
        produto = form.save(commit=False)
        if request.user.is_authenticated:
            produto.criado_por = request.user
            produto.atualizado_por = request.user
        produto.save()

        Movimentacao.objects.create(
            produto=produto,
            responsavel=request.user if request.user.is_authenticated else None,
            acao='Adição',
            origem=produto.origem,
            quantidade_texto=f'+{produto.estoque} un. (Cadastro inicial)'
        )
        return True, None

    # Monta a mensagem clara com o nome do campo e o erro exato
    nomes_campos = {
        'titulo': 'Título / Nome do Artigo',
        'categoria': 'Categoria',
        'autor': 'Autor / Fabricante',
        'origem': 'Origem da Entrada',
        'estoque': 'Quantidade em Estoque',
        'preco': 'Preço',
        'imagem': 'Foto do Dispositivo',
        'descricao': 'Descrição breve',
        'observacoes': 'Observações',
    }
    mensagens = []
    for campo, erros in form.errors.items():
        nome_legivel = nomes_campos.get(campo, campo)
        mensagens.append(f"{nome_legivel}: {' '.join(erros)}")

    return False, " | ".join(mensagens)

def login_view(request):
    if request.user.is_authenticated:
        return redirect('home')

    erro = None
    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        password = request.POST.get('password', '').strip()
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('home')
        erro = 'Usuário ou senha inválidos. Tente novamente.'

    return render(request, 'book/login.html', {'erro': erro})


def logout_view(request):
    logout(request)
    return redirect('login')


@login_required
def home(request):
    erro_cadastro = None
    if request.method == 'POST':
        sucesso, erro_cadastro = _processar_cadastro_produto(request)
        if sucesso:
            return redirect('home')

    agora = timezone.localtime()
    ontem = agora.date() - timedelta(days=1)
    produtos = Produto.objects.all()
    vendas_hoje = Venda.objects.filter(data_hora__date=agora.date())
    vendas_ontem = Venda.objects.filter(data_hora__date=ontem)

    contexto = {
        'produtos_recentes': produtos[:10],
        'total_produtos': produtos.count(),
        'estoque_baixo': produtos.filter(estoque__gt=0, estoque__lte=5).count(),
        'estoque_zerado': produtos.filter(estoque=0).count(),
        'vendas_hoje_valor': vendas_hoje.aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00'),
        'vendas_hoje_itens': ItemVenda.objects.filter(venda__data_hora__date=agora.date()).aggregate(qtd=Sum('quantidade'))['qtd'] or 0,
        'vendas_ontem_valor': vendas_ontem.aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00'),
        'vendas_ontem_itens': ItemVenda.objects.filter(venda__data_hora__date=ontem).aggregate(qtd=Sum('quantidade'))['qtd'] or 0,
        'pedidos_7d': Venda.objects.filter(data_hora__gte=agora - timedelta(days=7)).count(),
        'pedidos_30d': Venda.objects.filter(data_hora__gte=agora - timedelta(days=30)).count(),
        'pedidos_60d': Venda.objects.filter(data_hora__gte=agora - timedelta(days=60)).count(),
        'form': ProdutoForm(),
        'erro_cadastro': erro_cadastro,
    }
    return render(request, 'book/home.html', contexto)


@login_required
def acervo(request):
    erro_cadastro = None
    if request.method == 'POST':
        sucesso, erro_cadastro = _processar_cadastro_produto(request)
        if sucesso:
            return redirect('acervo')

    agora = timezone.localtime()
    produtos_qs = Produto.objects.prefetch_related('itemvenda_set__venda').all()
    produtos_detalhados = []

    for p in produtos_qs:
        itens_vendidos = p.itemvenda_set.all()

        v_1d = [i for i in itens_vendidos if i.venda.data_hora >= agora - timedelta(days=1)]
        v_7d = [i for i in itens_vendidos if i.venda.data_hora >= agora - timedelta(days=7)]
        v_30d = [i for i in itens_vendidos if i.venda.data_hora >= agora - timedelta(days=30)]

        qtd_1d = sum(i.quantidade for i in v_1d)
        val_1d = sum(i.subtotal for i in v_1d)

        qtd_7d = sum(i.quantidade for i in v_7d)
        val_7d = sum(i.subtotal for i in v_7d)

        qtd_30d = sum(i.quantidade for i in v_30d)
        val_30d = sum(i.subtotal for i in v_30d)

        total_saiu = sum(i.quantidade for i in itens_vendidos)
        lucro_item = sum(i.subtotal for i in itens_vendidos)
        total_entrou = p.estoque + total_saiu

        produtos_detalhados.append({
            'obj': p,
            'venda_1d': f"{qtd_1d} un. (R$ {val_1d:.2f})".replace('.', ',') if qtd_1d else "0 un.",
            'venda_7d': f"{qtd_7d} un. (R$ {val_7d:.2f})".replace('.', ',') if qtd_7d else "0 un.",
            'venda_30d': f"{qtd_30d} un. (R$ {val_30d:.2f})".replace('.', ',') if qtd_30d else "0 un.",
            'total_entrou': f"{total_entrou} un.",
            'total_saiu': f"{total_saiu} un.",
            'lucro': f"R$ {lucro_item:.2f}".replace('.', ','),
        })

    return render(request, 'book/acervo.html', {
        'produtos_detalhados': produtos_detalhados,
        'form': ProdutoForm(),
        'erro_cadastro': erro_cadastro,
    })

@login_required
@require_POST
def editar_produto_acervo(request, produto_id):
    produto = get_object_or_404(Produto, id=produto_id)
    estoque_anterior = produto.estoque

    form = ProdutoForm(request.POST, request.FILES, instance=produto)
    if form.is_valid():
        produto_editado = form.save(commit=False)
        produto_editado.estoque = estoque_anterior
        if request.user.is_authenticated:
            produto_editado.atualizado_por = request.user
        produto_editado.save()

        Movimentacao.objects.create(
            produto=produto_editado,
            responsavel=request.user if request.user.is_authenticated else None,
            acao='Edição',
            origem=produto_editado.origem,
            quantidade_texto='Dados atualizados'
        )
    else:
        messages.error(request, _formatar_erros_produto(form))

    return redirect('acervo')


@login_required
@require_POST
def excluir_produto_acervo(request, produto_id):
    produto = get_object_or_404(Produto, id=produto_id)
    try:
        dados = json.loads(request.body)
        qtd_remover = int(dados.get('quantidade', 0))
    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({'erro': 'Dados inválidos.'}, status=400)

    if produto.estoque <= 0:
        return JsonResponse({'erro': 'Este item já está com o estoque zerado (0 un.).'}, status=400)

    if qtd_remover < 1:
        return JsonResponse({'erro': 'A quantidade para baixa deve ser maior que zero.'}, status=400)

    qtd_real = min(qtd_remover, produto.estoque)
    zerou_total = (qtd_real >= produto.estoque)
    texto_mov = f'-{qtd_real} un. (Zerado)' if zerou_total else f'-{qtd_real} un. (Baixa)'

    Movimentacao.objects.create(
        produto=produto,
        responsavel=request.user if request.user.is_authenticated else None,
        acao='Exclusão',
        origem=produto.origem,
        quantidade_texto=texto_mov
    )

    if zerou_total:
        try:
            produto.delete()
            return JsonResponse({
                'sucesso': True,
                'excluido_completo': True,
                'novo_estoque': 0,
                'aviso': 'O estoque foi zerado e, como este item não possui vendas registradas, ele foi excluído definitivamente do acervo.'
            })
        except ProtectedError:
            produto.estoque = 0
            if request.user.is_authenticated:
                produto.atualizado_por = request.user
            produto.save()
            return JsonResponse({
                'sucesso': True,
                'excluido_completo': False,
                'novo_estoque': 0,
                'aviso': 'Este item já possui vendas registradas, então o estoque foi zerado para manter o histórico financeiro.'
            })

    produto.estoque = max(0, produto.estoque - qtd_real)
    if request.user.is_authenticated:
        produto.atualizado_por = request.user
    produto.save()

    return JsonResponse({
        'sucesso': True,
        'excluido_completo': False,
        'novo_estoque': produto.estoque
    })


@login_required
def vendas(request):
    produtos = Produto.objects.all()
    historico_vendas = Venda.objects.prefetch_related('itens__produto', 'vendedor').all()
    return render(request, 'book/vendas.html', {
        'produtos': produtos,
        'historico_vendas': historico_vendas,
    })


@login_required
@require_POST
def finalizar_venda_pdv(request):
    try:
        dados = json.loads(request.body)
        itens = dados.get('itens', [])
        cliente = (dados.get('cliente') or '').strip() or 'Não informado'
        pagamento = dados.get('pagamento') or 'Pix'
        desconto = max(Decimal('0.00'), Decimal(str(dados.get('desconto') or '0')))
    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({'erro': 'Dados da venda inválidos.'}, status=400)

    if not itens:
        return JsonResponse({'erro': 'Adicione pelo menos um item à comanda.'}, status=400)

    with transaction.atomic():
        subtotal = Decimal('0.00')
        itens_validados = []

        for item in itens:
            produto = get_object_or_404(Produto.objects.select_for_update(), id=int(item['id']))
            qtd = int(item['qtd'])
            if qtd < 1 or produto.estoque < qtd:
                return JsonResponse({'erro': f'Estoque insuficiente para "{produto.titulo}" ({produto.estoque} un. disponíveis).'}, status=400)

            subtotal += produto.preco * qtd
            itens_validados.append((produto, qtd, produto.preco))

        total = max(Decimal('0.00'), subtotal - desconto)
        vendedor = request.user if request.user.is_authenticated else None

        venda = Venda.objects.create(
            cliente=cliente,
            forma_pagamento=pagamento,
            desconto=desconto,
            valor_total=total,
            vendedor=vendedor
        )

        estoques_atualizados = {}
        for produto, qtd, preco_un in itens_validados:
            ItemVenda.objects.create(
                venda=venda,
                produto=produto,
                quantidade=qtd,
                preco_unitario=preco_un
            )
            produto.estoque -= qtd
            produto.save()
            estoques_atualizados[str(produto.id)] = produto.estoque

            Movimentacao.objects.create(
                produto=produto,
                responsavel=vendedor,
                acao='Venda',
                origem='Compra',
                quantidade_texto=f'-{qtd} un.'
            )

    data_local = timezone.localtime(venda.data_hora)

    return JsonResponse({
        'sucesso': True,
        'venda_id': venda.id,
        'data_hora': data_local.strftime('%d/%m/%Y às %H:%M'),
        'iso_data': data_local.strftime('%Y-%m-%d'),
        'vendedor': vendedor.username if vendedor else 'Meu nome',
        'estoques': estoques_atualizados
    })

@login_required
def gestao(request):
    agora = timezone.localtime()
    vendas_qs = Venda.objects.select_related('vendedor').prefetch_related('itens__produto').all()
    movs_qs = Movimentacao.objects.select_related('produto').filter(acao='Adição')

    lucro_total = vendas_qs.aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')
    lucro_7d = vendas_qs.filter(data_hora__gte=agora - timedelta(days=7)).aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')
    lucro_30d = vendas_qs.filter(data_hora__gte=agora - timedelta(days=30)).aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')
    lucro_60d = vendas_qs.filter(data_hora__gte=agora - timedelta(days=60)).aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')
    lucro_90d = vendas_qs.filter(data_hora__gte=agora - timedelta(days=90)).aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')

    fluxo = []
    gasto_total = Decimal('0.00')

    for item in ItemVenda.objects.select_related('venda', 'produto').all():
        cat_plural = 'Livros' if item.produto.categoria == 'Livro' else ('Artigos' if item.produto.categoria == 'Artigo Religioso' else 'Afins')
        fluxo.append({
            'data_hora': item.venda.data_hora,
            'titulo': item.produto.titulo,
            'categoria': cat_plural,
            'tipo': 'Saida',
            'subtipo': 'Venda',
            'is_doacao': False,
            'qtd': item.quantidade,
            'valor': item.subtotal,
        })

    for mov in movs_qs:
        cat_plural = 'Livros' if mov.produto.categoria == 'Livro' else ('Artigos' if mov.produto.categoria == 'Artigo Religioso' else 'Afins')
        qtd_num = int(''.join(filter(str.isdigit, mov.quantidade_texto)) or 0)

        valor_total_lote = (mov.produto.custo_unitario or mov.produto.preco) * qtd_num
        is_doacao = (mov.origem == 'Doação')

        if not is_doacao:
            gasto_total += valor_total_lote

        is_inicial = 'inicial' in (mov.quantidade_texto or '').lower()

        fluxo.append({
            'data_hora': mov.data_hora,
            'titulo': f"{mov.produto.titulo} ({mov.origem})",
            'categoria': cat_plural,
            'tipo': 'Entrada',
            'subtipo': 'Cadastro inicial' if is_inicial else 'Reposição',
            'is_doacao': is_doacao,
            'qtd': qtd_num,
            'valor': valor_total_lote,
        })

    fluxo.sort(key=lambda x: x['data_hora'], reverse=True)
    ultimos_vendidos = ItemVenda.objects.select_related('venda', 'produto').order_by('-venda__data_hora', '-id')[:10]

    return render(request, 'book/gestao.html', {
        'lucro_total': lucro_total,
        'gasto_total': gasto_total,
        'lucro_7d': lucro_7d,
        'lucro_30d': lucro_30d,
        'lucro_60d': lucro_60d,
        'lucro_90d': lucro_90d,
        'fluxo_movimentacoes': fluxo,
        'ultimos_vendidos': ultimos_vendidos,
        'historico_vendas': vendas_qs,
    })


@login_required
def movimentacoes(request):
    lista_mov = Movimentacao.objects.select_related('produto', 'responsavel').prefetch_related('produto__movimentacoes__responsavel').all()
    return render(request, 'book/movimentacoes.html', {'movimentacoes': lista_mov})


@login_required
@require_POST
def adicionar_estoque_movimentacao(request):
    try:
        dados = json.loads(request.body)
        produto_id = int(dados.get('produto_id'))
        quantidade = int(dados.get('quantidade', 0))
        origem = dados.get('origem') if dados.get('origem') in ('Compra', 'Doação') else 'Compra'
    except (ValueError, TypeError, json.JSONDecodeError):
        return JsonResponse({'erro': 'Dados inválidos.'}, status=400)

    if quantidade < 1:
        return JsonResponse({'erro': 'A quantidade deve ser maior que zero.'}, status=400)

    produto = get_object_or_404(Produto, id=produto_id)
    produto.estoque += quantidade
    if request.user.is_authenticated:
        produto.atualizado_por = request.user
    produto.save()

    mov = Movimentacao.objects.create(
        produto=produto,
        responsavel=request.user if request.user.is_authenticated else None,
        acao='Adição',
        origem=origem,
        quantidade_texto=f'+{quantidade} un. ({origem})'
    )

    data_local = timezone.localtime(mov.data_hora)
    return JsonResponse({
        'sucesso': True,
        'novo_estoque': produto.estoque,
        'dt_hist': data_local.strftime('%d/%m/%Y %H:%M'),
        'responsavel': mov.responsavel.username if mov.responsavel else 'Meu nome',
        'qtd_texto': mov.quantidade_texto,
    })
