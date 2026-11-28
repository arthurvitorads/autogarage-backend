begin;

truncate table
  public.cad_categoria_produto,
  public.cad_categoria_servico,
  public.cad_endereco,
  public.cad_marca,
  public.cad_marca_veiculo,
  public.cad_modelo_veiculo,
  public.cad_pessoa,
  public.cad_produto,
  public.cad_servico,
  public.cad_unidade,
  public.cad_veiculos,
  public.end_estados,
  public.fat_item_venda,
  public.fat_venda,
  public.ord_evidencia_os,
  public.ord_item_os,
  public.ord_ordem_servico,
  public.ord_responsavel_os,
  public.ord_status_os,
  public.ord_tempo_item_os
  continue identity restrict;

commit;
