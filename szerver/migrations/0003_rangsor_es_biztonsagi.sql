-- a pénz szerinti rangsorhoz
CREATE INDEX ment_penz ON ment (penz DESC, id);
-- bizt: a játékos korábbi online mentései (óránként és belépéskor készül egy), rev: melyik mentés másolata
CREATE TABLE bizt (id INTEGER NOT NULL REFERENCES jatekos (id) ON DELETE CASCADE, rev INTEGER NOT NULL, at INTEGER NOT NULL, nap INTEGER NOT NULL, penz INTEGER NOT NULL, nev TEXT NOT NULL, adat TEXT NOT NULL, PRIMARY KEY (id, rev));
CREATE INDEX bizt_at ON bizt (id, at);
