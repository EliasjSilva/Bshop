# Shopping — Sistema de Gestão de Acervo e Ponto de Vendas (PDV)

Sistema web desenvolvido em **Django** para gerenciamento completo de livrarias, artigos religiosos e afins, reunindo controle de estoque, frente de caixa (PDV), histórico de movimentações e relatórios financeiros.

---

## Funcionalidades Principais

* **Visão Geral (Dashboard):** Resumo diário de estoque total, vendas do dia, alertas de estoque baixo/esgotados e pedidos realizados (7, 30 e 60 dias).
* **Ponto de Vendas (PDV):** Comanda interativa com cálculo automático de desconto e troco, baixa imediata no estoque, comprovante de venda e histórico filtrável por pagamento e data.
* **Gestão Financeira:** Acompanhamento de lucros por período (7, 30, 60 e 90 dias), fluxo unificado de entradas e saídas, ranking dos últimos vendidos e balanço detalhado por intervalo de datas.
* **Acervo Completo:** Catálogo com filtros por categoria e status de estoque (Disponível, Estoque Baixo e Esgotado), upload de imagens, modal de detalhes com métricas individuais, edição e exclusão parcial ou total.
* **Movimentações:** Histórico auditável de vendas, adições (compra ou doação), edições e exclusões, com reposição rápida de estoque diretamente pelo modal.
* **Notificações & Autenticação:** Alertas automáticos de estoque baixo/zerado e vendas concluídas, com controle de acesso por usuário.

---

## Tecnologias Utilizadas

* **Backend:** Python 3, Django
* **Frontend:** HTML5, CSS3 (Responsivo), JavaScript (Vanilla ES6+)
* **Banco de Dados:** SQLite3 (desenvolvimento)

---

## Como Executar o Projeto Localmente

1. **Clone o repositório:**
   ```bash
   git clone https://github.com
   cd Bshop
   ```

2. **Crie e ative o ambiente virtual:**
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate
   ```

3. **Instale as dependências:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Aplique as migrações do banco de dados:**
   ```bash
   python manage.py migrate
   ```

5. **Crie um usuário administrador para acessar o sistema:**
   ```bash
   python manage.py createsuperuser
   ```

6. **Inicie o servidor de desenvolvimento:**
   ```bash
   python manage.py runserver
   ```
   Acesse `http://127.0.0` no navegador.

---

## Estrutura do Projeto

```text
Bshop/
├── config/               # Configurações principais do projeto Django (settings, urls)
├── book/                 # Aplicação principal
│   ├── migrations/       # Migrações do banco de dados
│   ├── static/book/      # Arquivos estáticos (styles.css e javascripts.js)
│   ├── templates/book/   # Templates HTML com herança (base.html e páginas)
│   ├── context_processors.py
│   ├── forms.py
│   ├── models.py
│   ├── urls.py
│   └── views.py
├── manage.py
├── requirements.txt
└── .gitignore
```
