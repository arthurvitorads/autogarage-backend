insert into cad_pessoa (ca_tipo, an_nome, ca_cpf, an_razao_social, an_nome_fantasia, ca_cnpj, an_email, an_telefone, bo_categ_cliente, bo_categ_func, an_cargo, nm_comissao_func)
values
  ('PF', 'Rafael Monteiro Duarte', '93820010009', null, null, null, 'rafael.monteiro.duarte@autogarage.invalid', '44900002001', true, true, 'Mecânico', 8),
  ('PF', 'Camila Ribeiro Sanches', '93820010181', null, null, null, 'camila.ribeiro.sanches@autogarage.invalid', '44900002002', true, true, 'Eletricista automotiva', 7),
  ('PF', 'Bruno Matos Ferraz', '93820010262', null, null, null, 'bruno.matos.ferraz@autogarage.invalid', '44900002003', true, true, 'Consultor técnico', 5),
  ('PF', 'Larissa Prado Vieira', '93820010343', null, null, null, 'larissa.prado.vieira@autogarage.invalid', '44900002004', true, true, 'Atendente', 3),
  ('PF', 'Henrique Barros Nunes', '93820010424', null, null, null, 'henrique.barros.nunes@autogarage.invalid', '44900002005', true, true, 'Técnico de diagnóstico', 6),
  ('PF', 'Mariana Lopes Rezende', '93820010505', null, null, null, 'mariana.lopes.rezende@autogarage.invalid', '44900002006', true, false, null, 0),
  ('PF', 'Gustavo Almeida Motta', '93820010696', null, null, null, 'gustavo.almeida.motta@autogarage.invalid', '44900002007', true, false, null, 0),
  ('PF', 'Patrícia Nogueira Campos', '93820010777', null, null, null, 'patricia.nogueira.campos@autogarage.invalid', '44900002008', true, false, null, 0),
  ('PF', 'Felipe Rodrigues Faria', '93820010858', null, null, null, 'felipe.rodrigues.faria@autogarage.invalid', '44900002009', true, false, null, 0),
  ('PF', 'Juliana Costa Pires', '93820010939', null, null, null, 'juliana.costa.pires@autogarage.invalid', '44900002010', true, false, null, 0),
  ('PF', 'André Martins Toledo', '93820011072', null, null, null, 'andre.martins.toledo@autogarage.invalid', '44900002011', true, false, null, 0),
  ('PF', 'Renata Correia Paiva', '93820011153', null, null, null, 'renata.correia.paiva@autogarage.invalid', '44900002012', true, false, null, 0),
  ('PF', 'Lucas Teixeira Brito', '93820011234', null, null, null, 'lucas.teixeira.brito@autogarage.invalid', '44900002013', true, false, null, 0),
  ('PF', 'Daniela Mendes Rocha', '93820011315', null, null, null, 'daniela.mendes.rocha@autogarage.invalid', '44900002014', true, false, null, 0),
  ('PF', 'Vinícius Azevedo Freitas', '93820011404', null, null, null, 'vinicius.azevedo.freitas@autogarage.invalid', '44900002015', true, false, null, 0),
  ('PJ', null, null, 'Vale Sereno Distribuição Ltda.', 'Vale Sereno', '96730500000158', 'frota@valesereno.invalid', '44300003001', true, false, null, 0),
  ('PJ', null, null, 'Horizonte Sul Transportes Ltda.', 'Horizonte Sul', '96730501000100', 'frota@horizontesul.invalid', '44300003002', true, false, null, 0),
  ('PJ', null, null, 'Cedro Alto Construções Ltda.', 'Cedro Alto', '96730502000147', 'frota@cedroalto.invalid', '44300003003', true, false, null, 0),
  ('PJ', null, null, 'Ponte Clara Logística Ltda.', 'Ponte Clara', '96730503000191', 'frota@ponteclara.invalid', '44300003004', true, false, null, 0),
  ('PJ', null, null, 'Estação Ipê Alimentos Ltda.', 'Estação Ipê', '96730504000136', 'frota@estacaoipe.invalid', '44300003005', true, false, null, 0),
  ('PJ', null, null, 'Trilha Norte Locação Ltda.', 'Trilha Norte', '96730505000180', 'frota@trilhanorte.invalid', '44300003006', true, false, null, 0),
  ('PJ', null, null, 'Campo Largo Equipamentos Ltda.', 'Campo Largo', '96730506000125', 'frota@campolargoequip.invalid', '44300003007', true, false, null, 0),
  ('PJ', null, null, 'Pórtico Verde Jardinagem Ltda.', 'Pórtico Verde', '96730507000170', 'frota@porticoverde.invalid', '44300003008', true, false, null, 0),
  ('PJ', null, null, 'Lagoa Nova Comércio Ltda.', 'Lagoa Nova', '96730508000114', 'frota@lagoanovacomercio.invalid', '44300003009', true, false, null, 0),
  ('PJ', null, null, 'Serra Dourada Materiais Ltda.', 'Serra Dourada', '96730509000169', 'frota@serradouradamateriais.invalid', '44300003010', true, false, null, 0),
  ('PJ', null, null, 'Rota do Cedro Entregas Ltda.', 'Rota do Cedro', '96730510000193', 'frota@rotadocedro.invalid', '44300003011', true, false, null, 0),
  ('PJ', null, null, 'Aurora do Vale Serviços Ltda.', 'Aurora do Vale', '96730511000138', 'frota@auroradovale.invalid', '44300003012', true, false, null, 0),
  ('PJ', null, null, 'Recanto do Pinhal Eventos Ltda.', 'Recanto do Pinhal', '96730512000182', 'frota@recantodopinhal.invalid', '44300003013', true, false, null, 0),
  ('PJ', null, null, 'Vértice Azul Instalações Ltda.', 'Vértice Azul', '96730513000127', 'frota@verticeazul.invalid', '44300003014', true, false, null, 0),
  ('PJ', null, null, 'Lume do Oeste Engenharia Ltda.', 'Lume do Oeste', '96730514000171', 'frota@lumedooeste.invalid', '44300003015', true, false, null, 0)
on conflict do nothing;

insert into cad_endereco (cn_pessoa, ca_cep, an_logradouro, an_numero, an_complemento, an_bairro, an_cidade, cn_estado)
select pessoa.cn_pessoa, dados.ca_cep, dados.an_logradouro, dados.an_numero, dados.an_complemento,
       dados.an_bairro, dados.an_cidade, estado.cn_estado
from (values
  ('93820010009', '87200100', 'Rua das Acácias', '84', 'Apto 11', 'Jardim Atlântico', 'Cianorte', 'PR'),
  ('93820010181', '87200110', 'Rua dos Cedros', '121', null, 'Vila Operária', 'Cianorte', 'PR'),
  ('93820010262', '87200120', 'Rua das Andorinhas', '158', null, 'Zona 01', 'Cianorte', 'PR'),
  ('93820010343', '87200130', 'Rua dos Jacarandás', '195', null, 'Jardim Atlântico', 'Cianorte', 'PR'),
  ('93820010424', '87200140', 'Rua das Quaresmeiras', '232', null, 'Vila Operária', 'Cianorte', 'PR'),
  ('93820010505', '87200150', 'Rua dos Lírios', '269', 'Apto 16', 'Zona 01', 'Cianorte', 'PR'),
  ('93820010696', '87200160', 'Avenida das Palmeiras', '306', null, 'Jardim Atlântico', 'Cianorte', 'PR'),
  ('93820010777', '87200170', 'Rua das Tipuanas', '343', null, 'Vila Operária', 'Cianorte', 'PR'),
  ('93820010858', '87200180', 'Rua dos Pinheiros', '380', null, 'Zona 01', 'Cianorte', 'PR'),
  ('93820010939', '87200190', 'Rua das Paineiras', '417', null, 'Jardim Atlântico', 'Cianorte', 'PR'),
  ('93820011072', '87010200', 'Rua dos Sabiás', '454', 'Apto 21', 'Zona 03', 'Maringá', 'PR'),
  ('93820011153', '87010210', 'Rua das Araucárias', '491', null, 'Jardim Aurora', 'Maringá', 'PR'),
  ('93820011234', '87010220', 'Rua dos Ipês', '528', null, 'Vila Nova', 'Maringá', 'PR'),
  ('93820011315', '87010230', 'Rua das Magnólias', '565', null, 'Zona 03', 'Maringá', 'PR'),
  ('93820011404', '87010240', 'Rua das Figueiras', '602', null, 'Jardim Aurora', 'Maringá', 'PR'),
  ('96730500000158', '87010250', 'Avenida dos Pioneiros', '639', 'Sala 5', 'Vila Nova', 'Maringá', 'PR'),
  ('96730501000100', '87010260', 'Rua das Laranjeiras', '676', null, 'Zona 03', 'Maringá', 'PR'),
  ('96730502000147', '87010270', 'Rua dos Ingás', '713', null, 'Jardim Aurora', 'Maringá', 'PR'),
  ('96730503000191', '87010280', 'Rua das Camélias', '750', null, 'Vila Nova', 'Maringá', 'PR'),
  ('96730504000136', '87010290', 'Rua das Hortênsias', '787', null, 'Zona 03', 'Maringá', 'PR'),
  ('96730505000180', '87501300', 'Rua dos Manacás', '824', 'Sala 10', 'Jardim Panorama', 'Umuarama', 'PR'),
  ('96730506000125', '87501310', 'Rua das Grevíleas', '861', null, 'Jardim Pioneiro', 'Umuarama', 'PR'),
  ('96730507000170', '87501320', 'Avenida das Indústrias', '898', null, 'Zona II', 'Umuarama', 'PR'),
  ('96730508000114', '87501330', 'Rua dos Eucaliptos', '935', null, 'Jardim Panorama', 'Umuarama', 'PR'),
  ('96730509000169', '87501340', 'Rua das Pitangueiras', '972', null, 'Jardim Pioneiro', 'Umuarama', 'PR'),
  ('96730510000193', '87501350', 'Rua das Cerejeiras', '1009', 'Sala 15', 'Zona II', 'Umuarama', 'PR'),
  ('96730511000138', '87501360', 'Avenida do Comércio', '1046', null, 'Jardim Panorama', 'Umuarama', 'PR'),
  ('96730512000182', '87501370', 'Rua das Amoreiras', '1083', null, 'Jardim Pioneiro', 'Umuarama', 'PR'),
  ('96730513000127', '87501380', 'Rua dos Gerânios', '1120', null, 'Zona II', 'Umuarama', 'PR'),
  ('96730514000171', '87501390', 'Rua dos Flamboyants', '1157', null, 'Jardim Panorama', 'Umuarama', 'PR')
) as dados (documento, ca_cep, an_logradouro, an_numero, an_complemento, an_bairro, an_cidade, ca_uf)
join cad_pessoa pessoa on coalesce(pessoa.ca_cpf, pessoa.ca_cnpj) = dados.documento
join end_estados estado on estado.ca_pais = 'BR' and estado.ca_uf = dados.ca_uf
on conflict (cn_pessoa) do nothing;

insert into cad_categoria_produto (an_descr)
values
  ('Filtros'),
  ('Lubrificantes'),
  ('Fluidos'),
  ('Freios'),
  ('Suspensão'),
  ('Ignição'),
  ('Elétrica'),
  ('Correias')
on conflict do nothing;

insert into cad_categoria_servico (an_descr)
values
  ('Manutenção preventiva'),
  ('Diagnóstico'),
  ('Freios'),
  ('Suspensão e direção'),
  ('Elétrica'),
  ('Arrefecimento'),
  ('Motor')
on conflict do nothing;

insert into cad_marca (an_descr)
values
  ('Bosch'),
  ('Mann-Filter'),
  ('Mahle'),
  ('Tecfil'),
  ('Mobil'),
  ('Castrol'),
  ('Bardahl'),
  ('Fras-le'),
  ('TRW'),
  ('Monroe'),
  ('Cofap'),
  ('NGK'),
  ('Moura'),
  ('Osram'),
  ('Gates'),
  ('Continental')
on conflict do nothing;

insert into cad_unidade (an_descr, ca_sigla)
values
  ('Unidade', 'UN'),
  ('Litro', 'L'),
  ('Jogo', 'JG'),
  ('Par', 'PAR'),
  ('Kit', 'KIT')
on conflict do nothing;

insert into cad_produto (an_nome, an_referencia, an_categoria, an_marca, ca_unidade, vl_custo, vl_venda, qt_estoque, qt_estoque_min)
values
  ('Filtro de óleo rosca M20', 'AG-PR-001', 'Filtros', 'Bosch', 'UN', 18.9, 34.9, 28, 6),
  ('Filtro de ar do motor', 'AG-PR-002', 'Filtros', 'Mann-Filter', 'UN', 29, 49.9, 19, 5),
  ('Filtro de cabine com carvão ativado', 'AG-PR-003', 'Filtros', 'Mahle', 'UN', 33.5, 59.9, 14, 3),
  ('Filtro de combustível flex', 'AG-PR-004', 'Filtros', 'Tecfil', 'UN', 16.3, 29.9, 25, 5),
  ('Óleo sintético 5W-30', 'AG-PR-005', 'Lubrificantes', 'Mobil', 'L', 32.5, 52.9, 80, 15),
  ('Óleo sintético 0W-20', 'AG-PR-006', 'Lubrificantes', 'Castrol', 'L', 39, 64.9, 55, 12),
  ('Óleo semissintético 10W-40', 'AG-PR-007', 'Lubrificantes', 'Mobil', 'L', 24, 42, 44, 8),
  ('Fluido de freio DOT 4', 'AG-PR-008', 'Fluidos', 'Bosch', 'L', 22, 39, 16, 4),
  ('Fluido de arrefecimento orgânico', 'AG-PR-009', 'Fluidos', 'Bardahl', 'L', 17, 32.9, 29, 6),
  ('Jogo de pastilhas dianteiras', 'AG-PR-010', 'Freios', 'Fras-le', 'JG', 82, 146, 16, 4),
  ('Par de discos de freio ventilados', 'AG-PR-011', 'Freios', 'TRW', 'PAR', 175, 285, 8, 2),
  ('Par de amortecedores dianteiros', 'AG-PR-012', 'Suspensão', 'Monroe', 'PAR', 290, 445, 6, 2),
  ('Bieleta da barra estabilizadora', 'AG-PR-013', 'Suspensão', 'Cofap', 'UN', 41, 73, 14, 4),
  ('Kit de batentes do amortecedor', 'AG-PR-014', 'Suspensão', 'Cofap', 'KIT', 58, 103, 10, 3),
  ('Jogo de velas de ignição', 'AG-PR-015', 'Ignição', 'NGK', 'JG', 69, 118, 11, 3),
  ('Bobina de ignição individual', 'AG-PR-016', 'Ignição', 'Bosch', 'UN', 115, 189, 7, 2),
  ('Bateria automotiva 60 Ah', 'AG-PR-017', 'Elétrica', 'Moura', 'UN', 319, 469, 9, 2),
  ('Lâmpada halógena H7', 'AG-PR-018', 'Elétrica', 'Osram', 'UN', 20, 37, 21, 5),
  ('Correia de acessórios 6PK', 'AG-PR-019', 'Correias', 'Gates', 'UN', 39, 72, 15, 4),
  ('Kit de correia dentada com tensor', 'AG-PR-020', 'Correias', 'Continental', 'KIT', 128, 214, 9, 2)
on conflict do nothing;

insert into cad_servico (an_nome, an_categoria, vl_preco)
select dados.an_nome, dados.an_categoria, dados.vl_preco
from (values
  ('Troca de óleo e filtro', 'Manutenção preventiva', 75),
  ('Revisão preventiva periódica', 'Manutenção preventiva', 180),
  ('Substituição do filtro de cabine', 'Manutenção preventiva', 45),
  ('Diagnóstico eletrônico com scanner', 'Diagnóstico', 130),
  ('Teste de compressão do motor', 'Diagnóstico', 155),
  ('Inspeção pré-compra', 'Diagnóstico', 220),
  ('Substituição de pastilhas dianteiras', 'Freios', 110),
  ('Substituição de discos de freio', 'Freios', 160),
  ('Sangria e troca de fluido de freio', 'Freios', 95),
  ('Alinhamento da direção', 'Suspensão e direção', 95),
  ('Balanceamento das quatro rodas', 'Suspensão e direção', 100),
  ('Substituição de amortecedores dianteiros', 'Suspensão e direção', 245),
  ('Substituição de bieletas', 'Suspensão e direção', 105),
  ('Teste de bateria e alternador', 'Elétrica', 60),
  ('Substituição de bateria', 'Elétrica', 55),
  ('Substituição de velas de ignição', 'Elétrica', 85),
  ('Limpeza do sistema de arrefecimento', 'Arrefecimento', 140),
  ('Teste de estanqueidade do arrefecimento', 'Arrefecimento', 90),
  ('Substituição de correia de acessórios', 'Motor', 115),
  ('Substituição de correia dentada e tensor', 'Motor', 320)
) as dados (an_nome, an_categoria, vl_preco)
where not exists (
  select 1 from cad_servico servico
  where lower(btrim(servico.an_nome)) = lower(dados.an_nome)
);

insert into cad_marca_veiculo (an_descr, ca_chave)
values
  ('Chevrolet', 'chevrolet'),
  ('Fiat', 'fiat'),
  ('Ford', 'ford'),
  ('Honda', 'honda'),
  ('Hyundai', 'hyundai'),
  ('Jeep', 'jeep'),
  ('Nissan', 'nissan'),
  ('Peugeot', 'peugeot'),
  ('Renault', 'renault'),
  ('Toyota', 'toyota'),
  ('Volkswagen', 'volkswagen'),
  ('Citroën', 'citroën')
on conflict do nothing;

insert into cad_modelo_veiculo (cn_marca_veiculo, an_descr, ca_chave)
select marca.cn_marca_veiculo, modelos.an_descr, lower(modelos.an_descr)
from (values
  ('chevrolet', 'Onix'),
  ('chevrolet', 'Onix Plus'),
  ('chevrolet', 'Tracker'),
  ('chevrolet', 'Spin'),
  ('chevrolet', 'S10'),
  ('fiat', 'Argo'),
  ('fiat', 'Cronos'),
  ('fiat', 'Mobi'),
  ('fiat', 'Strada'),
  ('fiat', 'Toro'),
  ('fiat', 'Pulse'),
  ('ford', 'Ka'),
  ('ford', 'Fiesta'),
  ('ford', 'EcoSport'),
  ('ford', 'Ranger'),
  ('ford', 'Territory'),
  ('honda', 'Fit'),
  ('honda', 'City'),
  ('honda', 'Civic'),
  ('honda', 'HR-V'),
  ('honda', 'CR-V'),
  ('hyundai', 'HB20'),
  ('hyundai', 'HB20S'),
  ('hyundai', 'Creta'),
  ('hyundai', 'Tucson'),
  ('hyundai', 'ix35'),
  ('jeep', 'Renegade'),
  ('jeep', 'Compass'),
  ('jeep', 'Commander'),
  ('nissan', 'March'),
  ('nissan', 'Versa'),
  ('nissan', 'Kicks'),
  ('nissan', 'Frontier'),
  ('nissan', 'Sentra'),
  ('peugeot', '208'),
  ('peugeot', '2008'),
  ('peugeot', '308'),
  ('peugeot', '3008'),
  ('peugeot', 'Partner'),
  ('renault', 'Kwid'),
  ('renault', 'Sandero'),
  ('renault', 'Logan'),
  ('renault', 'Duster'),
  ('renault', 'Oroch'),
  ('renault', 'Captur'),
  ('toyota', 'Etios'),
  ('toyota', 'Yaris'),
  ('toyota', 'Corolla'),
  ('toyota', 'Corolla Cross'),
  ('toyota', 'Hilux'),
  ('toyota', 'SW4'),
  ('volkswagen', 'Gol'),
  ('volkswagen', 'Polo'),
  ('volkswagen', 'Virtus'),
  ('volkswagen', 'T-Cross'),
  ('volkswagen', 'Nivus'),
  ('volkswagen', 'Saveiro'),
  ('volkswagen', 'Amarok'),
  ('citroën', 'C3'),
  ('citroën', 'C4 Cactus'),
  ('citroën', 'AirCross'),
  ('citroën', 'Basalt'),
  ('citroën', 'Berlingo')
) as modelos (ca_marca, an_descr)
join cad_marca_veiculo marca on marca.ca_chave = modelos.ca_marca
on conflict do nothing;
