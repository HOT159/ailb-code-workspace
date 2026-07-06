create table users (
    id uuid primary key,
    username varchar(128) not null unique,
    display_name varchar(128) not null,
    email varchar(256),
    status varchar(32) not null,
    identity_provider varchar(64) not null,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    created_by uuid,
    updated_by uuid
);

create table roles (
    id uuid primary key,
    code varchar(64) not null unique,
    name varchar(128) not null,
    scope varchar(32) not null,
    description text,
    built_in boolean not null default true,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table user_global_roles (
    user_id uuid not null references users(id),
    role_id uuid not null references roles(id),
    created_at timestamptz not null,
    created_by uuid,
    primary key (user_id, role_id)
);

create table workspaces (
    id uuid primary key,
    code varchar(128) not null unique,
    name varchar(128) not null,
    description text,
    owner_user_id uuid references users(id),
    cce_cluster_id varchar(128),
    cce_namespace varchar(128) not null unique,
    status varchar(32) not null,
    default_resource_spec_id uuid,
    default_storage_policy varchar(128),
    network_policy varchar(128),
    created_at timestamptz not null,
    updated_at timestamptz not null,
    created_by uuid,
    updated_by uuid
);

create table workspace_members (
    workspace_id uuid not null references workspaces(id),
    user_id uuid not null references users(id),
    role_id uuid not null references roles(id),
    status varchar(32) not null,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    created_by uuid,
    updated_by uuid,
    primary key (workspace_id, user_id)
);

create table resource_specs (
    id uuid primary key,
    code varchar(64) not null unique,
    name varchar(128) not null,
    cpu_cores numeric(10, 2) not null,
    memory_gb numeric(10, 2) not null,
    gpu_cards numeric(10, 2) not null default 0,
    gpu_model varchar(128),
    scenario text,
    enabled boolean not null default true,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

alter table workspaces
    add constraint fk_workspaces_default_resource_spec
        foreign key (default_resource_spec_id) references resource_specs(id);

create table workspace_quotas (
    workspace_id uuid primary key references workspaces(id),
    cpu_cores numeric(12, 2) not null,
    memory_gb numeric(12, 2) not null,
    gpu_cards numeric(12, 2) not null default 0,
    storage_gb numeric(12, 2) not null,
    max_containers integer not null,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    updated_by uuid
);

create table images (
    id uuid primary key,
    name varchar(128) not null,
    image_type varchar(32) not null,
    registry varchar(256) not null,
    repository varchar(256) not null,
    default_workdir varchar(256),
    default_command text,
    default_port integer,
    enabled boolean not null default true,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    created_by uuid,
    updated_by uuid
);

create table image_versions (
    id uuid primary key,
    image_id uuid not null references images(id),
    version varchar(128) not null,
    digest varchar(256),
    framework varchar(128),
    python_version varchar(64),
    cuda_version varchar(64),
    security_scan_status varchar(32) not null,
    compatible_gpu boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    unique (image_id, version)
);

create table image_visibility (
    image_id uuid not null references images(id),
    workspace_id uuid references workspaces(id),
    visibility_scope varchar(32) not null,
    created_at timestamptz not null,
    created_by uuid,
    primary key (image_id, visibility_scope, workspace_id)
);

create table storage_volumes (
    id uuid primary key,
    workspace_id uuid references workspaces(id),
    owner_user_id uuid references users(id),
    name varchar(128) not null,
    volume_type varchar(32) not null,
    capacity_gb numeric(12, 2) not null,
    storage_class varchar(128),
    cce_pvc_name varchar(128),
    mount_path varchar(256) not null,
    lifecycle_policy varchar(64) not null,
    status varchar(32) not null,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    created_by uuid,
    updated_by uuid
);

create table node_pools (
    id uuid primary key,
    cce_cluster_id varchar(128) not null,
    cce_node_pool_id varchar(128) not null unique,
    name varchar(128) not null,
    resource_type varchar(32) not null,
    gpu_model varchar(128),
    total_nodes integer not null,
    ready_nodes integer not null,
    status varchar(32) not null,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table container_instances (
    id uuid primary key,
    workspace_id uuid not null references workspaces(id),
    owner_user_id uuid not null references users(id),
    image_version_id uuid not null references image_versions(id),
    resource_spec_id uuid not null references resource_specs(id),
    storage_volume_id uuid references storage_volumes(id),
    name varchar(128) not null,
    status varchar(32) not null,
    cce_namespace varchar(128) not null,
    cce_workload_kind varchar(64) not null,
    cce_workload_name varchar(128) not null,
    service_name varchar(128),
    ingress_name varchar(128),
    ide_url text,
    last_event_message text,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    created_by uuid,
    updated_by uuid,
    version bigint not null default 0,
    unique (workspace_id, name)
);

create table audit_logs (
    id uuid primary key,
    actor_user_id uuid references users(id),
    workspace_id uuid references workspaces(id),
    action varchar(128) not null,
    target_type varchar(128) not null,
    target_id varchar(128),
    target_name varchar(256),
    result varchar(32) not null,
    source_ip inet,
    user_agent text,
    message text,
    occurred_at timestamptz not null
);

create table system_configs (
    config_key varchar(128) primary key,
    config_value text not null,
    description text,
    sensitive boolean not null default false,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    updated_by uuid
);

create index idx_workspace_members_user_id on workspace_members(user_id);
create index idx_container_instances_workspace_status on container_instances(workspace_id, status);
create index idx_container_instances_owner on container_instances(owner_user_id);
create index idx_storage_volumes_workspace on storage_volumes(workspace_id);
create index idx_audit_logs_workspace_time on audit_logs(workspace_id, occurred_at desc);
create index idx_audit_logs_actor_time on audit_logs(actor_user_id, occurred_at desc);
