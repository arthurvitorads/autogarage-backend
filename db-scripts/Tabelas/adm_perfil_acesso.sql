create table if not exists adm_perfil_acesso (
  cn_perfil       bigint   not null,
  ca_modulo       text     not null,
  nm_nivel        smallint not null,
  primary key (cn_perfil, ca_modulo),
  constraint fk_adm_perfil_acesso_1
    foreign key (cn_perfil) references adm_perfil (cn_perfil)
    on delete cascade on update cascade
);

comment on column adm_perfil_acesso.cn_perfil is 'Identificador do perfil de acesso.';
comment on column adm_perfil_acesso.ca_modulo is 'Código do módulo do sistema.';
comment on column adm_perfil_acesso.nm_nivel is 'Nível de acesso ao módulo.';
