-- s: a játékos saját beceneve (ha üres, az a, b, n szavakból áll össze), sk: ugyanez ékezet, szóköz és nagybetű nélkül, hogy két egyforma ne legyen
ALTER TABLE jatekos ADD COLUMN s TEXT;
ALTER TABLE jatekos ADD COLUMN sk TEXT;
CREATE UNIQUE INDEX jatekos_sk ON jatekos (sk);
