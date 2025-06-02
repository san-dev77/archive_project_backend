-- Création du schéma dossier_client
CREATE SCHEMA IF NOT EXISTS dossier_client;

-- Table des agences
CREATE TABLE IF NOT EXISTS dossier_client.agences (
    id SERIAL PRIMARY KEY,
    code_agence VARCHAR(50) UNIQUE,
    nom_agence VARCHAR(255) NOT NULL,
    description TEXT,
    adresse VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE table if not EXISTS dossier_client.pieces(
    id SERIAL primary key,
    code_piece VARCHAR(50) UNIQUE NOT NULL,
    libelle VARCHAR(100) NOT NULL,
    description TEXT,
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
    
    client_id INTEGER REFERENCES dossier_client.client(id),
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

-- Exemple de requête JSON pour tester l'API de création dans Postman
/*
POST http://localhost:3001/dossier_client/gestionnaire
Content-Type: application/json
*/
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
    client_id INTEGER REFERENCES dossier_client.client(id),
    date_ouverture VARCHAR(255) NOT NULL,
    statut VARCHAR(20) DEFAULT 'ACTIF',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des documents
CREATE TABLE IF NOT EXISTS dossier_client.document (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES dossier_client.client(id),
    type_document VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Table de liaison entre agence et type de document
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

-- Table des opérations
-- CREATE TABLE IF NOT EXISTS dossier_client.operation (
--     id SERIAL PRIMARY KEY,
--     compte_id INTEGER REFERENCES dossier_client.compte(id),
--     type_operation VARCHAR(50) NOT NULL,
--     montant DECIMAL(15,2) NOT NULL,
--     date_operation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     description TEXT,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );