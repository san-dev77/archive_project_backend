-- Création du schéma dossier_client
CREATE SCHEMA IF NOT EXISTS dossier_client;

-- Table des structures (agences, services, directions)
CREATE TABLE IF NOT EXISTS dossier_client.structures (
    id SERIAL PRIMARY KEY,
    code_structure VARCHAR(50) UNIQUE,
    nom_structure VARCHAR(255) NOT NULL,
    type_structure VARCHAR(50) NOT NULL CHECK (type_structure IN ('AGENCE', 'SERVICE', 'DIRECTION')),
    description TEXT,
    adresse VARCHAR(255),
    parent_id INTEGER REFERENCES dossier_client.structures(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- new Table des clients
CREATE TABLE IF NOT EXISTS dossier_client.clients (
    id SERIAL PRIMARY KEY,
    code_client VARCHAR(50) UNIQUE NOT NULL,
    nom_complet_client VARCHAR(255) NOT NULL,
    date_naissance VARCHAR(255),
    lieu_naissance VARCHAR(100),
    sexe VARCHAR(10),
    adresse VARCHAR(255),
    telephone VARCHAR(20),
    email VARCHAR(100),
    profession VARCHAR(100),
    type_client VARCHAR(100) not null,
    gestionnaire_id INTEGER REFERENCES dossier_client.gestionnaire(id),
    structure_id INTEGER REFERENCES dossier_client.structures(id) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- new Table des gestionnaires
CREATE TABLE IF NOT EXISTS dossier_client.gestionnaires (
    id SERIAL PRIMARY KEY,
    code_gestionnaire VARCHAR(50) UNIQUE NOT NULL,
    nom_complet VARCHAR(255) NOT NULL,
    sexe VARCHAR(10) NOT NULL,
    adresse VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    email VARCHAR(100),
    fonction VARCHAR(100) NOT NULL,
    structure_id INTEGER REFERENCES dossier_client.structures(id) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



CREATE table if not EXISTS dossier_client.pieces(
    id SERIAL primary key,
    code_piece VARCHAR(50) UNIQUE NOT NULL,
    libelle VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- New tables for pieces that can expire so create metadata form first
create table if not exists piece_meta(
    id SERIAL primary key,
    nom_meta VARCHAR(100) not null,
    type_meta VARCHAR(100) not null,
    piece_id INTEGER REFERENCES dossier_client.pieces(id),
    description text,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


create table if not EXISTS dossier_client.type_document(
    id SERIAL primary key,
    code_type_document VARCHAR(50) UNIQUE NOT NULL,
    libelle VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


create table if not EXISTS dossier_client.metadata(
    id SERIAL primary key,
    code_metadata VARCHAR(50) UNIQUE NOT NULL,
    libelle VARCHAR(100) NOT NULL,
    type_id INTEGER REFERENCES dossier_client.type_document(id),
    type_metadata VARCHAR(50) NOT NULL, -- Type de la metadata (text, number, date, etc.)
    is_required BOOLEAN DEFAULT false, -- Indique si le champ est obligatoire
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS dossier_client.dossier (
    id SERIAL PRIMARY KEY,
    code_dossier VARCHAR(50) UNIQUE NOT NULL,
    
    client_id INTEGER REFERENCES dossier_client.clients(id),
    type_id INTEGER REFERENCES dossier_client.type_document(id),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS dossier_client.document_metadata (
    id SERIAL PRIMARY KEY,
    dossier_id INTEGER REFERENCES dossier_client.dossier(id),
    metadata_id INTEGER REFERENCES dossier_client.metadata(id),
    valeur TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(dossier_id, metadata_id)
);

create table if not exists dossier_client.linked_piece(
    id SERIAL primary key,
    piece_id INTEGER REFERENCES dossier_client.pieces(id),
    type_id INTEGER REFERENCES dossier_client.type_document(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Table des gestionnaires
CREATE TABLE IF NOT EXISTS dossier_client.gestionnaire (
    id SERIAL PRIMARY KEY,
    code_gestionnaire VARCHAR(50) UNIQUE NOT NULL,
    nom_complet VARCHAR(255) NOT NULL,
    sexe VARCHAR(10) NOT NULL,
    adresse VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    email VARCHAR(100),
    fonction VARCHAR(100) NOT NULL,
    agence_id INTEGER REFERENCES dossier_client.agences(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Table des clients
CREATE TABLE IF NOT EXISTS dossier_client.client (
    id SERIAL PRIMARY KEY,
    code_client VARCHAR(50) UNIQUE NOT NULL,
    nom_complet_client VARCHAR(255) NOT NULL,
    date_naissance VARCHAR(255),
    lieu_naissance VARCHAR(100),
    sexe VARCHAR(10),
    adresse VARCHAR(255),
    telephone VARCHAR(20),
    email VARCHAR(100),
    profession VARCHAR(100),
    type_client VARCHAR(100) not null,
    code_gestionnaire INTEGER REFERENCES dossier_client.gestionnaire(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des types de compte
CREATE TABLE IF NOT EXISTS dossier_client.type_compte (
    id SERIAL PRIMARY KEY,
    code_type VARCHAR(50) UNIQUE NOT NULL,
    libelle VARCHAR(100) ,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des comptes
CREATE TABLE IF NOT EXISTS dossier_client.compte (
    id SERIAL PRIMARY KEY,
    numero_compte VARCHAR(50) UNIQUE NOT NULL,
    type_compte_id INTEGER REFERENCES dossier_client.type_compte(id),
    client_id INTEGER REFERENCES dossier_client.clients(id),
    date_ouverture VARCHAR(255) NOT NULL,
    statut VARCHAR(20) DEFAULT 'ACTIF',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Table de liaison entre un type de compte et type de document
CREATE TABLE IF NOT EXISTS dossier_client.type_compte_document (
    id SERIAL PRIMARY KEY,
    type_compte_id INTEGER REFERENCES dossier_client.type_compte(id),
    type_document_id INTEGER REFERENCES dossier_client.type_document(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(type_compte_id, type_document_id)
);


CREATE TABLE IF NOT EXISTS dossier_client.client_type_compte (
    id SERIAL PRIMARY KEY,
    type_compte_id INTEGER REFERENCES dossier_client.type_compte(id),
    type_client VARCHAR(100) NOT NULL, -- 'PHYSIQUE' ou 'MORALE'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(type_compte_id, type_client) -- Évite les doublons
);

-- Table pour stocker la relation entre dossier, pièce et fichier uploadé
CREATE TABLE IF NOT EXISTS dossier_client.dossier_piece_file (
    id SERIAL PRIMARY KEY,
    dossier_id INTEGER REFERENCES dossier_client.dossier(id),
    piece_id INTEGER REFERENCES dossier_client.pieces(id),
    file_name VARCHAR(255) NOT NULL,
   
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
);
