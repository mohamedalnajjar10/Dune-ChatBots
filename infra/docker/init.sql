DO $setup$
BEGIN
  EXECUTE format('CREATE ROLE dune_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD %L',
                 pg_read_file('/run/secrets/app_password'));
END
$setup$;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE dune TO dune_app;
GRANT USAGE ON SCHEMA public TO dune_app;
