import json
import re
from decimal import Decimal, InvalidOperation
from datetime import timedelta

from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.db.models import Sum
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from .models import ItemVenda, Movimentacao, Produto, Venda


def login_view(request):
    if request.user.is_authenticated:
        return redirect('home')

    erro = None
    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        password = request.POST.get('password', '')
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('home')
        erro = 'Usuário ou senha inválidos. Tente novamente.'

    return render(request, 'book/login.html', {'erro': erro})


def logout_view(request):
    logout(request)
    return redirect('login')


def _validar_dados_produto(titulo, categoria, autor, preco_str, estoque_str=None, validar_estoque=True):
    categorias_validas = [c[0] for c in Produto.CATEGORIAS]

    if not titulo:
        return None, None, 'O título do artigo é obrigatório.'
    if len(titulo) > 200:
        return None, None, 'O título do artigo deve ter no máximo 200 caracteres.'
    if categoria not in categorias_validas:
        return None, None, 'Categoria inválida.'
    if not autor:
        return None, None, 'O autor ou fabricante é obrigatório.'

    try:
        preco = Decimal(preco_str.replace(',', '.'))
        if preco < 0:
            return None, None, 'O preço não pode ser negativo.'
    except (InvalidOperation, AttributeError):
        return None, None, 'Informe um preço válido.'

    estoque = None
    if validar_estoque:
        try:
            estoque = int(estoque_str)
            if estoque < 0:
                return None, None, 'A quantidade em estoque não pode ser negativa.'
        except (ValueError, TypeError):
            return None, None, 'Informe uma quantidade válida para o estoque.'

    return preco, estoque, None


def _processar_cadastro_produto(request):
    titulo = request.POST.get('titulo', '').strip()
    categoria = request.POST.get('categoria', 'Livro').strip()
    autor = request.POST.get('autor', '').strip()
    origem = request.POST.get('origem', 'Compra').strip()
    if origem not in ['Compra', 'Doação']:
        origem = 'Compra'

    estoque_str = request.POST.get('estoque', '0').strip()
    preco_str = request.POST.get('preco', '0').strip()
    descricao = request.POST.get('descricao', '').strip()
    observacoes = request.POST.get('observacoes', '').strip()
    imagem = request.FILES.get('imagem')

    if not descricao:
        return None, 'A descrição breve é obrigatória.'

    preco, estoque, erro = _validar_dados_produto(titulo, categoria, autor, preco_str, estoque_str, validar_estoque=True)
    if erro:
        return None, erro

    with transaction.atomic():
        produto = Produto.objects.create(
            titulo=titulo,
            categoria=categoria,
            autor=autor,
            origem=origem,
            estoque=estoque,
            preco=preco,
            descricao=descricao,
            observacoes=observacoes,
            imagem=imagem,
            criado_por=request.user,
            atualizado_por=request.user,
        )
        Movimentacao.objects.create(
            produto=produto,
            responsavel=request.user,
            acao='Adição',
            origem=origem,
            quantidade_texto=f'+{estoque} un. ({origem})',
            valor_unitario=produto.preco,
        )

    return produto, None



@login_required
def home(request):
    if request.method == 'POST':
        _, erro = _processar_cadastro_produto(request)
        if erro:
            messages.error(request, erro)
        return redirect('home')

    agora = timezone.now()
    hoje_inicio = agora.replace(hour=0, minute=0, second=0, microsecond=0)
    ontem_inicio = hoje_inicio - timedelta(days=1)

    produtos = Produto.objects.all()
    total_produtos = produtos.count()
    estoque_baixo = produtos.filter(estoque__gt=0, estoque__lte=5).count()
    estoque_zerado = produtos.filter(estoque=0).count()

    vendas_hoje = Venda.objects.filter(data_hora__gte=hoje_inicio)
    vendas_hoje_valor = vendas_hoje.aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')
    vendas_hoje_itens = ItemVenda.objects.filter(venda__data_hora__gte=hoje_inicio).aggregate(qtd=Sum('quantidade'))['qtd'] or 0

    vendas_ontem = Venda.objects.filter(data_hora__gte=ontem_inicio, data_hora__lt=hoje_inicio)
    vendas_ontem_valor = vendas_ontem.aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')
    vendas_ontem_itens = ItemVenda.objects.filter(venda__data_hora__gte=ontem_inicio, venda__data_hora__lt=hoje_inicio).aggregate(qtd=Sum('quantidade'))['qtd'] or 0

    pedidos_7d = Venda.objects.filter(data_hora__gte=agora - timedelta(days=7)).count()
    pedidos_30d = Venda.objects.filter(data_hora__gte=agora - timedelta(days=30)).count()
    pedidos_60d = Venda.objects.filter(data_hora__gte=agora - timedelta(days=60)).count()

    contexto = {
        'total_produtos': total_produtos,
        'estoque_baixo': estoque_baixo,
        'estoque_zerado': estoque_zerado,
        'vendas_hoje_valor': vendas_hoje_valor,
        'vendas_hoje_itens': vendas_hoje_itens,
        'vendas_ontem_valor': vendas_ontem_valor,
        'vendas_ontem_itens': vendas_ontem_itens,
        'pedidos_7d': pedidos_7d,
        'pedidos_30d': pedidos_30d,
        'pedidos_60d': pedidos_60d,
        'produtos_recentes': produtos[:50],
    }
    return render(request, 'book/home.html', contexto)

@login_required
def acervo(request):
    if request.method == 'POST':
        _, erro = _processar_cadastro_produto(request)
        if erro:
            messages.error(request, erro)
        return redirect('acervo')

    agora = timezone.now()
    produtos = Produto.objects.prefetch_related('itemvenda_set__venda__itens', 'movimentacoes').all()

    produtos_detalhados = []
    for p in produtos:
        itens_v = list(p.itemvenda_set.all())
        venda_1d = sum(i.quantidade for i in itens_v if i.venda.data_hora >= agora - timedelta(days=1))
        venda_7d = sum(i.quantidade for i in itens_v if i.venda.data_hora >= agora - timedelta(days=7))
        venda_30d = sum(i.quantidade for i in itens_v if i.venda.data_hora >= agora - timedelta(days=30))
        total_saiu = sum(i.quantidade for i in itens_v)

        faturamento = Decimal('0.00')
        for i in itens_v:
            desconto_venda = i.venda.desconto or Decimal('0.00')
            if desconto_venda > 0:
                subtotal_venda = sum((it.subtotal for it in i.venda.itens.all()), Decimal('0.00'))
                if subtotal_venda > 0:
                    proporcao = i.subtotal / subtotal_venda
                    faturamento += (i.subtotal - (desconto_venda * proporcao)).quantize(Decimal('0.01'))
                else:
                    faturamento += i.subtotal
            else:
                faturamento += i.subtotal

        total_entrou = 0
        total_baixado = 0
        for mov in p.movimentacoes.all():
            if mov.acao == 'Adição':
                match = re.search(r'\+(\d+)', mov.quantidade_texto)
                if match:
                    total_entrou += int(match.group(1))
            elif mov.acao == 'Exclusão':
                match = re.search(r'-(\d+)', mov.quantidade_texto)
                if match:
                    total_baixado += int(match.group(1))

        total_entrou_liquido = max(0, total_entrou - total_baixado)
        if total_entrou == 0:
            total_entrou_liquido = p.estoque + total_saiu


        produtos_detalhados.append({
            'obj': p,
            'venda_1d': venda_1d,
            'venda_7d': venda_7d,
            'venda_30d': venda_30d,
            'total_entrou': total_entrou_liquido,
            'total_saiu': total_saiu,
            'lucro': faturamento,
        })

    return render(request, 'book/acervo.html', {'produtos_detalhados': produtos_detalhados})


@login_required
@require_POST
def editar_produto(request, produto_id):
    produto = get_object_or_404(Produto, id=produto_id)

    titulo = request.POST.get('titulo', '').strip()
    categoria = request.POST.get('categoria', produto.categoria).strip()
    autor = request.POST.get('autor', '').strip()
    preco_str = request.POST.get('preco', str(produto.preco)).strip()
    descricao = request.POST.get('descricao', '').strip()
    observacoes = request.POST.get('observacoes', '').strip()

    if not descricao:
        messages.error(request, 'A descrição breve é obrigatória.')
        return redirect('acervo')

    preco, _, erro = _validar_dados_produto(titulo, categoria, autor, preco_str, validar_estoque=False)
    if erro:
        messages.error(request, erro)
        return redirect('acervo')

    alteracoes = []
    if produto.titulo != titulo:
        alteracoes.append('Título')
    if produto.categoria != categoria:
        alteracoes.append(f'Categoria ({produto.categoria} → {categoria})')
    if produto.autor != autor:
        alteracoes.append(f'Autor')
    if produto.preco != preco:
        alteracoes.append(f'Preço (R$ {produto.preco:.2f} → R$ {preco:.2f})')
    if produto.descricao != descricao:
        alteracoes.append('Descrição')
    if (produto.observacoes or '') != observacoes:
        alteracoes.append('Observações')

    remover_img = request.POST.get('remover_imagem') == 'true'
    nova_img = request.FILES.get('imagem')
    if remover_img and produto.imagem:
        alteracoes.append('Foto removida')
    elif nova_img:
        alteracoes.append('Foto atualizada')

    texto_alteracoes = ', '.join(alteracoes) if alteracoes else 'Não houve alteração'

    with transaction.atomic():
        produto.titulo = titulo
        produto.categoria = categoria
        produto.autor = autor
        produto.preco = preco
        produto.descricao = descricao
        produto.observacoes = observacoes

        if remover_img:
            if produto.imagem:
                produto.imagem.delete(save=False)
            produto.imagem = None
        elif nova_img:
            if produto.imagem:
                produto.imagem.delete(save=False)
            produto.imagem = nova_img

        produto.atualizado_por = request.user
        produto.save()

        Movimentacao.objects.create(
            produto=produto,
            responsavel=request.user,
            acao='Edição',
            quantidade_texto=f'{produto.estoque} un.',
            valor_unitario=produto.preco,
            detalhes=texto_alteracoes,
        )

    return redirect('acervo')



@login_required
@require_POST
def excluir_produto(request, produto_id):
    produto = get_object_or_404(Produto, id=produto_id)

    try:
        dados = json.loads(request.body) if request.body else {}
        qtd_remover = dados.get('quantidade')
    except json.JSONDecodeError:
        qtd_remover = None

    with transaction.atomic():
        produto = Produto.objects.select_for_update().get(id=produto_id)
        estoque_anterior = produto.estoque

        if qtd_remover is not None:
            try:
                qtd_remover = int(qtd_remover)
            except (ValueError, TypeError):
                return JsonResponse({'erro': 'Quantidade inválida.'}, status=400)

            if qtd_remover <= 0 or qtd_remover > estoque_anterior:
                return JsonResponse({'erro': 'Quantidade fora do limite disponível em estoque.'}, status=400)
            novo_estoque = estoque_anterior - qtd_remover
        else:
            qtd_remover = estoque_anterior
            novo_estoque = 0

        possui_vendas = ItemVenda.objects.filter(produto=produto).exists()

        if novo_estoque == 0 and not possui_vendas:
            if produto.imagem:
                produto.imagem.delete(save=False)
            produto.delete()
            return JsonResponse({
                'sucesso': True,
                'novo_estoque': 0,
                'excluido_completo': True,
                'aviso': 'Item sem vendas registradas foi removido definitivamente do acervo.',
            })

        produto.estoque = novo_estoque
        produto.atualizado_por = request.user
        produto.save()

        texto_mov = f'-{qtd_remover} un. (Zerado)' if novo_estoque == 0 else f'-{qtd_remover} un. (Baixa)'
        Movimentacao.objects.create(
            produto=produto,
            responsavel=request.user,
            acao='Exclusão',
            quantidade_texto=texto_mov,
        )

        aviso = None
        if novo_estoque == 0 and possui_vendas:
            aviso = 'Este item possui histórico de vendas e foi mantido no histórico com estoque zerado (0 un.).'

    return JsonResponse({
        'sucesso': True,
        'novo_estoque': novo_estoque,
        'excluido_completo': False,
        'aviso': aviso,
    })


@login_required
def vendas(request):
    produtos = Produto.objects.all().order_by('titulo')
    historico_vendas = Venda.objects.prefetch_related('itens__produto').select_related('vendedor').all()[:100]
    return render(request, 'book/vendas.html', {
        'produtos': produtos,
        'historico_vendas': historico_vendas,
    })


@login_required
@require_POST
def finalizar_venda(request):
    try:
        dados = json.loads(request.body)
        itens_carrinho = dados.get('itens', [])
        cliente = (dados.get('cliente') or '').strip() or 'Não informado'
        pagamento = (dados.get('pagamento') or 'Pix').strip()
        desconto = Decimal(str(dados.get('desconto') or '0')).quantize(Decimal('0.01'))
        recebido_raw = dados.get('recebido')
    except (json.JSONDecodeError, InvalidOperation, TypeError):
        return JsonResponse({'erro': 'Dados da venda inválidos.'}, status=400)

    pagamentos_validos = [p[0] for p in Venda.FORMAS_PAGAMENTO]
    if pagamento not in pagamentos_validos:
        return JsonResponse({'erro': 'Forma de pagamento inválida.'}, status=400)

    if not itens_carrinho:
        return JsonResponse({'erro': 'O carrinho está vazio.'}, status=400)

    if desconto < 0:
        return JsonResponse({'erro': 'O desconto não pode ser negativo.'}, status=400)

    with transaction.atomic():
        subtotal_geral = Decimal('0.00')
        itens_validados = []

        for item in itens_carrinho:
            try:
                prod_id = int(item.get('id'))
                qtd = int(item.get('qtd', 1))
            except (ValueError, TypeError):
                return JsonResponse({'erro': 'Item ou quantidade inválida no carrinho.'}, status=400)

            if qtd <= 0:
                return JsonResponse({'erro': 'A quantidade de cada item deve ser maior que zero.'}, status=400)

            produto = Produto.objects.select_for_update().filter(id=prod_id).first()
            if not produto:
                return JsonResponse({'erro': 'Produto não encontrado no acervo.'}, status=404)

            if produto.estoque < qtd:
                return JsonResponse({'erro': f'Estoque insuficiente para "{produto.titulo}". Disponível: {produto.estoque} un.'}, status=400)

            subtotal = (produto.preco * qtd).quantize(Decimal('0.01'))
            subtotal_geral += subtotal
            itens_validados.append((produto, qtd, subtotal))

        if desconto > subtotal_geral:
            return JsonResponse({'erro': 'O desconto não pode ser maior que o subtotal da venda.'}, status=400)

        total_final = max(Decimal('0.00'), subtotal_geral - desconto)

        valor_recebido = None
        troco = None
        if pagamento == 'Dinheiro' and recebido_raw not in (None, ''):
            try:
                recebido_dec = Decimal(str(recebido_raw)).quantize(Decimal('0.01'))
                if recebido_dec > 0:
                    valor_recebido = recebido_dec
                    troco = max(Decimal('0.00'), recebido_dec - total_final)
            except InvalidOperation:
                pass

        venda = Venda.objects.create(
            cliente=cliente,
            forma_pagamento=pagamento,
            desconto=desconto,
            valor_recebido=valor_recebido,
            troco=troco,
            valor_total=total_final,
            vendedor=request.user,
        )

        estoques_atualizados = {}
        for produto, qtd, subtotal in itens_validados:
            ItemVenda.objects.create(
                venda=venda,
                produto=produto,
                quantidade=qtd,
                preco_unitario=produto.preco,
            )
            produto.estoque -= qtd
            produto.save()
            estoques_atualizados[str(produto.id)] = produto.estoque

            Movimentacao.objects.create(
                produto=produto,
                responsavel=request.user,
                acao='Venda',
                quantidade_texto=f'-{qtd} un.',
                valor_unitario=produto.preco,
            )

    data_local = timezone.localtime(venda.data_hora)
    return JsonResponse({
        'sucesso': True,
        'venda_id': venda.id,
        'data_hora': data_local.strftime('%d/%m/%Y às %H:%M'),
        'iso_data': data_local.strftime('%Y-%m-%d'),
        'vendedor': request.user.username,
        'estoques': estoques_atualizados,
    })


@login_required
def gestao(request):
    agora = timezone.now()
    vendas_qs = Venda.objects.all()

    def somar_lucro_vendas(dias=None):
        qs = vendas_qs
        if dias is not None:
            qs = qs.filter(data_hora__gte=agora - timedelta(days=dias))
        return qs.aggregate(total=Sum('valor_total'))['total'] or Decimal('0.00')

    fluxo = []
    gasto_total = Decimal('0.00')

    vendas_fluxo_qs = Venda.objects.prefetch_related('itens__produto').select_related('vendedor').all()

    for venda in vendas_fluxo_qs:
        itens_lista = list(venda.itens.all())
        if not itens_lista:
            continue

        subtotal_venda = sum((it.subtotal for it in itens_lista), Decimal('0.00'))
        desconto_venda = venda.desconto or Decimal('0.00')

        for iv in itens_lista:
            cat_label = 'Livros' if iv.produto.categoria == 'Livro' else (
                'Artigos' if iv.produto.categoria == 'Artigo Religioso' else 'Afins'
            )
            if subtotal_venda > 0 and desconto_venda > 0:
                proporcao = iv.subtotal / subtotal_venda
                valor_liquido = (iv.subtotal - (desconto_venda * proporcao)).quantize(Decimal('0.01'))
            else:
                valor_liquido = iv.subtotal

            fluxo.append({
                'data_hora': venda.data_hora,
                'titulo': iv.produto.titulo,
                'categoria': cat_label,
                'tipo': 'Saida',
                'qtd': iv.quantidade,
                'valor': valor_liquido,
                'is_doacao': False,
            })

    movs_entrada = Movimentacao.objects.select_related('produto').filter(acao='Adição')
    for mov in movs_entrada:
        match = re.search(r'\+(\d+)', mov.quantidade_texto)
        qtd = int(match.group(1)) if match else 1
        preco_historico = mov.valor_unitario if mov.valor_unitario is not None else mov.produto.preco
        valor = preco_historico * qtd
        valor_atual_ref = mov.produto.preco * qtd
        preco_alterado = (mov.valor_unitario is not None and mov.valor_unitario != mov.produto.preco)
        is_doacao = ('(Doação)' in mov.quantidade_texto) or (mov.origem == 'Doação')

        if not is_doacao:
            gasto_total += valor

        cat_label = 'Livros' if mov.produto.categoria == 'Livro' else (
            'Artigos' if mov.produto.categoria == 'Artigo Religioso' else 'Afins'
        )
        fluxo.append({
            'data_hora': mov.data_hora,
            'titulo': f"{mov.produto.titulo} ({'Doação' if is_doacao else 'Compra'})",
            'categoria': cat_label,
            'tipo': 'Entrada',
            'subtipo': 'Doação' if is_doacao else 'Compra',
            'qtd': qtd,
            'valor': valor,
            'valor_atual_ref': valor_atual_ref,
            'preco_alterado': preco_alterado,
            'is_doacao': is_doacao,
        })

    fluxo.sort(key=lambda x: x['data_hora'], reverse=True)

    ultimos_vendidos_lista = []
    for venda in vendas_fluxo_qs.order_by('-data_hora')[:10]:
        itens_v = list(venda.itens.all())
        if not itens_v:
            continue
        titulo_resumo = itens_v[0].produto.titulo if len(itens_v) == 1 else f"{itens_v[0].produto.titulo} (+{len(itens_v) - 1})"
        qtd_total = sum(i.quantidade for i in itens_v)
        itens_str = ";".join(
            f"{i.quantidade}x {i.produto.titulo}|{i.subtotal:.2f}".replace('.', ',')
            for i in itens_v
        )
        ultimos_vendidos_lista.append({
            'id': venda.id,
            'titulo': titulo_resumo,
            'data_hora': venda.data_hora,
            'quantidade': qtd_total,
            'cliente': venda.cliente,
            'pagamento': venda.forma_pagamento,
            'desconto': venda.desconto,
            'valor_recebido': venda.valor_recebido,
            'troco': venda.troco,
            'valor_pago': venda.valor_total,
            'vendedor': venda.vendedor.username if venda.vendedor else 'Meu nome',
            'itens_str': itens_str,
        })

    contexto = {
        'lucro_total': somar_lucro_vendas(),
        'gasto_total': gasto_total,
        'lucro_7d': somar_lucro_vendas(7),
        'lucro_30d': somar_lucro_vendas(30),
        'lucro_60d': somar_lucro_vendas(60),
        'lucro_90d': somar_lucro_vendas(90),
        'fluxo_movimentacoes': fluxo,
        'ultimos_vendidos': ultimos_vendidos_lista,
        'historico_vendas': vendas_fluxo_qs,
    }
    return render(request, 'book/gestao.html', contexto)



@login_required
def movimentacoes(request):
    lista_movs = Movimentacao.objects.select_related('produto', 'responsavel').prefetch_related('produto__movimentacoes__responsavel').all()
    return render(request, 'book/movimentacoes.html', {'movimentacoes': lista_movs})


@login_required
@require_POST
def adicionar_estoque_mov(request):
    try:
        dados = json.loads(request.body)
        prod_id = int(dados.get('produto_id'))
        qtd_add = int(dados.get('quantidade', 0))
        origem = (dados.get('origem') or 'Compra').strip()
    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({'erro': 'Dados inválidos.'}, status=400)

    if origem not in ['Compra', 'Doação']:
        origem = 'Compra'

    if qtd_add <= 0:
        return JsonResponse({'erro': 'Informe uma quantidade maior que zero.'}, status=400)

    with transaction.atomic():
        produto = Produto.objects.select_for_update().filter(id=prod_id).first()
        if not produto:
            return JsonResponse({'erro': 'Produto não encontrado.'}, status=404)

        produto.estoque += qtd_add
        produto.atualizado_por = request.user
        produto.save()

        qtd_texto = f'+{qtd_add} un. ({origem})'
        mov = Movimentacao.objects.create(
            produto=produto,
            responsavel=request.user,
            acao='Adição',
            origem=origem,
            quantidade_texto=qtd_texto,
            valor_unitario=produto.preco,
        )

    data_local = timezone.localtime(mov.data_hora)
    return JsonResponse({
        'sucesso': True,
        'novo_estoque': produto.estoque,
        'dt_hist': data_local.strftime('%d/%m/%Y %H:%M'),
        'responsavel': request.user.username,
        'qtd_texto': qtd_texto,
    })


finalizar_venda_pdv = finalizar_venda
editar_produto_acervo = editar_produto
excluir_produto_acervo = excluir_produto
adicionar_estoque = adicionar_estoque_mov
adicionar_estoque_movimentacao = adicionar_estoque_mov
