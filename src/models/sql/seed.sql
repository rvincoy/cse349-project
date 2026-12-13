-- Database seed file for student course catalog
-- This file creates tables and inserts all initial data

BEGIN;

CREATE TABLE IF NOT EXISTS public.usersfp
(
    id serial NOT NULL,
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    email character varying(255) COLLATE pg_catalog."default" NOT NULL,
    password character varying(255) COLLATE pg_catalog."default" NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    role character varying(50) COLLATE pg_catalog."default",
    CONSTRAINT usersfp_pkey PRIMARY KEY (id),
    CONSTRAINT usersfp_email_key UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS public.sessionfp
(
    sid character varying COLLATE pg_catalog."default" NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL,
    CONSTRAINT sessionfp_pkey PRIMARY KEY (sid)
);

CREATE TABLE IF NOT EXISTS public.aistatus
(
    status character varying(255) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT aistatus_pkey PRIMARY KEY (status)
);

CREATE TABLE IF NOT EXISTS public.aipriority
(
    priority character varying(255) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT aipriority_pkey PRIMARY KEY (priority)
);

CREATE TABLE IF NOT EXISTS public.aigroupmeetings
(
    groupmeeting character varying(255) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT aigroupmeetings_pkey PRIMARY KEY (groupmeeting)
);

CREATE TABLE IF NOT EXISTS public.actionitems
(
    id serial NOT NULL,
    description text COLLATE pg_catalog."default",
    assignee character varying(255) COLLATE pg_catalog."default" NOT NULL,
    createdby character varying(255) COLLATE pg_catalog."default" NOT NULL,
    duedate date NOT NULL,
    status character varying(255) COLLATE pg_catalog."default" NOT NULL,
    priority character varying(255) COLLATE pg_catalog."default" NOT NULL,
    groupmeeting character varying(255) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT actionitems_pkey PRIMARY KEY (id),
    CONSTRAINT actionitems_groupmeeting_fkey FOREIGN KEY (groupmeeting)
        REFERENCES public.aigroupmeetings (groupmeeting) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT actionitems_priority_fkey FOREIGN KEY (priority)
        REFERENCES public.aipriority (priority) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT actionitems_status_fkey FOREIGN KEY (status)
        REFERENCES public.aistatus (status) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS public.actionitems_history
(
    datechanged timestamp without time zone NOT NULL,
    id integer NOT NULL,
    description text COLLATE pg_catalog."default",
    assignee character varying(255) COLLATE pg_catalog."default" NOT NULL,
    createdby character varying(255) COLLATE pg_catalog."default" NOT NULL,
    duedate date NOT NULL,
    status character varying(255) COLLATE pg_catalog."default" NOT NULL,
    priority character varying(255) COLLATE pg_catalog."default" NOT NULL,
    groupmeeting character varying(255) COLLATE pg_catalog."default" NOT NULL,
    changedby character varying(255) COLLATE pg_catalog."default",
    CONSTRAINT actionitems_history_actionitems_fkey FOREIGN KEY (id)
        REFERENCES public.actionitems (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);

insert into usersfp(name,email,password,created_at,updated_at,role)
values ('Admin','admin1@gmail.com','$2b$12$zhVsDtlDi8kRdR9Tagj1Fe8oOO/Lv.2JSVGhHVfxQpKpx4LwDLQce','12/1/2026','12/1/2026','admin');

COMMIT;