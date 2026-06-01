-- Categorias iniciais BRILAND (idempotente por nome)

insert into public.categories (nome, descricao)
select v.nome, v.descricao
from (
  values
    ('Palhetas', 'Palhetas de limpador de para-brisa'),
    ('Pneus', 'Pneus para todos os tipos de veículos'),
    ('Acessórios', 'Acessórios automotivos diversos'),
    ('Lâmpadas', 'Lâmpadas automotivas LED e halógenas'),
    ('Amortecedores', 'Amortecedores de porta malas'),
    ('Buzinas', 'Buzinas automotivas'),
    ('Ferramentas', 'Ferramentas automotivas profissionais'),
    ('Elétrica', 'Componentes elétricos'),
    ('Lubrificantes', 'Óleos e lubrificantes')
) as v (nome, descricao)
where not exists (
  select 1 from public.categories c where c.nome = v.nome
);
